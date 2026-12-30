
package com.ridex.ridex.model;

import jakarta.validation.constraints.NotBlank;

public record BookingRequest(

    @NotBlank(message = "Pickup location is required")
    String pickup,

    @NotBlank(message = "Destination is required")
    String destination,

    @NotBlank(message = "Vehicle selection is required")
    String vehicle

) {
}
