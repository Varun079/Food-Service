package com.beanandbrew.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SimulationTestCaseResult {
    private Long testCaseId;
    private int ordersCount;
    private double totalFifoWaitTime;
    private double totalOptimizedWaitTime;
    private double avgFifoWaitTime;
    private double avgOptimizedWaitTime;
    private double improvementPercent;
    private int barista1Count;
    private int barista2Count;
    private int barista3Count;
    private List<SimulationOrder> orders;
}
