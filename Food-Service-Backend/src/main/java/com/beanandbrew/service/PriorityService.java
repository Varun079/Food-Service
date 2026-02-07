package com.beanandbrew.service;

import com.beanandbrew.model.Order;
import com.beanandbrew.model.User;
import org.springframework.stereotype.Service;

@Service
public class PriorityService {

    /**
     * Calculates the priority score (0-100+) for an order.
     * Factors:
     * - Wait time (40%)
     * - Complexity (25%) - Inverse of prep time
     * - Loyalty (10%)
     * - Urgency (25%)
     * - Emergency Boost (+50 if > 8 min wait)
     */
    public double calculatePriorityScore(Order order) {
        long waitTimeMinutes = order.getWaitTimeMinutes();
        int prepTime = order.getDrinkType().getPrepTimeMinutes();
        User.LoyaltyStatus loyalty = order.getUser().getLoyaltyStatus();

        // 1. Wait Time Score (Max 40 points at 10 mins)
        double waitScore = Math.min(waitTimeMinutes, 10.0) * 4.0;

        // 2. Complexity Score (Max 25 points for shortest 1 min, Min ~4 for 6 min)
        // Formula: (7 - prepTime) / 6 * 25
        double complexityScore = ((7.0 - prepTime) / 6.0) * 25.0;

        // 3. Loyalty Score (10 points for Gold)
        double loyaltyScore = (loyalty == User.LoyaltyStatus.GOLD) ? 10.0 : 0.0;

        // 4. Urgency Score (Approaching timeout)
        // If wait > 6 mins, start adding points up to 25
        double urgencyScore = 0.0;
        if (waitTimeMinutes > 6) {
            urgencyScore = Math.min((waitTimeMinutes - 6) * 6.25, 25.0);
        }

        // 5. Fairness Boost (Penalty for system if skipped > 3 times)
        // We boost the score to ensure they get picked next.
        double fairnessScore = 0.0;
        if (order.getSkippedCount() > 3) {
            fairnessScore = 20.0 + (order.getSkippedCount() * 5.0);
        }

        double totalScore = waitScore + complexityScore + loyaltyScore + urgencyScore + fairnessScore;

        // 6. Emergency Boost
        if (waitTimeMinutes > 8) {
            totalScore += 50.0;
        }

        return totalScore;
    }
}
