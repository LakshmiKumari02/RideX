
document.addEventListener("DOMContentLoaded", async () => {

    const params = new URLSearchParams(window.location.search);
    const bookingCode = params.get("bookingCode");

    if (!bookingCode) {
        document.getElementById("bookingId").textContent =
            "Booking ID unavailable";
        return;
    }

    try {
        const response = await fetch("/api/bookings", {
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Unable to load booking");
        }

        const bookings = await response.json();

        const booking = bookings.find(
            item => item.bookingCode === bookingCode
        );

        if (!booking) {
            throw new Error("Booking not found");
        }

        document.getElementById("bookingId").textContent =
            booking.bookingCode;

        document.getElementById("pickup").textContent =
            booking.pickup;

        document.getElementById("destination").textContent =
            booking.destination;

        document.getElementById("vehicle").textContent =
            booking.vehicle;

        document.getElementById("fare").textContent =
            "₹" + booking.fare;

    } catch (error) {
        console.error(error);
        document.getElementById("bookingId").textContent =
            "Unable to load booking details";
    }

});
