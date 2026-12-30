
let csrfToken = null;
let csrfHeader = null;

const bookingsContainer = document.getElementById("ridesList");

async function loadCsrfToken() {
    const response = await fetch("/api/auth/csrf", {
        credentials: "same-origin"
    });

    if (!response.ok) {
        throw new Error("Unable to load security token.");
    }

    const data = await response.json();

    csrfToken = data.token;
    csrfHeader = data.headerName;
}

async function loadBookings() {
    try {
        bookingsContainer.textContent = "Loading your rides...";

        const response = await fetch("/api/bookings", {
            credentials: "same-origin"
        });

        if (response.status === 401 || response.status === 403) {
            window.location.href = "/login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load bookings.");
        }

        const bookings = await response.json();

        // Update ride statistics
        const confirmed = bookings.filter(
            booking => booking.status?.toLowerCase() === "confirmed"
        ).length;

        const cancelled = bookings.filter(
            booking => booking.status?.toLowerCase() === "cancelled"
        ).length;

        document.getElementById("totalRides").textContent =
            bookings.length;

        document.getElementById("confirmedRides").textContent =
            confirmed;

        document.getElementById("cancelledRides").textContent =
            cancelled;

        bookingsContainer.innerHTML = "";

        if (bookings.length === 0) {
            bookingsContainer.textContent =
                "No bookings found yet. Book your first ride!";
            return;
        }

        bookings.forEach(booking => {

            const card = document.createElement("div");
            card.className = "ride-card";

            const heading = document.createElement("h3");
            heading.textContent =
                "Booking ID: " + booking.bookingCode;

            const route = document.createElement("p");
            route.textContent =
                booking.pickup + " → " + booking.destination;

            const vehicle = document.createElement("p");
            vehicle.textContent =
                "Vehicle: " + booking.vehicle;

            const fare = document.createElement("p");
            fare.textContent =
                "Fare: ₹" + booking.fare;

            const status = document.createElement("span");
            status.className = "status " + booking.status;
            status.textContent = booking.status;

            card.append(
                heading,
                route,
                vehicle,
                fare,
                status
            );

            if (
                booking.status?.toLowerCase() !== "cancelled"
            ) {
                const cancelButton =
                    document.createElement("button");

                cancelButton.textContent = "Cancel Booking";
                cancelButton.className = "cancel-btn";

                cancelButton.addEventListener("click", () => {
                    cancelBooking(booking.id, cancelButton);
                });

                card.appendChild(cancelButton);
            }

            bookingsContainer.appendChild(card);
        });

    } catch (error) {
        bookingsContainer.textContent = error.message;
    }
}

async function cancelBooking(id, button) {
    try {
        button.disabled = true;
        button.textContent = "Cancelling...";

        if (!csrfToken || !csrfHeader) {
            await loadCsrfToken();
        }

        const response = await fetch(
            `/api/bookings/${id}/cancel`,
            {
                method: "PATCH",
                credentials: "same-origin",
                headers: {
                    [csrfHeader]: csrfToken
                }
            }
        );

        if (!response.ok) {
            throw new Error("Cancellation failed.");
        }

        await loadBookings();

    } catch (error) {
        alert(error.message);
        button.disabled = false;
        button.textContent = "Cancel Booking";
    }
}

// Load bookings when page opens
loadBookings();
