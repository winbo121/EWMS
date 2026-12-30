package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByReceiverIdOrderByCreatedAtDesc(Long receiverId);
    long countByReceiverIdAndReadYn(Long receiverId, Boolean readYn);
}
