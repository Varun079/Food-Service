package com.beanandbrew.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "priority_logs")
public class PriorityLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long orderId;

    private String userEmail; // For display "Order #104 (Varun)"

    private String reason; // "Quick Prep", "Urgency Boost", "Loyalty Bonus"

    private String details; // "Skipped ahead 2 spots"

    private LocalDateTime timestamp = LocalDateTime.now();

    public PriorityLog() {
    }

    public PriorityLog(Long orderId, String userEmail, String reason, String details) {
        this.orderId = orderId;
        this.userEmail = userEmail;
        this.reason = reason;
        this.details = details;
        this.timestamp = LocalDateTime.now();
    }
}
