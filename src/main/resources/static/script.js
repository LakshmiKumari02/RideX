
let selectedVehicle = "Bike";

const fares = {
    Bike: 40,
    Auto: 70,
    Car: 120
};

const vehicles = document.querySelectorAll(".vehicle");
const fareDisplay = document.getElementById("fare");
const bookButton = document.getElementById("bookBtn");
const message = document.getElementById("message");

let csrfToken = null;
let csrfHeader = null;

async function loadCsrfToken() {
    const response = await fetch("/api/auth/csrf", {
        method: "GET",
        credentials: "same-origin"
    });

    if (!response.ok) {
        throw new Error("Unable to load security token.");
    }

    const data = await response.json();

    csrfToken = data.token;
    csrfHeader = data.headerName;
}

// Vehicle selection
vehicles.forEach(vehicle => {
    vehicle.addEventListener("click", () => {

        vehicles.forEach(item =>
            item.classList.remove("active")
        );

        vehicle.classList.add("active");

        selectedVehicle = vehicle.dataset.type;

        fareDisplay.textContent =
            "₹" + fares[selectedVehicle];

        message.textContent = "";
    });
});

// Booking
bookButton.addEventListener("click", async () => {

    const pickup = document
        .getElementById("pickup").value.trim();

    const destination = document
        .getElementById("destination").value.trim();

    if (!pickup || !destination) {
        message.style.color = "#d14343";
        message.textContent =
            "Please enter both locations.";
        return;
    }

    if (pickup.toLowerCase() === destination.toLowerCase()) {
        message.style.color = "#d14343";
        message.textContent =
            "Pickup and destination must be different.";
        return;
    }

    bookButton.disabled = true;
    bookButton.textContent = "Booking...";

    try {

        if (!csrfToken || !csrfHeader) {
            await loadCsrfToken();
        }

        const response = await fetch("/api/bookings", {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json",
                [csrfHeader]: csrfToken
            },
            body: JSON.stringify({
                pickup: pickup,
                destination: destination,
                vehicle: selectedVehicle
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Booking failed."
            );
        }

        // Open confirmation page after successful booking
        window.location.href =
            "confirmation.html?bookingCode=" +
            encodeURIComponent(data.bookingCode);

    } catch (error) {

        message.style.color = "#d14343";
        message.textContent =
            error.message || "Unable to connect to server.";

        bookButton.disabled = false;
        bookButton.textContent = "Confirm Booking →";
    }
});
