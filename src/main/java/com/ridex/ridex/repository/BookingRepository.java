
package com.ridex.ridex.repository;

import com.ridex.ridex.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserEmailOrderByBookingTimeDesc(String email);

    Optional<Booking> findByIdAndUserEmail(Long id, String email);
}
