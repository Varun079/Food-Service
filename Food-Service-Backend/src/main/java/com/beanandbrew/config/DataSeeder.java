package com.beanandbrew.config;

import com.beanandbrew.model.Barista;
import com.beanandbrew.model.DrinkType;
import com.beanandbrew.model.Order;
import com.beanandbrew.model.User;
import com.beanandbrew.repository.BaristaRepository;
import com.beanandbrew.repository.OrderRepository;
import com.beanandbrew.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(BaristaRepository baristaRepository, OrderRepository orderRepository,
            UserRepository userRepository) {
        return args -> {
            // 1. Seed Baristas
            if (baristaRepository.count() == 0) {

                Barista b1 = new Barista();
                b1.setName("Barista Mike");
                b1.setMaxActiveOrders(1);
                b1.setActive(true);
                Barista b2 = new Barista();
                b2.setName("Barista Sarah");
                b2.setMaxActiveOrders(1);
                b2.setActive(true);
                Barista b3 = new Barista();
                b3.setName("Barista Tom");
                b3.setMaxActiveOrders(1);
                b3.setActive(true);

                baristaRepository.saveAll(Arrays.asList(b1, b2, b3));
                System.out.println("Seeded 3 initial baristas.");
            }

            // 3. Seed "Morning Rush" Workload if low orders exist (e.g. only residual ones)
            if (orderRepository.count() < 10) {
                seedMorningRushOrders(orderRepository, userRepository);
            }
        };
    }

    private void seedMorningRushOrders(OrderRepository orderRepository, UserRepository userRepository) {
        List<DrinkType> drinks = Arrays.asList(DrinkType.values());
        Random random = new Random();
        List<String> names = Arrays.asList("Alice", "Bob", "Charlie", "David", "Eve", "Frank", "Grace", "Heidi", "Ivan",
                "Judy", "Kevin", "Laura", "Mallory", "Niaj", "Oscar", "Peggy", "Ruth", "Steve", "Trudy", "Victor");

        List<Order> orders = new ArrayList<>();

        // Ensure dummy users exist for these names to make UI look good
        for (String name : names) {
            User user = userRepository.findByEmail(name.toLowerCase() + "@test.com").orElseGet(() -> {
                User u = new User();
                u.setName(name);
                u.setEmail(name.toLowerCase() + "@test.com");
                u.setPassword(new BCryptPasswordEncoder().encode("password"));
                u.setRole(User.Role.CUSTOMER);
                u.setLoyaltyStatus(random.nextBoolean() ? User.LoyaltyStatus.GOLD : User.LoyaltyStatus.REGULAR);
                return userRepository.save(u);
            });

            // Select Drink based on Frequency
            double r = random.nextDouble();
            double cumulative = 0.0;
            DrinkType selectedDrink = DrinkType.SPECIALTY;

            for (DrinkType type : drinks) {
                cumulative += type.getFrequency();
                if (r <= cumulative) {
                    selectedDrink = type;
                    break;
                }
            }

            Order order = new Order();
            order.setUser(user);
            order.setDrinkType(selectedDrink);
            order.setStatus(Order.OrderStatus.PENDING);
            order.setCreatedAt(LocalDateTime.now().minusMinutes(random.nextInt(15))); // Ordered 0-15 mins ago

            double waitScore = Math.min(order.getWaitTimeMinutes(), 10) * 4.0;
            double complexityScore = ((7.0 - selectedDrink.getPrepTimeMinutes()) / 6.0) * 25.0;
            order.setPriorityScore(waitScore + complexityScore);

            orders.add(order);
        }
        orderRepository.saveAll(orders);
        System.out.println("Seeded Morning Rush orders with unique users.");
    }
}
