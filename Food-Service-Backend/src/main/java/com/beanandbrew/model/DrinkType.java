package com.beanandbrew.model;

public enum DrinkType {
    COLD_BREW(1, 120, 0.25),
    ESPRESSO(2, 150, 0.20),
    AMERICANO(2, 140, 0.15),
    CAPPUCCINO(4, 180, 0.20),
    LATTE(4, 200, 0.12),
    MOCHA(6, 250, 0.08),
    SPECIALTY(6, 250, 0.08);

    private final int prepTimeMinutes;
    private final double price;
    private final double frequency;

    DrinkType(int prepTimeMinutes, double price, double frequency) {
        this.prepTimeMinutes = prepTimeMinutes;
        this.price = price;
        this.frequency = frequency;
    }

    public int getPrepTimeMinutes() {
        return prepTimeMinutes;
    }

    public double getPrice() {
        return price;
    }

    public double getFrequency() {
        return frequency;
    }
}
