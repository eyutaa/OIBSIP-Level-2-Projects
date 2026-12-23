```javascript
document.addEventListener("DOMContentLoaded", function () {

    // Add your real email address here
    const portfolioEmail = "eyerusalemberihun333@gmail.com";

    // Get HTML elements
    const loader = document.getElementById("loader");
    const currentYear = document.getElementById("currentYear");
    const themeToggle = document.getElementById("themeToggle");
    const languageToggle = document.getElementById("languageToggle");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const backToTop = document.getElementById("backToTop");
    const toast = document.getElementById("toast");

    const projectModal = document.getElementById("projectModal");
    const modalClose = document.getElementById("modalClose");
    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = document.getElementById("modalDescription");
    const modalTech = document.getElementById("modalTech");

    const contactForm = document.getElementById("contactForm");

    // Display current year
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // Loading animation
    window.addEventListener("load", function () {
        setTimeout(function () {
            if (loader) {
                loader.classList.add("hidden");
            }
        }, 500);
    });

    // Notification function
    function showToast(message) {
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        setTimeout(function () {
            toast.classList.remove("show");
        }, 3000);
    }

    // Light and dark mode
    const savedTheme = localStorage.getItem("portfolioTheme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    if (themeToggle) {
        themeToggle.addEventListener("click", function () {

            document.body.classList.toggle("dark-mode");

            const isDark = document.body.classList.contains("dark-mode");

            localStorage.setItem(
                "portfolioTheme",
                isDark ? "dark" : "light"
            );

            themeToggle.textContent = isDark ? "☀️" : "🌙";
        });
    }

    // Mobile menu
    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", function () {
            navLinks.classList.toggle("open");
        });

        navLinks.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {
                navLinks.classList.remove("open");
            });

        });
    }

    // Back to top
    window.addEventListener("scroll", function () {

        if (backToTop) {
            backToTop.classList.toggle("show", window.scrollY > 400);
        }

    });

    if (backToTop) {
        backToTop.addEventListener("click", function () {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });
    }

    // Project information
    const projects = {

        "PizzaNova": {
            title: "PizzaNova - Pizza Delivery Website",
            description: "A responsive pizza delivery website with a menu, shopping cart, custom pizza builder, favourites, checkout and order history.",
            tech: "React, JavaScript, CSS, Vite, Local Storage"
        },

        "MediCare": {
            title: "MediCare - Medicine Reminder App",
            description: "A mobile application concept designed to help users manage medicines, reminders, health information and pharmacy details.",
            tech: "Flutter, Dart"
        },

        "Smart Calculator": {
            title: "Smart Calculator",
            description: "A responsive calculator with scientific functions, calculation history and accessibility-focused features.",
            tech: "HTML, CSS, JavaScript, Local Storage"
        },

        "StudyFlow": {
            title: "StudyFlow",
            description: "A study productivity application designed to help students organize tasks and manage their study activities.",
            tech: "HTML, CSS, JavaScript"
        },

        "Hospital Management System": {
            title: "Hospital Management System",
            description: "A Java academic project demonstrating database connectivity and hospital management operations.",
            tech: "Java, JDBC, SQL"
        },

        "Addis Homes": {
            title: "Addis Homes UI Design",
            description: "A real-estate application interface concept designed in Figma with a modern Ethiopian-inspired visual style.",
            tech: "Figma, UI/UX Design"
        }

    };

    // Open project details
    document.querySelectorAll(".project-link").forEach(function (button) {

        button.addEventListener("click", function () {

            const card = button.closest(".project-card");

            if (!card) return;

            const titleElement = card.querySelector("h3");

            if (!titleElement) return;

            const title = titleElement.textContent.trim();
            const project = projects[title];

            if (!project || !projectModal) return;

            if (modalTitle) {
                modalTitle.textContent = project.title;
            }

            if (modalDescription) {
                modalDescription.textContent = project.description;
            }

            if (modalTech) {
                modalTech.textContent = project.tech;
            }

            projectModal.classList.add("show");

        });

    });

    // Close project modal
    function closeModal() {

        if (projectModal) {
            projectModal.classList.remove("show");
        }

    }

    if (modalClose) {
        modalClose.addEventListener("click", closeModal);
    }

    if (projectModal) {

        projectModal.addEventListener("click", function (event) {

            if (event.target === projectModal) {
                closeModal();
            }

        });

    }

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeModal();
        }

    });

    // Project category filters
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            filterButtons.forEach(function (item) {
                item.classList.remove("active");
            });

            button.classList.add("active");

            const filter = button.dataset.filter;

            projectCards.forEach(function (card) {

                const category = card.dataset.category;

                if (filter === "all" || filter === category) {
                    card.style.display = "";
                } else {
                    card.style.display = "none";
                }

            });

        });

    });

    // Contact form
    if (contactForm) {

        contactForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const visitorName = document.getElementById("visitorName");
            const visitorEmail = document.getElementById("visitorEmail");
            const visitorMessage = document.getElementById("visitorMessage");

            if (!visitorName || !visitorEmail || !visitorMessage) {
                return;
            }

            const name = visitorName.value.trim();
            const email = visitorEmail.value.trim();
            const message = visitorMessage.value.trim();

            if (!name || !email || !message) {
                showToast("Please complete all fields.");
                return;
            }

            if (portfolioEmail === "YOUR_EMAIL@example.com") {
                showToast("Please add your email address in script.js.");
                return;
            }

            const subject = encodeURIComponent(
                "Portfolio Contact from " + name
            );

            const body = encodeURIComponent(
                "Name: " + name +
                "\nEmail: " + email +
                "\n\nMessage:\n" + message
            );

            window.location.href =
                "mailto:" + portfolioEmail +
                "?subject=" + subject +
                "&body=" + body;

            showToast("Opening your email application...");

            contactForm.reset();

        });

    }

    // Scroll reveal animation
    const revealElements = document.querySelectorAll(
        ".section-heading, .skill-card, .project-card, .timeline-item, .about-card, .stat-card, .language-card"
    );

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(function (entries) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.12
        });

        revealElements.forEach(function (element) {

            element.classList.add("reveal");

            observer.observe(element);

        });

    } else {

        revealElements.forEach(function (element) {
            element.classList.add("visible");
        });

    }

    // Language toggle
    let currentLanguage = "en";

    const translations = {
        en: {
            Home: "Home",
            About: "About",
            Skills: "Skills",
            Projects: "Projects",
            Journey: "Journey",
            Contact: "Contact"
        },

        am: {
            Home: "መነሻ",
            About: "ስለ እኔ",
            Skills: "ክህሎቶች",
            Projects: "ፕሮጀክቶች",
            Journey: "ትምህርት",
            Contact: "አግኙኝ"
        }
    };

    if (languageToggle) {

        languageToggle.addEventListener("click", function () {

            currentLanguage = currentLanguage === "en" ? "am" : "en";

            const words = translations[currentLanguage];

            document.querySelectorAll(".nav-links a").forEach(function (link) {

                if (!link.dataset.originalText) {
                    link.dataset.originalText = link.textContent.trim();
                }

                const originalText = link.dataset.originalText;

                link.textContent = currentLanguage === "en"
                    ? originalText
                    : (words[originalText] || originalText);

            });

            languageToggle.textContent =
                currentLanguage === "en" ? "አማ" : "EN";

            showToast(
                currentLanguage === "en"
                    ? "English selected"
                    : "አማርኛ ተመርጧል"
            );

        });

    }

    // Active navigation link
    const sections = document.querySelectorAll("section[id]");
    const navigationLinks = document.querySelectorAll(".nav-links a");

    window.addEventListener("scroll", function () {

        let currentSection = "";

        sections.forEach(function (section) {

            const sectionTop = section.offsetTop - 130;

            if (window.scrollY >= sectionTop) {
                currentSection = section.getAttribute("id");
            }

        });

        navigationLinks.forEach(function (link) {

            link.classList.remove("active");

            if (link.getAttribute("href") === "#" + currentSection) {
                link.classList.add("active");
            }

        });

    });

});
```
