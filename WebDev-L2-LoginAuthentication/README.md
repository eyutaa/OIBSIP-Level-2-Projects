# SecureSpace — Login & Registration System

A modern, responsive authentication interface built with HTML, CSS, and JavaScript. SecureSpace provides user registration, sign-in, password validation, and a protected demo dashboard.

## Project Overview

SecureSpace is a front-end authentication project developed as part of the **Oasis Infobyte Web Development & Designing Internship — Level 2**.

The application demonstrates how registration and login workflows operate, including password validation, password hashing, and user account management.

## Features

### 1. User Registration
- Create an account using a full name, email, and password.
- Validate required fields.
- Check email format.
- Require a minimum password length of 8 characters.
- Require at least one number in the password.
- Confirm password before registration.
- Require acceptance of the terms and conditions.
- Prevent duplicate email registration.

### 2. User Login
- Sign in using registered email and password.
- Verify entered credentials.
- Display helpful validation and error messages.
- Prevent access when credentials are incorrect.

### 3. Password Security
- Show and hide password functionality.
- Real-time password strength indicator.
- Password hashing using the Web Crypto API.
- PBKDF2 with SHA-256.
- Unique random salt for each registered account.
- Password hashes and salts are stored instead of plaintext passwords.
- Basic migration of older plaintext demo accounts after successful login.

### 4. Demo Dashboard
- Display the user's name.
- Display registered account information.
- Show account status.
- Provide a logout button.
- Restrict dashboard visibility until successful login.

### 5. User Interface
- Modern navy and purple design.
- Responsive layout for different screen sizes.
- Accessible form labels and keyboard focus styles.
- Clear success and error messages.
- Responsive registration and login sections.

## Technologies Used

- HTML5
- CSS3
- JavaScript (Vanilla JavaScript)
- Web Crypto API
- Browser Local Storage

## Project Structure

```text
WebDev-L2-LoginAuthentication/
│
├── index.html
├── style.css
└── script.js
```

## How to Run the Project

1. Download or clone this repository.
2. Open the `WebDev-L2-LoginAuthentication` folder in Visual Studio Code.
3. Open the project using the Live Server extension.
4. Register a new account.
5. Sign in using the registered email and password.
6. Explore the dashboard and test the logout functionality.

**Note:** Web Crypto API functionality requires a secure context, such as localhost through Live Server or HTTPS.

## Security Note

This project is a front-end educational demonstration, not a production authentication system. Although it uses password hashing and salting, browser-side storage and client-side access controls are not sufficient for real-world authentication.

A production system should use server-side authentication, secure session management, HTTPS, and appropriate security protections.

## Learning Outcomes

Through this project, I practiced:

