document.addEventListener("DOMContentLoaded", () => {
    const form =
        document.getElementById("signup-form");

    const nameInput =
        document.getElementById("signup-name");

    const emailInput =
        document.getElementById("signup-email");

    const passwordInput =
        document.getElementById("signup-password");

    const confirmPasswordInput =
        document.getElementById("confirm-password");

    const nameError =
        document.getElementById("name-error");

    const emailError =
        document.getElementById("signup-email-error");

    const passwordError =
        document.getElementById("signup-password-error");

    const confirmPasswordError =
        document.getElementById("confirm-password-error");

    const submitButton =
        document.querySelector(".login-submit");


    /* =====================================
       TOAST
    ===================================== */

    function showToast(message, type = "info") {
        const container =
            document.getElementById("toast-container");

        if (!container) {
            return;
        }

        const toast =
            document.createElement("div");

        toast.className =
            `toast toast-${type}`;

        const icons = {
            success: "✓",
            error: "!",
            warning: "⚠",
            info: "i"
        };

        const icon =
            document.createElement("span");

        icon.className = "toast-icon";
        icon.textContent =
            icons[type] || icons.info;

        const text =
            document.createElement("span");

        text.textContent = message;

        toast.appendChild(icon);
        toast.appendChild(text);

        container.appendChild(toast);

        window.setTimeout(() => {
            toast.remove();
        }, 3500);
    }


    /* =====================================
       ERRORS
    ===================================== */

    function clearErrors() {
        nameError.textContent = "";
        emailError.textContent = "";
        passwordError.textContent = "";
        confirmPasswordError.textContent = "";

        nameInput.classList.remove("input-error");
        emailInput.classList.remove("input-error");
        passwordInput.classList.remove("input-error");
        confirmPasswordInput.classList.remove("input-error");
    }


    function setError(
        input,
        errorElement,
        message
    ) {
        errorElement.textContent =
            message;

        input.classList.add(
            "input-error"
        );
    }


    /* =====================================
       VALIDATION
    ===================================== */

    function validateForm() {
        clearErrors();

        const name =
            nameInput.value.trim();

        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value;

        const confirmPassword =
            confirmPasswordInput.value;

        let valid = true;


        if (!name) {
            setError(
                nameInput,
                nameError,
                "Your name is required."
            );

            valid = false;

        } else if (name.length < 2) {
            setError(
                nameInput,
                nameError,
                "Name must be at least 2 characters."
            );

            valid = false;
        }


        if (!email) {
            setError(
                emailInput,
                emailError,
                "Email address is required."
            );

            valid = false;

        } else if (!emailInput.validity.valid) {
            setError(
                emailInput,
                emailError,
                "Enter a valid email address."
            );

            valid = false;
        }


        if (!password) {
            setError(
                passwordInput,
                passwordError,
                "Password is required."
            );

            valid = false;

        } else if (password.length < 8) {
            setError(
                passwordInput,
                passwordError,
                "Password must be at least 8 characters."
            );

            valid = false;
        }


        if (!confirmPassword) {
            setError(
                confirmPasswordInput,
                confirmPasswordError,
                "Please confirm your password."
            );

            valid = false;

        } else if (
            password !== confirmPassword
        ) {
            setError(
                confirmPasswordInput,
                confirmPasswordError,
                "Passwords do not match."
            );

            valid = false;
        }


        return valid;
    }


    /* =====================================
       CREATE ACCOUNT
    ===================================== */

    form?.addEventListener(
        "submit",
        async (event) => {
            event.preventDefault();

            if (!validateForm()) {
                return;
            }

            const registrationData = {
                name:
                    nameInput.value.trim(),

                email:
                    emailInput.value
                        .trim()
                        .toLowerCase(),

                password:
                    passwordInput.value
            };

            try {
                submitButton.disabled = true;

                submitButton.textContent =
                    "Creating account...";

                const response = await fetch(
                    "/api/auth/register",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(
                                registrationData
                            )
                    }
                );

                let result = {};

                try {
                    result =
                        await response.json();
                } catch (error) {
                    result = {};
                }

                if (!response.ok) {
                    throw new Error(
                        result.message ||
                        "Could not create account."
                    );
                }

                showToast(
                    "Account created! Opening your workspace...",
                    "success"
                );

                window.setTimeout(() => {
                    window.location.href = "/";
                }, 700);

            } catch (error) {
                console.error(
                    "Registration error:",
                    error
                );

                showToast(
                    error.message ||
                    "Could not create your account.",
                    "error"
                );

            } finally {
                submitButton.disabled = false;

                submitButton.textContent =
                    "Create account";
            }
        }
    );


    /* =====================================
       CLEAR ERRORS WHILE TYPING
    ===================================== */

    [
        [nameInput, nameError],
        [emailInput, emailError],
        [passwordInput, passwordError],
        [
            confirmPasswordInput,
            confirmPasswordError
        ]
    ].forEach(
        ([input, errorElement]) => {
            input?.addEventListener(
                "input",
                () => {
                    errorElement.textContent =
                        "";

                    input.classList.remove(
                        "input-error"
                    );
                }
            );
        }
    );
});