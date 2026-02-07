package com.beanandbrew.config;

import com.beanandbrew.model.Barista;
import com.beanandbrew.model.User;
import com.beanandbrew.repository.BaristaRepository;
import com.beanandbrew.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner initData(BaristaRepository baristaRepository, UserRepository userRepository) {
        return args -> {
            // Initialize Baristas if empty
            if (baristaRepository.count() == 0) {
                Barista b1 = new Barista();
                b1.setName("John (Espresso Pro)");
                b1.setCurrentWorkloadMinutes(0);
                Barista b2 = new Barista();
                b2.setName("Sarah (Latte Artist)");
                b2.setCurrentWorkloadMinutes(0);
                Barista b3 = new Barista();
                b3.setName("Mike (Speedster)");
                b3.setCurrentWorkloadMinutes(0);

                baristaRepository.save(b1);
                baristaRepository.save(b2);
                baristaRepository.save(b3);
                System.out.println("Initialized 3 Baristas");
            }

            // Initialize Dummy Users if empty
            if (userRepository.count() == 0) {
                User u1 = new User();
                u1.setName("Alice");
                u1.setEmail("alice@test.com");
                u1.setRole(User.Role.CUSTOMER);
                u1.setLoyaltyStatus(User.LoyaltyStatus.REGULAR);
                User u2 = new User();
                u2.setName("Bob");
                u2.setEmail("bob@test.com");
                u2.setRole(User.Role.CUSTOMER);
                u2.setLoyaltyStatus(User.LoyaltyStatus.GOLD);

                userRepository.save(u1);
                userRepository.save(u2);
                System.out.println("Initialized Dummy Users");
            }
        };
    }
}
