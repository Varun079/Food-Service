package com.beanandbrew.service;

import com.beanandbrew.model.Order;
import com.beanandbrew.model.PriorityLog;
import com.beanandbrew.model.Order.OrderStatus;
import com.beanandbrew.repository.BaristaRepository;
import com.beanandbrew.repository.OrderRepository;
import com.beanandbrew.repository.PriorityLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private BaristaRepository baristaRepository;

    @Autowired
    private PriorityLogRepository priorityLogRepository;

    public Map<String, Object> getShopPulse() {
        long activeBaristas = baristaRepository.countByActiveTrue();
        if (activeBaristas == 0)
            activeBaristas = 1; // Avoid divide by zero

        List<Order> pendingOrders = orderRepository.findByStatusIn(
                Arrays.asList(OrderStatus.PENDING, OrderStatus.IN_PROGRESS));

        int totalPrepMinutes = pendingOrders.stream()
                .mapToInt(o -> o.getDrinkType().getPrepTimeMinutes())
                .sum();

        // Estimate wait time: Total work divided by parallel workers (baristas)
        long currentWaitTime = totalPrepMinutes / activeBaristas;

        Map<String, Object> pulse = new HashMap<>();
        pulse.put("currentWaitTime", currentWaitTime);
        pulse.put("activeBaristas", activeBaristas);
        pulse.put("queueLength", pendingOrders.size());

        return pulse;
    }

    public List<PriorityLog> getPriorityLogs() {
        return priorityLogRepository.findTop10ByOrderByTimestampDesc();
    }

    public void logPriorityEvent(Order order, String reason, String details) {
        String userEmail = (order.getUser() != null) ? order.getUser().getEmail() : "Unknown";
        PriorityLog log = new PriorityLog(order.getId(), userEmail, reason, details);
        priorityLogRepository.save(log);
    }

    /**
     * Returns statistics for completed orders grouped by test case.
     * Each test case = a batch of 10 completed orders.
     * Columns: Test case number, Avg wait time, B1, B2, B3 (barista counts),
     * Complaints
     */
    public List<Map<String, Object>> getOrderStatistics() {
        List<Order> completedOrders = orderRepository.findByStatusOrderByCompletedAtAsc(Order.OrderStatus.COMPLETED);
        List<Map<String, Object>> stats = new ArrayList<>();
        final int BATCH_SIZE = 10;

        // Get barista IDs in order (B1=first, B2=second, B3=third) for correct mapping
        List<Long> baristaIds = baristaRepository.findAll().stream()
                .sorted((a, b) -> Long.compare(a.getId(), b.getId()))
                .limit(3)
                .map(b -> b.getId())
                .collect(Collectors.toList());

        for (int i = 0; i < completedOrders.size(); i += BATCH_SIZE) {
            int end = Math.min(i + BATCH_SIZE, completedOrders.size());
            List<Order> batch = completedOrders.subList(i, end);

            long totalWaitSeconds = 0;
            int b1Count = 0, b2Count = 0, b3Count = 0;
            int complaints = 0;

            for (Order order : batch) {
                // Wait time = time from order placed to when barista started (queue wait)
                if (order.getCreatedAt() != null) {
                    if (order.getAssignedAt() != null) {
                        totalWaitSeconds += Duration.between(order.getCreatedAt(), order.getAssignedAt()).getSeconds();
                    } else if (order.getCompletedAt() != null) {
                        totalWaitSeconds += Duration.between(order.getCreatedAt(), order.getCompletedAt()).getSeconds();
                    }
                }
                if (order.getAssignedBarista() != null) {
                    Long baristaId = order.getAssignedBarista().getId();
                    if (baristaIds.size() > 0 && baristaId.equals(baristaIds.get(0)))
                        b1Count++;
                    else if (baristaIds.size() > 1 && baristaId.equals(baristaIds.get(1)))
                        b2Count++;
                    else if (baristaIds.size() > 2 && baristaId.equals(baristaIds.get(2)))
                        b3Count++;
                }
                if (order.getSkippedCount() > 2)
                    complaints++;
            }

            double avgWaitSeconds = batch.isEmpty() ? 0 : (double) totalWaitSeconds / batch.size();
            String avgWaitFormatted = formatWaitTime((long) avgWaitSeconds);

            Map<String, Object> row = new HashMap<>();
            row.put("testCaseNumber", (i / BATCH_SIZE) + 1);
            row.put("avgWaitTime", avgWaitFormatted);
            row.put("b1", b1Count);
            row.put("b2", b2Count);
            row.put("b3", b3Count);
            row.put("complaints", complaints);
            stats.add(row);
        }

        return stats;
    }

    private String formatWaitTime(long totalSeconds) {
        if (totalSeconds < 60)
            return totalSeconds + "s";
        long mins = totalSeconds / 60;
        long secs = totalSeconds % 60;
        return mins + "m " + secs + "s";
    }
}
