package com.beanandbrew.controller;

import com.beanandbrew.dto.SimulationTestCaseResult;
import com.beanandbrew.service.SimulationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/simulation")
public class SimulationController {

    @Autowired
    private SimulationService simulationService;

    @Autowired
    private ObjectMapper objectMapper;

    @GetMapping("/run")
    public ResponseEntity<?> runSimulation() {
        try {
            // Run 100 test cases
            System.out.println("Starting simulation...");
            List<SimulationTestCaseResult> results = simulationService.runSimulation(100);
            System.out.println("Simulation completed. Processing results...");

            // Summary view (exclude order details to keep payload small)
            List<SimulationTestCaseResult> summary = results.stream()
                    .map(r -> new SimulationTestCaseResult(
                            r.getTestCaseId(),
                            r.getOrdersCount(),
                            r.getTotalFifoWaitTime(),
                            r.getTotalOptimizedWaitTime(),
                            r.getAvgFifoWaitTime(),
                            r.getAvgOptimizedWaitTime(),
                            r.getImprovementPercent(),
                            r.getBarista1Count(), // Assuming these getters exist based on the instruction
                            r.getBarista2Count(),
                            r.getBarista3Count(),
                            null // Hide orders for summary
                    ))
                    .collect(Collectors.toList());

            System.out.println("Summary created. JSON serializing...");
            String jsonResponse = objectMapper.writeValueAsString(summary);
            System.out.println("Serialization successful. Returning response.");

            return ResponseEntity.ok()
                    .header("Content-Type", "application/json")
                    .body(jsonResponse);
        } catch (Throwable e) {
            e.printStackTrace();
            java.io.StringWriter sw = new java.io.StringWriter();
            java.io.PrintWriter pw = new java.io.PrintWriter(sw);
            e.printStackTrace(pw);
            return ResponseEntity.internalServerError()
                    .body("Error running simulation: " + e.getMessage() + "\nStack Trace:\n" +
                            sw.toString());
        }
    }

    @GetMapping("/{testCaseId}")
    public ResponseEntity<SimulationTestCaseResult> getTestCaseDetails(@PathVariable Long testCaseId) {
        SimulationTestCaseResult result = simulationService.getTestCaseResult(testCaseId);
        if (result == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(result);
    }
}
