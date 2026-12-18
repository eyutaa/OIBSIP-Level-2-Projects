
/* =========================================
   INSPIRING MINDS — FEI-FEI LI
   Interactive Features
========================================= */

// 1. MOBILE NAVIGATION

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const navigationItems = document.querySelectorAll(".nav-links a");

function closeMenu() {
    if (!menuToggle || !navLinks) return;

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navLinks.classList.remove("active");
}

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        const isExpanded =
            menuToggle.getAttribute("aria-expanded") === "true";

        menuToggle.setAttribute(
            "aria-expanded",
            String(!isExpanded)
        );

        menuToggle.setAttribute(
            "aria-label",
            isExpanded ? "Open navigation menu" : "Close navigation menu"
        );

        navLinks.classList.toggle("active");

    });

    // Close menu after selecting a navigation link
    navigationItems.forEach(link => {

        link.addEventListener("click", closeMenu);

    });

    // Close menu with Escape key
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeMenu();
        }

    });

    // Close menu when clicking outside navigation
    document.addEventListener("click", event => {

        const clickedInsideNavigation =
            navLinks.contains(event.target) ||
            menuToggle.contains(event.target);

        if (!clickedInsideNavigation) {
            closeMenu();
        }

    });

}


// 2. SMOOTH SECTION NAVIGATION

navigationItems.forEach(link => {

    link.addEventListener("click", () => {

        const targetId = link.getAttribute("href");

        const targetSection = document.querySelector(targetId);

        if (targetSection) {
            targetSection.scrollIntoView({
                behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? "auto" : "smooth"
            });
        }

    });

});


// 3. ACTIVE NAVIGATION LINK

const pageSections = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                const currentId = entry.target.id;

                navigationItems.forEach(link => {

                    const isActive =
                        link.getAttribute("href") === `#${currentId}`;

                    if (isActive) {
                        link.setAttribute("aria-current", "location");
                    } else {
                        link.removeAttribute("aria-current");
                    }

                });

            }

        });

    }, {
        rootMargin: "-25% 0px -65% 0px"
    });

    pageSections.forEach(section => {
        sectionObserver.observe(section);
    });

}


// 4. REVEAL CONTENT ON SCROLL

const revealElements = document.querySelectorAll(
    ".section-heading, .about-content, .timeline-item, " +
    ".achievement-card, .impact-content, .reference-links, .inspiration"
);

if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                revealObserver.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.12
    });

    revealElements.forEach(element => {

        element.classList.add("reveal");

        revealObserver.observe(element);

    });

} else {

    revealElements.forEach(element => {
        element.classList.add("visible");
    });

}


// 5. CURRENT YEAR IN FOOTER

const footerYear = document.querySelector(".footer-small:last-child");

if (footerYear) {

    footerYear.textContent =
        `© ${new Date().getFullYear()} Inspiring Minds. Educational tribute project.`;

}


// 6. CLOSE MENU WHEN SCREEN BECOMES DESKTOP

window.addEventListener("resize", () => {

    if (window.innerWidth > 700) {
        closeMenu();
    }

});

