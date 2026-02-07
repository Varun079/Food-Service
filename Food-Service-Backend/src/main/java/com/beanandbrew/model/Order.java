package com.beanandbrew.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "orders")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Enumerated(EnumType.STRING)
    private DrinkType drinkType;

    private LocalDateTime createdAt;
    private LocalDateTime assignedAt; // New field for timing
    private LocalDateTime completedAt;

    @Enumerated(EnumType.STRING)
    private OrderStatus status; // PENDING, IN_PROGRESS, COMPLETED, CANCELLED

    @ManyToOne
    @JoinColumn(name = "barista_id")
    private Barista assignedBarista;

    private double priorityScore;

    @Column(columnDefinition = "integer default 0")
    private int skippedCount = 0; // Tracking fairness violations

    // For tracking waiting time
    public long getWaitTimeMinutes() {
        if (createdAt == null)
            return 0;
        return java.time.Duration.between(createdAt, LocalDateTime.now()).toMinutes();
    }

    public int getPrepTimeMinutes() {
        return drinkType != null ? drinkType.getPrepTimeMinutes() : 0;
    }

    public enum OrderStatus {
        PENDING, IN_PROGRESS, COMPLETED, CANCELLED
    }
}
