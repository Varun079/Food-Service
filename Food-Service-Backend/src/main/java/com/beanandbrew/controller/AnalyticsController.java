package com.beanandbrew.controller;

import com.beanandbrew.model.PriorityLog;
import com.beanandbrew.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "http://localhost:5173")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getShopPulse() {
        return ResponseEntity.ok(analyticsService.getShopPulse());
    }

    @GetMapping("/priority-logs")
    public ResponseEntity<List<PriorityLog>> getPriorityLogs() {
        return ResponseEntity.ok(analyticsService.getPriorityLogs());
    }

    @GetMapping("/order-statistics")
    public ResponseEntity<?> getOrderStatistics() {
        return ResponseEntity.ok(analyticsService.getOrderStatistics());
    }
}
