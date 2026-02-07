package com.beanandbrew.dto;

import com.beanandbrew.model.DrinkType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SimulationOrder {
    private Long testCaseId;
    private String orderName;
    private String customerName; // e.g., "Guest", "Gold Member"
    private DrinkType drinkType;
    private LocalDateTime timestamp;
    private double priorityScore;
    private double fifoWaitTime; // Wait time in standard FIFO queue
    private double optimizedWaitTime; // Wait time in Priority Queue
    private int assignedBaristaIndex; // 1, 2, or 3
}
