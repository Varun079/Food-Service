package com.beanandbrew.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String password; // hashed

    @Enumerated(EnumType.STRING)
    private Role role; // CUSTOMER, BARISTA, ADMIN

    @Enumerated(EnumType.STRING)
    private LoyaltyStatus loyaltyStatus; // REGULAR, GOLD

    public enum Role {
        CUSTOMER, BARISTA, ADMIN
    }

    public enum LoyaltyStatus {
        REGULAR, GOLD
    }
}
