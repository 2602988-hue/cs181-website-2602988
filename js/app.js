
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
   DAY 3: FETCH JSON AND GENERATE SERVICE CARDS
   ========================================= */

// Find the service grid and status message
const serviceGrid = document.querySelector("#service-grid");
const serviceStatus = document.querySelector("#service-status");

// Load services from the JSON file
async function loadServices() {

    // Only run this feature on the Services page
    if (!serviceGrid || !serviceStatus) {
        return;
    }

    serviceStatus.textContent = "Loading services...";

    try {

        // Fetch the JSON file
        const response = await fetch("data/items.json");

        // Check whether the request succeeded
        if (!response.ok) {
            throw new Error("Unable to load service data.");
        }

        // Convert the response into JavaScript data
        const services = await response.json();

        // Check that the received data is an array
        if (!Array.isArray(services)) {
            throw new Error("Service data has an invalid format.");
        }

        // Create HTML cards from the service data
        const serviceCards = services.map((service) => {

            // Create the main card
            const card = document.createElement("article");
            card.className = "service-card";

            // Create the service image
            const image = document.createElement("img");
            image.src = service.image;
            image.alt = service.alt;
            image.loading = "lazy";

            // Create the service heading
            const heading = document.createElement("h3");
            heading.textContent = service.name;

            // Create the service category
            const category = document.createElement("p");
            category.textContent = `Category: ${service.category}`;

            // Create the description
            const description = document.createElement("p");
            description.textContent = service.description;

            // Create the price
            const price = document.createElement("p");
            price.textContent = `Estimated Price: PKR ${Number(service.price).toLocaleString("en-PK")}`;

            // Put everything inside the card
            card.append(
                image,
                heading,
                category,
                description,
                price
            );

            return card;
        });

        // Remove any previous cards
        serviceGrid.replaceChildren();

        // Display all generated cards
        serviceCards.forEach((card) => {
            serviceGrid.append(card);
        });

        // Display the loading result
        serviceStatus.textContent =
            `${serviceCards.length} services loaded successfully.`;

    } catch (error) {

        // Display an error in the browser console
        console.error("Service loading error:", error);

        // Display a message on the website
        serviceStatus.textContent =
            "Sorry, services could not be loaded. Please try again.";
    }
}

// Start loading the services
if (serviceGrid && serviceStatus) {
    loadServices();
}
