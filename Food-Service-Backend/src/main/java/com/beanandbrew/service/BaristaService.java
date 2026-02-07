package com.beanandbrew.service;

import com.beanandbrew.model.Barista;
import com.beanandbrew.model.DrinkType;
import com.beanandbrew.model.Order;
import com.beanandbrew.model.Order.OrderStatus;
import com.beanandbrew.repository.BaristaRepository;
import com.beanandbrew.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BaristaService {

    @Autowired
    private BaristaRepository baristaRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private AnalyticsService analyticsService;

    public void manualAssign(Long orderId, Long baristaId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        Barista newBarista = baristaRepository.findById(baristaId)
                .orElseThrow(() -> new RuntimeException("Barista not found"));

        if (order.getAssignedBarista() != null) {
            Barista oldBarista = order.getAssignedBarista();
            oldBarista.completeOrder(order); // Decrease workload
            baristaRepository.save(oldBarista);
        }

        newBarista.addOrder(order);
        order.setAssignedBarista(newBarista);
        order.setStatus(OrderStatus.IN_PROGRESS); // Ensure status matches assignment

        baristaRepository.save(newBarista);
        orderRepository.save(order);

        analyticsService.logPriorityEvent(order, "Manual Override", "Assigned to " + newBarista.getName());
    }

    /**
     * Called by Scheduler every few seconds.
     * Assigns pending orders to baristas based on:
     * 1. Priority Score (Highest first)
     * 2. Barista Workload Balancing
     * 3. Fairness (Skipped Count)
     */
    @Transactional
    @org.springframework.scheduling.annotation.Scheduled(fixedRate = 2000) // Check frequently (2s)
    public void assignPendingOrders() {
        // 1. Fetch unassigned pending orders sorted by priority
        List<Order> pendingOrders = orderRepository.findByStatusOrderByPriorityScoreDesc(OrderStatus.PENDING)
                .stream()
                .filter(o -> o.getAssignedBarista() == null)
                .collect(Collectors.toList());

        if (pendingOrders.isEmpty())
            return;

        List<Barista> baristas = baristaRepository.findAll();
        if (baristas.isEmpty())
            return;

        // Recalculate workload based on actual in-progress orders for accuracy
        for (Barista barista : baristas) {
            int actualWorkload = orderRepository.findByStatus(OrderStatus.IN_PROGRESS).stream()
                .filter(o -> o.getAssignedBarista() != null && o.getAssignedBarista().getId().equals(barista.getId()))
                .mapToInt(o -> o.getDrinkType().getPrepTimeMinutes())
                .sum();
            // Update workload if it differs (handles edge cases)
            if (barista.getCurrentWorkloadMinutes() != actualWorkload) {
                barista.setCurrentWorkloadMinutes(actualWorkload);
                baristaRepository.save(barista);
            }
        }
        
        // Calculate average workload for balancing logic
        double avgWorkload = baristas.stream().mapToInt(Barista::getCurrentWorkloadMinutes).average().orElse(0);

        for (Order order : pendingOrders) {
            long waitTimeMinutes = order.getWaitTimeMinutes();
            
            // Hard Constraint: Orders > 10 minutes must be assigned immediately (emergency)
            if (waitTimeMinutes > 10) {
                // Emergency: Assign to any available barista, ignore workload
                Barista emergencyBarista = baristas.stream()
                    .filter(b -> {
                        long activeCount = orderRepository.findByStatus(OrderStatus.IN_PROGRESS).stream()
                            .filter(o -> o.getAssignedBarista() != null
                                    && o.getAssignedBarista().getId().equals(b.getId()))
                            .count();
                        return activeCount < 1; // Available barista
                    })
                    .min(Comparator.comparingInt(Barista::getCurrentWorkloadMinutes))
                    .orElse(null);
                
                if (emergencyBarista != null) {
                    emergencyBarista.addOrder(order);
                    order.setAssignedBarista(emergencyBarista);
                    order.setStatus(OrderStatus.IN_PROGRESS);
                    java.time.LocalDateTime assignmentTime = java.time.LocalDateTime.now();
                    order.setAssignedAt(assignmentTime);
                    baristaRepository.save(emergencyBarista);
                    orderRepository.save(order);
                    // Flush to ensure timestamp is persisted immediately
                    orderRepository.flush();
                    System.out.println("EMERGENCY: Order " + order.getId() + " assigned after " + waitTimeMinutes + " minutes");
                    continue;
                }
            }
            
            // Emergency handling: Orders > 8 minutes get priority boost (already in priority score)
            // But we also ensure they get assigned if possible
            Barista bestBarista = findBestBarista(order, baristas, avgWorkload);
            
            // If wait > 8 min and no barista found, try emergency assignment (ignore workload)
            if (bestBarista == null && waitTimeMinutes > 8) {
                bestBarista = baristas.stream()
                    .filter(b -> {
                        long activeCount = orderRepository.findByStatus(OrderStatus.IN_PROGRESS).stream()
                            .filter(o -> o.getAssignedBarista() != null
                                    && o.getAssignedBarista().getId().equals(b.getId()))
                            .count();
                        return activeCount < 1;
                    })
                    .min(Comparator.comparingInt(Barista::getCurrentWorkloadMinutes))
                    .orElse(null);
            }

            if (bestBarista != null) {
                // Assign
                bestBarista.addOrder(order);
                order.setAssignedBarista(bestBarista);
                order.setStatus(OrderStatus.IN_PROGRESS); // FIX: Update status so it moves to Brewing Now
                java.time.LocalDateTime assignmentTime = java.time.LocalDateTime.now();
                order.setAssignedAt(assignmentTime); // Set timestamp
                baristaRepository.save(bestBarista);
                orderRepository.save(order);
                // Flush to ensure timestamp is persisted immediately
                orderRepository.flush();
            } else {
                // Order skipped this round (Fairness tracking)
                order.setSkippedCount(order.getSkippedCount() + 1);
                orderRepository.save(order);
            }
        }
    }

    private Barista findBestBarista(Order order, List<Barista> baristas, double avgWorkload) {
        boolean isQuickOrder = order.getDrinkType().getPrepTimeMinutes() <= 2;

        return baristas.stream()
                .filter(b -> {
                    // Rule 0: Hard Limit (Max Active Orders)
                    long activeCount = orderRepository.findByStatus(OrderStatus.IN_PROGRESS).stream()
                            .filter(o -> o.getAssignedBarista() != null
                                    && o.getAssignedBarista().getId().equals(b.getId()))
                            .count();

                    if (activeCount >= 1)
                        return false; // Strictly 1 active order

                    // Workload Balancing Rules
                    double currentWorkload = b.getCurrentWorkloadMinutes();

                    // Rule 1: Overloaded (>1.2x avg) -> Prefer Quick Orders
                    if (currentWorkload > (avgWorkload * 1.2)) {
                        if (!isQuickOrder)
                            return false; // Skip complex orders
                    }

                    // Rule 2: Underutilized (<0.8x avg) -> Take Complex Orders
                    // (This is implicitly handled by min(workload), but we can enforce it by NOT
                    // filtering them out)

                    return true;
                })
                .min(Comparator.comparingInt(Barista::getCurrentWorkloadMinutes))
                .orElse(null);
    }

    /**
     * Completes orders that have been IN_PROGRESS for their required prep time.
     * Uses actual prep times: 1 minute prep time = 1 actual minute.
     */
    /**
     * Safety mechanism: Force complete orders that have been stuck for too long (2x prep time)
     */
    @Transactional
    @org.springframework.scheduling.annotation.Scheduled(fixedRate = 30000) // Check every 30 seconds
    public void forceCompleteStuckOrders() {
        List<Order> stuckOrders = orderRepository.findByStatus(OrderStatus.IN_PROGRESS);
        
        for (Order order : stuckOrders) {
            if (order.getAssignedAt() == null || order.getDrinkType() == null || order.getAssignedBarista() == null) {
                continue;
            }
            
            long elapsedMinutes = java.time.Duration.between(order.getAssignedAt(), java.time.LocalDateTime.now())
                    .toMinutes();
            int requiredMinutes = order.getDrinkType().getPrepTimeMinutes();
            
            // Force complete if order has been in progress for more than 2x the required time
            if (elapsedMinutes >= (requiredMinutes * 2)) {
                System.out.println("🔧 Force completing stuck Order #" + order.getId() + 
                        " (elapsed: " + elapsedMinutes + "m, required: " + requiredMinutes + "m)");
                try {
                    completeOrder(order.getAssignedBarista().getId(), order);
                } catch (Exception e) {
                    System.err.println("✗ Failed to force complete order #" + order.getId() + ": " + e.getMessage());
                }
            }
        }
    }

    @Transactional
    @org.springframework.scheduling.annotation.Scheduled(fixedRate = 10000) // Check every 10 seconds
    public void autoCompleteOrders() {
        List<Order> brewingOrders = orderRepository.findByStatus(OrderStatus.IN_PROGRESS);

        for (Order order : brewingOrders) {
            try {
                // Reload order with all relationships to ensure we have fresh data
                Order freshOrder = orderRepository.findById(order.getId()).orElse(null);
                if (freshOrder == null) {
                    System.out.println("⚠ Order #" + order.getId() + " not found in database");
                    continue;
                }

                // Skip if order doesn't have required fields
                if (freshOrder.getAssignedAt() == null) {
                    System.out.println("⚠ Order #" + freshOrder.getId() + " has no assignedAt timestamp");
                    continue;
                }
                
                if (freshOrder.getAssignedBarista() == null) {
                    System.out.println("⚠ Order #" + freshOrder.getId() + " has no assigned barista");
                    continue;
                }
                
                if (freshOrder.getDrinkType() == null) {
                    System.out.println("⚠ Order #" + freshOrder.getId() + " has no drink type");
                    continue;
                }

                // Calculate elapsed time in minutes (actual time)
                long elapsedMinutes = java.time.Duration.between(freshOrder.getAssignedAt(), java.time.LocalDateTime.now())
                        .toMinutes();
                int requiredMinutes = freshOrder.getDrinkType().getPrepTimeMinutes();

                // Debug logging for orders that should be completed
                if (elapsedMinutes >= requiredMinutes) {
                    System.out.println("🔍 Order #" + freshOrder.getId() + " ready for completion: " + 
                            elapsedMinutes + "m elapsed >= " + requiredMinutes + "m required");
                }

                // Only complete if elapsed time is greater than or equal to required prep time
                if (elapsedMinutes >= requiredMinutes && elapsedMinutes >= 0) {
                    // Double-check the order is still IN_PROGRESS and has a valid barista
                    if (freshOrder.getStatus() == OrderStatus.IN_PROGRESS && 
                        freshOrder.getAssignedBarista() != null && 
                        freshOrder.getAssignedAt() != null) {
                        
                        Long baristaId = freshOrder.getAssignedBarista().getId();
                        completeOrder(baristaId, freshOrder);
                        System.out.println("✓ Completed Order #" + freshOrder.getId() + " (" + freshOrder.getDrinkType() + 
                                ") after " + elapsedMinutes + " minutes (Required: " + requiredMinutes + " minutes)");
                    } else {
                        System.out.println("⚠ Order #" + freshOrder.getId() + " failed validation: status=" + 
                                freshOrder.getStatus() + ", barista=" + (freshOrder.getAssignedBarista() != null) + 
                                ", assignedAt=" + (freshOrder.getAssignedAt() != null));
                    }
                }
            } catch (Exception e) {
                System.err.println("✗ Error processing order #" + order.getId() + ": " + e.getMessage());
                e.printStackTrace();
            }
        }
    }

    // We keep this for direct assignment if needed (e.g. emergency)
    @Transactional
    public Barista assignOrderToBaristaExperimental(Order order) {
        // ... (Old logic, can remain or be deprecated)
        return null;
    }

    @Transactional
    public void completeOrderById(Long baristaId, Long orderId) {
        Barista barista = baristaRepository.findById(baristaId)
                .orElseThrow(() -> new RuntimeException("Barista not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Verify order is actually assigned to this barista
        if (order.getAssignedBarista() == null || !order.getAssignedBarista().getId().equals(baristaId)) {
            throw new RuntimeException("Order #" + orderId + " is not assigned to barista #" + baristaId);
        }

        // Update barista workload
        barista.completeOrder(order);
        
        // Update order status
        order.setStatus(OrderStatus.COMPLETED);
        order.setCompletedAt(java.time.LocalDateTime.now());
        
        // Clear assignment (optional, but helps with cleanup)
        // order.setAssignedBarista(null); // Keep for history

        baristaRepository.save(barista);
        orderRepository.save(order);
        
        // Flush to ensure changes are persisted
        baristaRepository.flush();
        orderRepository.flush();
    }

    @Transactional
    public void completeOrder(Long baristaId, Order order) {
        completeOrderById(baristaId, order.getId());
    }

    public List<Barista> getAllBaristas() {
        return baristaRepository.findAll();
    }
}
