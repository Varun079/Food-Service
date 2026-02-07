package com.beanandbrew.controller;

import com.beanandbrew.model.Order;
import com.beanandbrew.model.Order.OrderStatus;
import com.beanandbrew.repository.OrderRepository;
import com.beanandbrew.service.PriorityService;
import com.beanandbrew.model.User;
import com.beanandbrew.repository.UserRepository;
import com.beanandbrew.model.DrinkType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.beanandbrew.service.BaristaService;
import com.beanandbrew.model.Barista;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173") // Allow React Frontend
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PriorityService priorityService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BaristaService baristaService;

    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestParam Long userId, @RequestParam DrinkType drinkType) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

        Order order = new Order();
        order.setUser(user);
        order.setDrinkType(drinkType);
        order.setCreatedAt(LocalDateTime.now());
        order.setStatus(OrderStatus.PENDING);

        // Initial priority calculation
        order.setPriorityScore(priorityService.calculatePriorityScore(order));

        // NOTE: We DO NOT assign to barista here anymore.
        // The PriorityScheduler/BaristaService will pick it up from the pool.

        return ResponseEntity.ok(orderRepository.save(order));
    }

    @GetMapping("/queue")
    public ResponseEntity<List<Order>> getQueue() {
        // Return pending orders sorted by priority
        return ResponseEntity.ok(orderRepository.findByStatusOrderByPriorityScoreDesc(OrderStatus.PENDING));
    }

    @GetMapping("/active")
    public ResponseEntity<List<Order>> getActive() {
        return ResponseEntity.ok(orderRepository.findByStatus(OrderStatus.IN_PROGRESS));
    }

    @GetMapping("/completed")
    public ResponseEntity<List<Order>> getCompleted() {
        return ResponseEntity.ok(orderRepository.findTop10ByStatusOrderByCompletedAtDesc(OrderStatus.COMPLETED));
    }

    @PostMapping("/{id}/assign/{baristaId}")
    public ResponseEntity<?> assignOrder(@PathVariable Long id, @PathVariable Long baristaId) {
        baristaService.manualAssign(id, baristaId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(@PathVariable Long id) {
        if (orderRepository.existsById(id)) {
            orderRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
