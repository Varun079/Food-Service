package com.beanandbrew.repository;

import com.beanandbrew.model.PriorityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PriorityLogRepository extends JpaRepository<PriorityLog, Long> {
    List<PriorityLog> findTop10ByOrderByTimestampDesc();
}
