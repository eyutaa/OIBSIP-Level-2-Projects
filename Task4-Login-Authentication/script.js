
// =====================================
// SECURESPACE - LOGIN AND REGISTRATION
// =====================================

const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");
const authContainer = document.getElementById("authContainer");
const dashboard = document.getElementById("dashboard");

// Switch between login and registration

document.getElementById("showRegister").addEventListener("click", function (event) {
    event.preventDefault();

    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");

    clearMessages();
});

document.getElementById("showLogin").addEventListener("click", function (event) {
    event.preventDefault();

    registerSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    clearMessages();
});

// Show and hide password

document.querySelectorAll(".toggle-password").forEach(function (button) {
    button.addEventListener("click", function () {
        const target = document.getElementById(button.dataset.target);

        if (target.type === "password") {
            target.type = "text";
            button.textContent = "Hide";
        } else {
            target.type = "password";
            button.textContent = "Show";
        }
    });
});

// Get saved users from browser storage

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("secureSpaceUsers")) || [];
    } catch (error) {
        return [];
    }
}

// Display a message

function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.className = "message " + type;
}

function clearMessages() {
    document.getElementById("loginMessage").textContent = "";
    document.getElementById("registerMessage").textContent = "";
}

// Email validation

function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Password strength indicator

const registerPassword = document.getElementById("registerPassword");

registerPassword.addEventListener("input", function () {
    const password = registerPassword.value;
    const strengthFill = document.getElementById("strengthFill");
    const strengthText = document.getElementById("strengthText");

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const levels = [
        { width: "0%", color: "#e65c69", text: "Password strength: not entered" },
        { width: "20%", color: "#e65c69", text: "Password strength: very weak" },
        { width: "40%", color: "#ed994b", text: "Password strength: weak" },
        { width: "60%", color: "#e7c34c", text: "Password strength: fair" },
        { width: "80%", color: "#68ae75", text: "Password strength: strong" },
        { width: "100%", color: "#16865c", text: "Password strength: very strong" }
    ];

    const level = password.length === 0 ? levels[0] : levels[score];

    strengthFill.style.width = level.width;
    strengthFill.style.background = level.color;
    strengthText.textContent = level.text;
});

// Registration

document.getElementById("registerForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const acceptedTerms = document.getElementById("acceptTerms").checked;

    if (name.length < 2) {
        showMessage("registerMessage", "Please enter your full name.", "error");
        return;
    }

    if (!validEmail(email)) {
        showMessage("registerMessage", "Please enter a valid email address.", "error");
        return;
    }

    if (password.length < 8) {
        showMessage("registerMessage", "Your password must have at least 8 characters.", "error");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("registerMessage", "Your passwords do not match.", "error");
        return;
    }

    if (!acceptedTerms) {
        showMessage("registerMessage", "Please accept the terms and conditions.", "error");
        return;
    }

    const users = getUsers();

    const existingUser = users.find(function (user) {
        return user.email === email;
    });

    if (existingUser) {
        showMessage("registerMessage", "This email already has an account. Please sign in.", "error");
        return;
    }

    // Demo only: stores account details in this browser.
    // Never store real passwords this way in a production application.
    users.push({
        name: name,
        email: email,
        password: password
    });

    try {
        localStorage.setItem("secureSpaceUsers", JSON.stringify(users));
    } catch (error) {
        showMessage("registerMessage", "Could not save your account in this browser.", "error");
        return;
    }

    showMessage("registerMessage", "Account created successfully! You can now sign in.", "success");

    document.getElementById("registerForm").reset();
    document.getElementById("strengthFill").style.width = "0%";
    document.getElementById("strengthText").textContent = "Password strength: not entered";
});

// Login

document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    if (!validEmail(email)) {
        showMessage("loginMessage", "Please enter a valid email address.", "error");
        return;
    }

    if (!password) {
        showMessage("loginMessage", "Please enter your password.", "error");
        return;
    }

    const users = getUsers();

    const user = users.find(function (account) {
        return account.email === email && account.password === password;
    });

    if (!user) {
        showMessage("loginMessage", "Incorrect email or password. Please try again.", "error");
        return;
    }

    openDashboard(user);
});

// Show dashboard

function openDashboard(user) {
    document.getElementById("dashboardName").textContent = user.name;
    document.getElementById("profileName").textContent = user.name;
    document.getElementById("profileEmail").textContent = user.email;

    authContainer.classList.add("hidden");
    dashboard.classList.remove("hidden");
}

// Logout

document.getElementById("logoutButton").addEventListener("click", function () {
    dashboard.classList.add("hidden");
    authContainer.classList.remove("hidden");

    document.getElementById("loginForm").reset();
    clearMessages();

    loginSection.classList.remove("hidden");
    registerSection.classList.add("hidden");
});
