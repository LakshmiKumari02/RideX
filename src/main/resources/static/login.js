
const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";
    message.textContent = "";

    try {
        // First obtain the CSRF token.
        const csrfResponse = await fetch("/api/auth/csrf", {
            credentials: "same-origin"
        });

        if (!csrfResponse.ok) {
            throw new Error("Unable to obtain security token.");
        }

        const csrfData = await csrfResponse.json();

        // Spring Security login expects form data.
        const formData = new URLSearchParams();

        formData.append(
            "email",
            document.getElementById("email").value.trim()
        );

        formData.append(
            "password",
            document.getElementById("password").value
        );

        const response = await fetch("/api/auth/login", {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                [csrfData.headerName]: csrfData.token
            },
            body: formData.toString()
        });

        if (response.ok) {
            message.style.color = "green";
            message.textContent = "Login successful!";

            window.location.href = "index.html";
        } else {
            message.style.color = "red";
            message.textContent = "Invalid email or password.";
        }

    } catch (error) {
        message.style.color = "red";
        message.textContent = "Unable to connect. Please try again.";
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Log In";
    }
});
