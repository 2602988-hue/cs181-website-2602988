
/* =========================================
   BYTECARE JAVASCRIPT
   DAY 3 - STEP 1
   ========================================= */

// 1. Display the current year in the footer

const currentYearElement = document.querySelector("#current-year");

if (currentYearElement) {
    currentYearElement.textContent = String(new Date().getFullYear());
}


// 2. Create a Back to Top button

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
   DAY 3: DARK MODE WITH LOCAL STORAGE
   ========================================= */

// Find the dark mode button
const themeToggleButton = document.querySelector("#theme-toggle");

// Get the previously saved theme
const savedTheme = localStorage.getItem("bytecare-theme");

// Restore dark mode if it was previously selected
if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

// Update the button text
function updateThemeButton() {

    if (document.body.classList.contains("dark")) {
        themeToggleButton.textContent = "Light Mode";
    } else {
        themeToggleButton.textContent = "Dark Mode";
    }
}

// Check whether the button exists
if (themeToggleButton) {

    // Set the correct button text when the page loads
    updateThemeButton();

    // Listen for button clicks
    themeToggleButton.addEventListener("click", () => {

        // Switch between dark and light mode
        const isDarkMode = document.body.classList.toggle("dark");

        // Remember the selected theme
        localStorage.setItem(
            "bytecare-theme",
            isDarkMode ? "dark" : "light"
        );

        // Update the button text
        updateThemeButton();
    });
}

/* =========================================
   DAY 3: MOBILE HAMBURGER MENU
   ========================================= */

// Find the menu button and navigation
const menuToggleButton = document.querySelector("#menu-toggle");
const siteNavigation = document.querySelector("#site-navigation");

// Check that both elements exist
if (menuToggleButton && siteNavigation) {

    // Listen for clicks on the hamburger button
    menuToggleButton.addEventListener("click", () => {

        // Show or hide the navigation
        const isMenuOpen = siteNavigation.classList.toggle("is-open");

        // Update accessibility information
        menuToggleButton.setAttribute(
            "aria-expanded",
            String(isMenuOpen)
        );

        // Change the button symbol
        menuToggleButton.textContent = isMenuOpen ? "×" : "☰";

        // Update its accessible name
        menuToggleButton.setAttribute(
            "aria-label",
            isMenuOpen ? "Close navigation" : "Open navigation"
        );
    });

    // Close the menu after selecting a navigation link
    const navigationLinks = siteNavigation.querySelectorAll("a");

    navigationLinks.forEach((link) => {

        link.addEventListener("click", () => {

            if (window.matchMedia("(max-width: 599px)").matches) {

                siteNavigation.classList.remove("is-open");

                menuToggleButton.setAttribute(
                    "aria-expanded",
                    "false"
                );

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
   DAY 3: SEARCH AND CATEGORY FILTERING
   ========================================= */

// Find the required HTML elements
const serviceGrid = document.querySelector("#service-grid");
const serviceStatus = document.querySelector("#service-status");
const searchInput = document.querySelector("#service-search");
const filterButtons = document.querySelectorAll(".filter-button");

// Store all services
let allServices = [];

// Remember the selected category
let activeCategory = "all";


// FUNCTION: Display filtered services
function renderServices() {

    // Get the search text
    const searchTerm = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    // Filter the services
    const filteredServices = allServices.filter((service) => {

        // Check the selected category
        const matchesCategory =
            activeCategory === "all" ||
            service.category === activeCategory;

        // Check the search text
        const searchableText =
            `${service.name} ${service.description} ${service.category}`
            .toLowerCase();

        const matchesSearch =
            searchableText.includes(searchTerm);

        // Both conditions must be true
        return matchesCategory && matchesSearch;
    });

    // Clear previously displayed cards
    serviceGrid.replaceChildren();

    // Handle empty search results
    if (filteredServices.length === 0) {

        serviceStatus.textContent =
            "No matching services found. Try another search.";

        return;
    }

    // Generate a card for every matching service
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

        // Add all elements to the card
        card.append(
            image,
            heading,
            category,
            description,
            price
        );

        // Add the card to the service grid
        serviceGrid.append(card);
    });

    // Update the number of displayed services
    serviceStatus.textContent =
        `${filteredServices.length} of ${allServices.length} services shown.`;
}


// FUNCTION: Load services from JSON
async function loadServices() {

    // Only run on the Services page
    if (!serviceGrid || !serviceStatus) {
        return;
    }

    serviceStatus.textContent = "Loading services...";

    try {

        // Fetch the JSON file
        const response = await fetch("data/items.json");

        if (!response.ok) {
            throw new Error("Unable to load service data.");
        }

        // Convert JSON into JavaScript data
        const services = await response.json();

        if (!Array.isArray(services)) {
            throw new Error("Invalid service data.");
        }

        // Save the services
        allServices = services;

        // Display the services
        renderServices();

    } catch (error) {

        console.error("Service loading error:", error);

        serviceStatus.textContent =
            "Sorry, services could not be loaded.";
    }
}


// Search event
if (searchInput) {
    searchInput.addEventListener("input", renderServices);
}


// Category filter events
filterButtons.forEach((button) => {

    const isActive = button.dataset.filter === activeCategory;

    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));

    button.addEventListener("click", () => {

        // Get the selected category
        activeCategory = button.dataset.filter;

        // Update the active button
        filterButtons.forEach((filterButton) => {

            const selected =
                filterButton === button;

            filterButton.classList.toggle("active", selected);

            filterButton.setAttribute(
                "aria-pressed",
                String(selected)
            );
        });

        // Display the matching services
        renderServices();
    });
});


// Start loading the services
if (serviceGrid && serviceStatus) {
    loadServices();
}

/* =========================================
   DAY 3: CONTACT FORM VALIDATION
   ========================================= */

// Find the contact form and its fields
const contactForm = document.querySelector("#contact-form");

const nameInput = document.querySelector("#customer-name");
const emailInput = document.querySelector("#customer-email");
const serviceInput = document.querySelector("#service-type");
const messageInput = document.querySelector("#customer-message");

const formMessage = document.querySelector("#form-message");


// Check whether the contact form exists
if (contactForm && formMessage) {

    // Listen for form submission
    contactForm.addEventListener("submit", (event) => {

        // Prevent the page from reloading
        event.preventDefault();

        // Clear previous messages
        formMessage.textContent = "";
        formMessage.className = "";

        // Store validation errors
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

        // Display errors if any field is invalid
        if (errors.length > 0) {

            formMessage.textContent = errors.join(" ");

            formMessage.classList.add("form-message-error");

            return;
        }

        // Display success when all fields are valid
        formMessage.textContent =
            "Your form passed validation! This demonstration website does not send messages to a server.";

        formMessage.classList.add("form-message-success");
    });
}

