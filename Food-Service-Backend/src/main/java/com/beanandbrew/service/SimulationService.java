package com.beanandbrew.service;

import com.beanandbrew.dto.SimulationOrder;
import com.beanandbrew.dto.SimulationTestCaseResult;
import com.beanandbrew.model.DrinkType;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SimulationService {

    // In-memory storage for simulation results
    private final Map<Long, SimulationTestCaseResult> simulationResults = new ConcurrentHashMap<>();
    private final Random random = new Random();

    public List<SimulationTestCaseResult> runSimulation(int testCases) {
        simulationResults.clear();
        List<SimulationTestCaseResult> results = new ArrayList<>();

        for (long i = 1; i <= testCases; i++) {
            SimulationTestCaseResult result = runSingleTestCase(i);
            simulationResults.put(i, result);
            results.add(result);
        }

        return results;
    }

    public SimulationTestCaseResult getTestCaseResult(Long testCaseId) {
        return simulationResults.get(testCaseId);
    }

    private SimulationTestCaseResult runSingleTestCase(Long testCaseId) {
        // System.out.println("Processing TestCase " + testCaseId);
        int ordersCount = random.nextInt(51) + 100; // 100 to 150 orders (Significantly reduced)
        List<SimulationOrder> orders = generateRandomOrders(testCaseId, ordersCount);

        // Simulation A: FIFO (First In, First Out)
        // System.out.println("Running FIFO for TestCase " + testCaseId);
        double totalFifoWaitTime = calculateFifoWaitTime(orders);

        // Simulation B: Priority Queue
        // System.out.println("Running Optimized for TestCase " + testCaseId);
        Map<String, Object> optimizedStats = calculateOptimizedWaitTime(orders);
        double totalOptimizedWaitTime = (double) optimizedStats.get("totalWait");
        int b1Count = (int) optimizedStats.get("b1");
        int b2Count = (int) optimizedStats.get("b2");
        int b3Count = (int) optimizedStats.get("b3");

        double avgFifo = totalFifoWaitTime / ordersCount;
        double avgOptimized = totalOptimizedWaitTime / ordersCount;

        // Calculate improvement: (FIFO - Optimized) / FIFO * 100
        double improvement = ((totalFifoWaitTime - totalOptimizedWaitTime) / totalFifoWaitTime) * 100;

        return new SimulationTestCaseResult(
                testCaseId,
                ordersCount,
                totalFifoWaitTime,
                totalOptimizedWaitTime,
                avgFifo,
                avgOptimized,
                improvement,
                b1Count, b2Count, b3Count,
                orders);
    }

    private List<SimulationOrder> generateRandomOrders(Long testCaseId, int count) {
        List<SimulationOrder> orders = new ArrayList<>();
        LocalDateTime baseTime = LocalDateTime.now();

        for (int i = 0; i < count; i++) {
            SimulationOrder order = new SimulationOrder();
            order.setTestCaseId(testCaseId);
            order.setOrderName("ORD-" + testCaseId + "-" + (i + 1));

            // Random Customer Type (affects priority)
            boolean isGold = random.nextDouble() < 0.2; // 20% Gold Members
            order.setCustomerName(isGold ? "Gold Member" : "Guest");

            // Random Drink Type
            com.beanandbrew.model.DrinkType[] types = com.beanandbrew.model.DrinkType.values();
            order.setDrinkType(types[random.nextInt(types.length)]);

            // Random Timestamp (orders arrive over a 4-hour period)
            // Increased to 4 hours (14400s) to drastically reduce congestion
            order.setTimestamp(baseTime.plusSeconds(random.nextInt(14400)));

            // ... (rest of priority score logic)
            // Calculate Priority Score (Simplified version of actual logic)
            // Base = 100
            // Gold = +50
            // Prep Time: Lower is better (+ (10 - prep))
            double score = 100;
            if (isGold)
                score += 50;
            score += (10 - order.getDrinkType().getPrepTimeMinutes()) * 5;
            order.setPriorityScore(score);

            orders.add(order);
        }

        // Sort by timestamp initially (natural arrival order)
        orders.sort(Comparator.comparing(SimulationOrder::getTimestamp));
        return orders;
    }

    // Helper class to track barista state
    private static class BaristaState implements Comparable<BaristaState> {
        int index; // 1, 2, 3
        double freeTime;

        public BaristaState(int index, double freeTime) {
            this.index = index;
            this.freeTime = freeTime;
        }

        @Override
        public int compareTo(BaristaState other) {
            return Double.compare(this.freeTime, other.freeTime);
        }
    }

    private double calculateFifoWaitTime(List<SimulationOrder> orders) {
        // Simple detailed simulation:
        // 3 Baristas (Standard). Queue is FIFO.
        // We track when each barista becomes free.

        PriorityQueue<Double> baristaFreeTimes = new PriorityQueue<>();
        for (int i = 0; i < 3; i++)
            baristaFreeTimes.add(0.0); // 3 baristas start at time 0 (relative)

        double totalWait = 0;
        // ... (rest of logic)
        LocalDateTime startTime = orders.get(0).getTimestamp();

        for (SimulationOrder order : orders) {
            double arrivalTime = java.time.Duration.between(startTime, order.getTimestamp()).toSeconds();
            double prepTime = order.getDrinkType().getPrepTimeMinutes() * 60;

            try {
                // Get earliest free barista
                double baristaReadyTime = baristaFreeTimes.poll();

                // Order starts when barista is ready OR when order arrives (whichever is later)
                double startTimeForOrder = Math.max(arrivalTime, baristaReadyTime);
                double finishTime = startTimeForOrder + prepTime;

                // Wait time = Finish Time - Arrival Time
                double waitTime = finishTime - arrivalTime;
                order.setFifoWaitTime(waitTime); // Store for detail view
                totalWait += waitTime;

                // Barista is now free at finishTime
                baristaFreeTimes.add(finishTime);
            } catch (Exception e) {
                System.err.println("Error in FIFO loop for order: " + order.getOrderName());
                e.printStackTrace();
                throw e;
            }
        }

        return totalWait; // Total seconds
    }

    private Map<String, Object> calculateOptimizedWaitTime(List<SimulationOrder> orders) {
        // Priority Queue Simulation:
        // Baristas pick the HIGHEST PRIORITY order from the 'Waiting Pool'

        PriorityQueue<BaristaState> baristas = new PriorityQueue<>();
        for (int i = 1; i <= 3; i++) // Keep 3 Baristas
            baristas.add(new BaristaState(i, 0.0));

        double currentTotalWait = 0;
        LocalDateTime startTime = orders.get(0).getTimestamp();

        // Barista Stats Counters
        int b1Count = 0;
        int b2Count = 0;
        int b3Count = 0;

        // We need to manage the pool of orders dynamically
        List<SimulationOrder> queue = new ArrayList<>(orders);

        // While we have orders...
        while (!queue.isEmpty()) {
            // Get the barista who is free earliest
            BaristaState barista = baristas.poll();
            double baristaFreeTime = barista.freeTime;

            // Find all orders that have arrived by `baristaFreeTime`
            List<SimulationOrder> available = new ArrayList<>();
            SimulationOrder nextFutureOrder = null;

            for (SimulationOrder o : queue) {
                double arr = java.time.Duration.between(startTime, o.getTimestamp()).toSeconds();
                if (arr <= baristaFreeTime) {
                    available.add(o);
                } else {
                    if (nextFutureOrder == null || arr < java.time.Duration
                            .between(startTime, nextFutureOrder.getTimestamp()).toSeconds()) {
                        nextFutureOrder = o;
                    }
                }
            }

            SimulationOrder selectedOrder = null;

            if (available.isEmpty()) {
                // No orders waiting. Barista must wait for next arrival.
                // Fast forward barista time to next order arrival
                if (nextFutureOrder != null) {
                    double nextArrival = java.time.Duration.between(startTime, nextFutureOrder.getTimestamp())
                            .toSeconds();
                    barista.freeTime = nextArrival; // Update local var logic
                    baristaFreeTime = nextArrival;
                    selectedOrder = nextFutureOrder;
                } else {
                    // Should not happen if queue not empty
                    break;
                }
            } else {
                // Pick highest priority from available
                // Logic: Max Priority Score. If tie, wait time (earliest arrival)
                selectedOrder = available.stream()
                        .max(Comparator.comparingDouble(SimulationOrder::getPriorityScore)
                                .thenComparing(Comparator.comparing(SimulationOrder::getTimestamp).reversed()))
                        .orElse(available.get(0));
            }

            // Process selectedOrder
            double arrivalTime = java.time.Duration.between(startTime, selectedOrder.getTimestamp()).toSeconds();
            double prepTime = selectedOrder.getDrinkType().getPrepTimeMinutes() * 60;

            // Start time is baristaFreeTime (we already advanced it if needed)
            double start = Math.max(arrivalTime, baristaFreeTime);
            double finish = start + prepTime;

            double wait = finish - arrivalTime;
            selectedOrder.setOptimizedWaitTime(wait);
            selectedOrder.setAssignedBaristaIndex(barista.index);

            // Increment Stats
            if (barista.index == 1)
                b1Count++;
            else if (barista.index == 2)
                b2Count++;
            else if (barista.index == 3)
                b3Count++;

            currentTotalWait += wait;

            // Barista free again at finish
            barista.freeTime = finish;
            baristas.add(barista);

            // Remove from queue
            queue.remove(selectedOrder);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("totalWait", currentTotalWait);
        result.put("b1", b1Count);
        result.put("b2", b2Count);
        result.put("b3", b3Count);
        return result;
    }
}
