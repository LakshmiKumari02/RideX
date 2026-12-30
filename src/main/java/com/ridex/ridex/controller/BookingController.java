
package com.ridex.ridex.controller;

import com.ridex.ridex.model.Booking;
import com.ridex.ridex.model.BookingRequest;
import com.ridex.ridex.model.User;
import com.ridex.ridex.repository.BookingRepository;
import com.ridex.ridex.repository.UserRepository;

import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingRepository repository;
    private final UserRepository userRepository;

    public BookingController(
            BookingRepository repository,
            UserRepository userRepository) {

        this.repository = repository;
        this.userRepository = userRepository;
    }

    // Create booking for the logged-in user
    @PostMapping
    public Booking createBooking(
            @Valid @RequestBody BookingRequest request,
            Authentication authentication) {

        String pickup = request.pickup().trim();
        String destination = request.destination().trim();
        String vehicle = request.vehicle().trim();

        if (pickup.equalsIgnoreCase(destination)) {
            throw new IllegalArgumentException(
                "Pickup and destination must be different"
            );
        }

        double fare;

        switch (vehicle.toLowerCase()) {
            case "bike" -> fare = 40;
            case "auto" -> fare = 70;
            case "car" -> fare = 120;
            default -> throw new IllegalArgumentException(
                "Invalid vehicle selected"
            );
        }

        User user = userRepository.findByEmail(authentication.getName())
            .orElseThrow(() ->
                new IllegalArgumentException("User not found")
            );

        Booking booking = new Booking();

        booking.setBookingCode(
            "RX" + UUID.randomUUID()
                .toString()
                .substring(0, 8)
                .toUpperCase()
        );

        booking.setPickup(pickup);
        booking.setDestination(destination);
        booking.setVehicle(vehicle);
        booking.setFare(fare);
        booking.setStatus("Confirmed");
        booking.setBookingTime(LocalDateTime.now());
        booking.setUser(user);

        return repository.save(booking);
    }

    // Get only the logged-in user's bookings
    @GetMapping
    public List<Booking> getAllBookings(Authentication authentication) {

        return repository.findByUserEmailOrderByBookingTimeDesc(
            authentication.getName()
        );
    }

    // Cancel only the logged-in user's booking
    @PatchMapping("/{id}/cancel")
    public Booking cancelBooking(
            @PathVariable Long id,
            Authentication authentication) {

        Booking booking = repository.findByIdAndUserEmail(
            id,
            authentication.getName()
        ).orElseThrow(() ->
            new IllegalArgumentException("Booking not found")
        );

        if ("Cancelled".equalsIgnoreCase(booking.getStatus())) {
            throw new IllegalArgumentException(
                "Booking is already cancelled"
            );
        }

        booking.setStatus("Cancelled");

        return repository.save(booking);
    }
}
