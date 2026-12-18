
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
