package com.beanandbrew.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "baristas")
public class Barista {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(nullable = false)
    private boolean active = true;

    private int maxActiveOrders = 5; // Default capacity

    private int currentWorkloadMinutes; // Total prep time of currently assigned pending/in-progress orders

    public void addOrder(Order order) {
        this.currentWorkloadMinutes += order.getDrinkType().getPrepTimeMinutes();
    }

    public void completeOrder(Order order) {
        this.currentWorkloadMinutes = Math.max(0,
                this.currentWorkloadMinutes - order.getDrinkType().getPrepTimeMinutes());
    }
}
