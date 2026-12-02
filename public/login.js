document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("login-form");
    const emailInput = document.getElementById("login-email");
    const passwordInput = document.getElementById("login-password");

    const emailError = document.getElementById("email-error");
    const passwordError = document.getElementById("password-error");

    const submitButton = document.querySelector(".login-submit");
    const demoButtons = document.querySelectorAll(".demo-login-btn");


    /* =====================================
       TOAST
    ===================================== */

    function showToast(message, type = "info") {
        const container = document.getElementById("toast-container");

        if (!container) {
            return;
        }

        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;

        const icons = {
            success: "✓",
            error: "!",
            warning: "⚠",
            info: "i"
        };

        const icon = document.createElement("span");
        icon.className = "toast-icon";
        icon.textContent = icons[type] || icons.info;

        const text = document.createElement("span");
        text.textContent = message;

        toast.appendChild(icon);
        toast.appendChild(text);

        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3500);
    }


    /* =====================================
       VALIDATION
    ===================================== */

    function clearErrors() {
        emailError.textContent = "";
        passwordError.textContent = "";

        emailInput.classList.remove("input-error");
        passwordInput.classList.remove("input-error");
    }


    function validateForm() {
        clearErrors();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        let valid = true;

        if (!email) {
            emailError.textContent =
                "Email address is required.";

            emailInput.classList.add("input-error");

            valid = false;
        }

        if (!password) {
            passwordError.textContent =
                "Password is required.";

            passwordInput.classList.add("input-error");

            valid = false;
        }

        return valid;
    }


    /* =====================================
       LOGIN
    ===================================== */

    loginForm?.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        try {
            submitButton.disabled = true;
            submitButton.textContent = "Signing in...";

            const response = await fetch("/api/auth/login", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Could not sign in."
                );
            }

            showToast(
                `Welcome, ${result.user.name}!`,
                "success"
            );

            setTimeout(() => {
                window.location.href = "/";
            }, 500);

        } catch (error) {
            console.error("Login error:", error);

            showToast(
                error.message ||
                "Could not sign in. Please try again.",
                "error"
            );

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Sign in";
        }
    });


    /* =====================================
       DEMO ACCOUNT BUTTONS
    ===================================== */

    demoButtons.forEach((button) => {
        button.addEventListener("click", () => {
            emailInput.value =
                button.dataset.email || "";

            passwordInput.value =
                button.dataset.password || "";

            clearErrors();

            showToast(
                "Demo account details filled in. Click Sign in.",
                "info"
            );

            submitButton.focus();
        });
    });


    /* =====================================
       CLEAR FIELD ERRORS WHILE TYPING
    ===================================== */

    emailInput?.addEventListener("input", () => {
        emailError.textContent = "";
        emailInput.classList.remove("input-error");
    });

    passwordInput?.addEventListener("input", () => {
        passwordError.textContent = "";
        passwordInput.classList.remove("input-error");
    });
});