
// BOOTSTRAP FORM VALIDATION
(() => {
    'use strict';

    const forms = document.querySelectorAll('.needs-validation');

    Array.from(forms).forEach(form => {
        form.addEventListener('submit', event => {

            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }

            form.classList.add('was-validated');

        }, false);
    });
})();


// TAX TOGGLE
document.addEventListener("DOMContentLoaded", () => {

    const taxSwitch = document.getElementById("flexSwitchCheckDefault");

    if (taxSwitch) {

        const originalPrices = document.querySelectorAll(".original-price");
        const taxTotals = document.querySelectorAll(".tax-total");

        function updateTaxDisplay() {

            originalPrices.forEach(element => {
                element.style.display = taxSwitch.checked ? "none" : "inline";
            });

            taxTotals.forEach(element => {
                element.style.display = taxSwitch.checked ? "inline" : "none";
            });

        }

        updateTaxDisplay();

        taxSwitch.addEventListener("change", updateTaxDisplay);
    }


    // CATEGORY FILTER SCROLL BUTTONS
    const filtersContainer = document.getElementById("filters-container");
    const leftButton = document.querySelector(".left-btn");
    const rightButton = document.querySelector(".right-btn");

    if (filtersContainer && leftButton && rightButton) {

        leftButton.addEventListener("click", () => {
            filtersContainer.scrollBy({
                left: -300,
                behavior: "smooth"
            });
        });

        rightButton.addEventListener("click", () => {
            filtersContainer.scrollBy({
                left: 300,
                behavior: "smooth"
            });
        });

    }

});
