package com.beanandbrew.scheduler;

import com.beanandbrew.model.Order;
import com.beanandbrew.model.Order.OrderStatus;
import com.beanandbrew.repository.OrderRepository;
import com.beanandbrew.service.PriorityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class PriorityScheduler {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private com.beanandbrew.service.BaristaService baristaService;

    @Autowired
    private PriorityService priorityService;

    /**
     * Recalculate priority scores every 30 seconds and assign orders.
     */
    @Scheduled(fixedRate = 30000)
    @Transactional
    public void updatePrioritiesAndAssign() {
        List<Order> pendingOrders = orderRepository.findByStatus(OrderStatus.PENDING);

        for (Order order : pendingOrders) {
            double newScore = priorityService.calculatePriorityScore(order);
            order.setPriorityScore(newScore);
        }
        orderRepository.saveAll(pendingOrders);

        // Trigger pool-based assignment
        baristaService.assignPendingOrders();

        System.out.println("Updated priorities and triggered assignment for " + pendingOrders.size() + " orders.");
    }
}
