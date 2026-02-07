package com.beanandbrew.repository;

import com.beanandbrew.model.Order;
import com.beanandbrew.model.Order.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByStatus(OrderStatus status);

    List<Order> findByStatusOrderByPriorityScoreDesc(OrderStatus status);

    List<Order> findByStatusIn(List<OrderStatus> statuses);

    List<Order> findTop10ByStatusOrderByCompletedAtDesc(OrderStatus status);

    List<Order> findByStatusOrderByCompletedAtAsc(OrderStatus status);
}
