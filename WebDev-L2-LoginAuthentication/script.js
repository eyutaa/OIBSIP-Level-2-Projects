
// =====================================
// SECURESPACE - LOGIN AND REGISTRATION
// =====================================

const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");
const authContainer = document.getElementById("authContainer");
const dashboard = document.getElementById("dashboard");

const STORAGE_KEY = "secureSpaceUsers";
const PASSWORD_ITERATIONS = 100000;

// =====================================
// SWITCH BETWEEN LOGIN AND REGISTER
// =====================================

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

// =====================================
// SHOW AND HIDE PASSWORD
// =====================================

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

// =====================================
// BROWSER STORAGE
// =====================================

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
        return [];
    }
}

// =====================================
// MESSAGE FUNCTIONS
// =====================================

function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.className = "message " + type;
}

function clearMessages() {
    const loginMessage = document.getElementById("loginMessage");
    const registerMessage = document.getElementById("registerMessage");

    loginMessage.textContent = "";
    registerMessage.textContent = "";

    loginMessage.className = "message";
    registerMessage.className = "message";
}

// =====================================
// EMAIL VALIDATION
// =====================================

function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// =====================================
// PASSWORD HASHING
// PBKDF2 + SHA-256
// =====================================

function isSecureCryptoAvailable() {
    return window.isSecureContext &&
        window.crypto &&
        window.crypto.subtle;
}

function bytesToHex(bytes) {
    return Array.from(bytes)
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

function hexToBytes(hex) {
    const bytes = new Uint8Array(hex.length / 2);

    for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
    }

    return bytes;
}

async function hashPassword(password, salt) {
    const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    const hash = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: PASSWORD_ITERATIONS,
            hash: "SHA-256"
        },
        key,
        256
    );

    return bytesToHex(new Uint8Array(hash));
}

async function createPasswordRecord(password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const passwordHash = await hashPassword(password, salt);

    return {
        salt: bytesToHex(salt),
        passwordHash: passwordHash
    };
}

async function verifyPassword(account, password, users) {
    // Verify accounts created with the new hashed-password system.
    if (account.salt && account.passwordHash) {
        const salt = hexToBytes(account.salt);
        const enteredHash = await hashPassword(password, salt);

        return enteredHash === account.passwordHash;
    }

    // Upgrade an older demo account that stored a plain-text password.
    if (typeof account.password === "string" &&
        account.password === password) {

        const secureRecord = await createPasswordRecord(password);

        account.salt = secureRecord.salt;
        account.passwordHash = secureRecord.passwordHash;

        delete account.password;

        localStorage.setItem(STORAGE_KEY, JSON.stringify(users));

        return true;
    }

    return false;
}

// =====================================
// PASSWORD STRENGTH INDICATOR
// =====================================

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

    const level = password.length === 0
        ? levels[0]
        : levels[Math.max(1, score)];

    strengthFill.style.width = level.width;
    strengthFill.style.background = level.color;
    strengthText.textContent = level.text;
});

// =====================================
// REGISTRATION
// =====================================

document.getElementById("registerForm").addEventListener("submit", async function (event) {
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

    if (!/[0-9]/.test(password)) {
        showMessage("registerMessage", "Your password must contain at least one number.", "error");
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

    if (!isSecureCryptoAvailable()) {
        showMessage(
            "registerMessage",
            "Secure password hashing is unavailable. Open this project using localhost or HTTPS.",
            "error"
        );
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

    try {
        const secureRecord = await createPasswordRecord(password);

        users.push({
            name: name,
            email: email,
            salt: secureRecord.salt,
            passwordHash: secureRecord.passwordHash
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(users));

        showMessage(
            "registerMessage",
            "Account created successfully! You can now sign in.",
            "success"
        );

        document.getElementById("registerForm").reset();
        document.getElementById("strengthFill").style.width = "0%";
        document.getElementById("strengthText").textContent =
            "Password strength: not entered";

    } catch (error) {
        showMessage(
            "registerMessage",
            "Could not securely create your account. Please try again.",
            "error"
        );
    }
});

// =====================================
// LOGIN
// =====================================

document.getElementById("loginForm").addEventListener("submit", async function (event) {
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

    if (!isSecureCryptoAvailable()) {
        showMessage(
            "loginMessage",
            "Secure password verification is unavailable. Open this project using localhost or HTTPS.",
            "error"
        );
        return;
    }

    const users = getUsers();

    const user = users.find(function (account) {
        return account.email === email;
    });

    if (!user) {
        showMessage("loginMessage", "Incorrect email or password. Please try again.", "error");
        return;
    }

    try {
        const passwordIsCorrect = await verifyPassword(user, password, users);

        if (!passwordIsCorrect) {
            showMessage("loginMessage", "Incorrect email or password. Please try again.", "error");
            return;
        }

        openDashboard(user);

    } catch (error) {
        showMessage(
            "loginMessage",
            "Could not verify your account. Please try again.",
            "error"
        );
    }
});

// =====================================
// DASHBOARD
// =====================================

function openDashboard(user) {
    document.getElementById("dashboardName").textContent = user.name;
    document.getElementById("profileName").textContent = user.name;
    document.getElementById("profileEmail").textContent = user.email;

    authContainer.classList.add("hidden");
    dashboard.classList.remove("hidden");
}

// =====================================
// LOGOUT
// =====================================

document.getElementById("logoutButton").addEventListener("click", function () {
    dashboard.classList.add("hidden");
    authContainer.classList.remove("hidden");

    document.getElementById("loginForm").reset();
    document.getElementById("registerForm").reset();

    document.getElementById("strengthFill").style.width = "0%";
    document.getElementById("strengthText").textContent =
        "Password strength: not entered";

    clearMessages();

    loginSection.classList.remove("hidden");
    registerSection.classList.add("hidden");
});
