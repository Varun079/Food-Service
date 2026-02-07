package com.beanandbrew.controller;

import com.beanandbrew.model.Order;
import com.beanandbrew.model.Barista;
import com.beanandbrew.service.BaristaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/barista")
@CrossOrigin(origins = "http://localhost:5173")
public class BaristaController {

    @Autowired
    private BaristaService baristaService;

    @GetMapping
    public ResponseEntity<List<Barista>> getAllBaristas() {
        return ResponseEntity.ok(baristaService.getAllBaristas());
    }

    @PostMapping("/{baristaId}/complete/{orderId}")
    public ResponseEntity<?> completeOrder(@PathVariable Long baristaId, @PathVariable Long orderId) {
        // Fetch order to verify
        // Ideally we should verify order belongs to barista, but for now we trust the
        // ID
        Order dummyOrder = new Order();
        dummyOrder.setId(orderId);

        // Better: Fetch real order from repository in service
        // For now, let's update BaristaService to handle orderId directly or pass order
        // object
        // Actually BaristaService.completeOrder takes (Long baristaId, Order order)
        // We need to fetch the order first.

        // Let's delegate strictly to service to handle fetching
        baristaService.completeOrderById(baristaId, orderId);

        return ResponseEntity.ok().build();
    }
}
