package com.beanandbrew.repository;

import com.beanandbrew.model.Barista;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BaristaRepository extends JpaRepository<Barista, Long> {
    long countByActiveTrue();
}
