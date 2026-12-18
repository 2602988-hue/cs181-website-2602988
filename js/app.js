
/* =========================================
   BYTECARE WEBSITE JAVASCRIPT
   Complete Day 3 Version
   ========================================= */


/* =========================================
   1. DYNAMIC FOOTER YEAR
   ========================================= */

const currentYearElement = document.querySelector("#current-year");

if (currentYearElement) {
    currentYearElement.textContent = String(new Date().getFullYear());
}


/* =========================================
   2. BACK TO TOP BUTTON (BOM)
   ========================================= */

const footer = document.querySelector(".site-footer");

if (footer) {
    const backToTopButton = document.createElement("button");

    backToTopButton.type = "button";
    backToTopButton.className = "back-to-top";
    backToTopButton.textContent = "Back to Top";

    backToTopButton.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    footer.append(backToTopButton);
}


/* =========================================
   3. DARK MODE WITH LOCAL STORAGE
   ========================================= */

const themeToggleButton = document.querySelector("#theme-toggle");

const savedTheme = localStorage.getItem("bytecare-theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

function updateThemeButton() {
    if (!themeToggleButton) {
        return;
    }

    if (document.body.classList.contains("dark")) {
        themeToggleButton.textContent = "Light Mode";
    } else {
        themeToggleButton.textContent = "Dark Mode";
    }
}

if (themeToggleButton) {
    updateThemeButton();

    themeToggleButton.addEventListener("click", () => {
        const isDarkMode = document.body.classList.toggle("dark");

        localStorage.setItem(
            "bytecare-theme",
            isDarkMode ? "dark" : "light"
        );

        updateThemeButton();
    });
}


/* =========================================
   4. MOBILE HAMBURGER MENU
   ========================================= */

const menuToggleButton = document.querySelector("#menu-toggle");
const siteNavigation = document.querySelector("#site-navigation");

if (menuToggleButton && siteNavigation) {

    menuToggleButton.addEventListener("click", () => {

        const isMenuOpen = siteNavigation.classList.toggle("is-open");

        menuToggleButton.setAttribute(
            "aria-expanded",
            String(isMenuOpen)
        );

        menuToggleButton.textContent = isMenuOpen ? "×" : "☰";

        menuToggleButton.setAttribute(
            "aria-label",
            isMenuOpen ? "Close navigation" : "Open navigation"
        );
    });

    const navigationLinks = siteNavigation.querySelectorAll("a");

    navigationLinks.forEach((link) => {

        link.addEventListener("click", () => {

            if (window.matchMedia("(max-width: 599px)").matches) {

                siteNavigation.classList.remove("is-open");

                menuToggleButton.setAttribute("aria-expanded", "false");
                menuToggleButton.textContent = "☰";
                menuToggleButton.setAttribute(
                    "aria-label",
                    "Open navigation"
                );
            }
        });
    });
}


/* =========================================
   5. SERVICE DATA, SEARCH AND FILTERING
   ========================================= */

const serviceGrid = document.querySelector("#service-grid");
const serviceStatus = document.querySelector("#service-status");
const searchInput = document.querySelector("#service-search");
const filterButtons = document.querySelectorAll(".filter-button");

let allServices = [];
let activeCategory = "all";


// Create and display filtered service cards
function renderServices() {

    if (!serviceGrid || !serviceStatus) {
        return;
    }

    const searchTerm = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    // Filter the services by category and search text
    const filteredServices = allServices.filter((service) => {

        const matchesCategory =
            activeCategory === "all" ||
            service.category === activeCategory;

        const searchableText =
            `${service.name} ${service.description} ${service.category}`
                .toLowerCase();

        const matchesSearch = searchableText.includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    // Remove previously displayed cards
    serviceGrid.replaceChildren();

    // Display a message when no services match
    if (filteredServices.length === 0) {
        serviceStatus.textContent =
            "No matching services found. Try another search.";

        return;
    }

    // Create a card for every matching service
    filteredServices.forEach((service) => {

        const card = document.createElement("article");
        card.className = "service-card";

        const image = document.createElement("img");
        image.src = service.image;
        image.alt = service.alt;
        image.loading = "lazy";

        const heading = document.createElement("h3");
        heading.textContent = service.name;

        const category = document.createElement("p");
        category.textContent = `Category: ${service.category}`;

        const description = document.createElement("p");
        description.textContent = service.description;

        const price = document.createElement("p");
        price.textContent =
            `Estimated Price: PKR ${Number(service.price).toLocaleString("en-PK")}`;

        // Create a link to request this particular service
        const requestLink = document.createElement("a");
        requestLink.className = "button";

        requestLink.href =
            `contact.html?service=${encodeURIComponent(service.formValue)}`;

        requestLink.textContent = "Request This Service";

        // Add all elements to the service card
        card.append(
            image,
            heading,
            category,
            description,
            price,
            requestLink
        );

        // Display the completed card
        serviceGrid.append(card);
    });

    serviceStatus.textContent =
        `${filteredServices.length} of ${allServices.length} services shown.`;
}


// Load service information from the JSON file
async function loadServices() {

    if (!serviceGrid || !serviceStatus) {
        return;
    }

    serviceStatus.textContent = "Loading services...";

    try {

        const response = await fetch("data/items.json");

        if (!response.ok) {
            throw new Error("Unable to load service data.");
        }

        const services = await response.json();

        if (!Array.isArray(services)) {
            throw new Error("Invalid service data.");
        }

        allServices = services;

        renderServices();

    } catch (error) {

        console.error("Service loading error:", error);

        serviceStatus.textContent =
            "Sorry, services could not be loaded. Please try again.";
    }
}


// Search services while the visitor types
if (searchInput) {
    searchInput.addEventListener("input", renderServices);
}


// Set up category filter buttons
filterButtons.forEach((button) => {

    const isActive = button.dataset.filter === activeCategory;

    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));

    button.addEventListener("click", () => {

        activeCategory = button.dataset.filter;

        filterButtons.forEach((filterButton) => {

            const selected = filterButton === button;

            filterButton.classList.toggle("active", selected);

            filterButton.setAttribute(
                "aria-pressed",
                String(selected)
            );
        });

        renderServices();
    });
});


// Load services only on the Services page
if (serviceGrid && serviceStatus) {
    loadServices();
}


/* =========================================
   6. CONTACT FORM AND AUTOMATIC SERVICE
   ========================================= */

const contactForm = document.querySelector("#contact-form");

const nameInput = document.querySelector("#customer-name");
const emailInput = document.querySelector("#customer-email");
const serviceInput = document.querySelector("#service-type");
const messageInput = document.querySelector("#customer-message");

const formMessage = document.querySelector("#form-message");


// Read the service requested through the URL
const requestedService =
    new URLSearchParams(window.location.search).get("service");

// Automatically select the matching service
if (serviceInput && requestedService) {

    const matchingOption = Array.from(serviceInput.options)
        .some((option) => option.value === requestedService);

    if (matchingOption) {
        serviceInput.value = requestedService;
    }
}


// Validate the contact form
if (
    contactForm &&
    formMessage &&
    nameInput &&
    emailInput &&
    serviceInput &&
    messageInput
) {

    contactForm.addEventListener("submit", (event) => {

        // Stop normal form submission
        event.preventDefault();

        // Clear previous messages
        formMessage.textContent = "";
        formMessage.className = "";

        const errors = [];

        // Check the name
        if (nameInput.value.trim() === "") {
            errors.push("Please enter your name.");
        }

        // Check the email
        if (emailInput.value.trim() === "") {
            errors.push("Please enter your email address.");
        } else if (emailInput.validity.typeMismatch) {
            errors.push("Please enter a valid email address.");
        }

        // Check the selected service
        if (serviceInput.value.trim() === "") {
            errors.push("Please select a repair service.");
        }

        // Check the message
        if (messageInput.value.trim() === "") {
            errors.push("Please enter your message.");
        }

        // Display errors when the form is invalid
        if (errors.length > 0) {

            formMessage.textContent = errors.join(" ");
            formMessage.classList.add("form-message-error");

            return;
        }

        // Display confirmation when validation succeeds
        formMessage.textContent =
            "Your form passed validation! This demonstration website does not send messages to a server.";

        formMessage.classList.add("form-message-success");
    });
}

/* =========================================
   DAY 3: RESET SEARCH AND FILTERS
   ========================================= */

// Find the reset button
const resetFiltersButton = document.querySelector("#reset-filters");

// Reset everything when the button is clicked
if (resetFiltersButton) {

    resetFiltersButton.addEventListener("click", () => {

        // Clear the search box
        if (searchInput) {
            searchInput.value = "";
        }

        // Return to the All category
        activeCategory = "all";

        // Update the filter buttons
        filterButtons.forEach((button) => {

            const selected = button.dataset.filter === "all";

            button.classList.toggle("active", selected);

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );
        });

        // Display all six services again
        renderServices();

        // Return keyboard focus to the search box
        if (searchInput) {
            searchInput.focus();
        }
    });
}
