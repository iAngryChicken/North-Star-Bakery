// Products the customer can save as favorites
const products = [
    { name: "Sourdough breads", price: "$7 - $9" },
    { name: "Seeded Bread", price: "$8 - $10" },
    { name: "Rye Loaf", price: "$8 - $11" },
    { name: "Dinner Rolls", price: "$5 - $7" },
    { name: "Signature Loaf", price: "$9 - $12" },
    { name: "Butter Croissant", price: "$3 - $4" },
    { name: "Cinnamon Roll", price: "$4 - $5" },
    { name: "Cookies", price: "$2 - $3 each" },
    { name: "Small Cake (6 inch)", price: "$28 - $38" },
    { name: "Large Cake (9 inch)", price: "$45 - $65" },
    { name: "Cupcakes", price: "$30 - $40" },
    { name: "Custom Event Cakes", price: "price depends on size and design" }
];

let favorites = [];

const storageKeys = {
    favorites: "favorites",
    name: "formName",
    email: "formEmail"
};

// Saved data
function saveFavorites() {
    localStorage.setItem(storageKeys.favorites, JSON.stringify(favorites));
}

function loadFavorites() {
    const saved = localStorage.getItem(storageKeys.favorites);
    if (saved !== null) {
        const savedNames = JSON.parse(saved);
        favorites = [];
        for (let i = 0; i < savedNames.length; i++) {
            if (findProduct(savedNames[i]) !== null) {
                favorites.push(savedNames[i]);
            }
        }
    }
}

function findProduct(name) {
    for (let i = 0; i < products.length; i++) {
        if (products[i].name === name) {
            return products[i];
        }
    }
    return null;
}

function findProductInText(text) {
    for (let i = 0; i < products.length; i++) {
        if (text.includes(products[i].name)) {
            return products[i];
        }
    }
    return null;
}

function isFavorite(name) {
    return favorites.includes(name);
}

function addFavorite(name) {
    if (!isFavorite(name)) {
        favorites.push(name);
        saveFavorites();
    }
}

function removeFavorite(name) {
    const updated = [];
    for (let i = 0; i < favorites.length; i++) {
        if (favorites[i] !== name) {
            updated.push(favorites[i]);
        }
    }
    favorites = updated;
    saveFavorites();
}

function toggleFavorite(name) {
    if (isFavorite(name)) {
        removeFavorite(name);
    } else {
        addFavorite(name);
    }
    updatePage();
}

// Save buttons next to each product
function createSaveButton(name) {
    const button = document.createElement("button");
    button.className = "fav-button save-button";
    button.dataset.product = name;
    button.addEventListener("click", function () {
        toggleFavorite(name);
    });
    return button;
}

function addSaveButtons() {
    const items = document.querySelectorAll("main li, main figcaption");
    items.forEach(function (item) {
        const product = findProductInText(item.textContent);
        if (product !== null) {
            item.appendChild(createSaveButton(product.name));
        }
    });
}

function updateSaveButtons() {
    const buttons = document.querySelectorAll(".save-button");
    buttons.forEach(function (button) {
        const name = button.dataset.product;
        if (isFavorite(name)) {
            button.textContent = "Saved";
            button.classList.add("saved");
            button.setAttribute("aria-label", "Remove " + name + " from favorites");
        } else {
            button.textContent = "Save";
            button.classList.remove("saved");
            button.setAttribute("aria-label", "Save " + name + " to favorites");
        }
    });
}

// "Your Favorites" list
function createFavoriteItem(name) {
    const product = findProduct(name);
    const item = document.createElement("li");
    item.className = "favorite-item";

    const label = document.createElement("span");
    label.textContent = name + ", " + product.price;

    const removeButton = document.createElement("button");
    removeButton.className = "fav-button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", "Remove " + name + " from favorites");
    removeButton.addEventListener("click", function () {
        removeFavorite(name);
        updatePage();
    });

    item.append(label, removeButton);
    return item;
}

function renderFavorites() {
    const list = document.getElementById("favorites-list");
    const status = document.getElementById("favorites-status");
    const orderLink = document.getElementById("favorites-order");

    list.innerHTML = "";
    favorites.forEach(function (name) {
        list.appendChild(createFavoriteItem(name));
    });

    if (favorites.length === 0) {
        status.textContent = "You have not saved any products yet. Use the Save buttons above to build your list.";
        orderLink.classList.add("hidden");
    } else {
        orderLink.classList.remove("hidden");
        if (favorites.length === 1) {
            status.textContent = "You have saved 1 product.";
        } else {
            status.textContent = "You have saved " + favorites.length + " products.";
        }
    }
}

function updatePage() {
    updateSaveButtons();
    renderFavorites();
}

function initFavorites() {
    const list = document.getElementById("favorites-list");
    if (list) {
        loadFavorites();
        addSaveButtons();
        updatePage();
    }
}

initFavorites();

// Contact form validation
const formFields = ["fullName", "email", "requestType", "pickupDate", "itemDetails"];

const errorMessages = {
    fullName: {
        empty: "Please enter your name.",
        short: "Your name needs at least 2 characters."
    },
    email: {
        empty: "Please enter your email address.",
        format: "Please enter a valid email, for example name@example.com."
    },
    requestType: {
        empty: "Please choose a request type."
    },
    pickupDate: {
        empty: "Please choose a pickup date.",
        range: "Please choose a date between November 5, 2026 and December 31, 2027."
    },
    itemDetails: {
        empty: "Please tell us what you would like to order.",
        short: "Please add a few more details (at least 10 characters)."
    }
};

function isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
}

function getFieldError(input) {
    const value = input.value.trim();
    const messages = errorMessages[input.id];

    if (value === "") {
        return messages.empty;
    }

    switch (input.id) {
        case "fullName":
            if (value.length < 2) {
                return messages.short;
            }
            break;
        case "email":
            if (!isValidEmail(value)) {
                return messages.format;
            }
            break;
        case "pickupDate":
            if (value < input.getAttribute("min") || value > input.getAttribute("max")) {
                return messages.range;
            }
            break;
        case "itemDetails":
            if (value.length < 10) {
                return messages.short;
            }
            break;
    }

    return "";
}

function showError(inputId, message) {
    const input = document.querySelector("#" + inputId);
    const errorSpan = document.querySelector("#" + inputId + "-error");

    input.classList.add("input-error");
    errorSpan.textContent = message;
}

function clearError(inputId) {
    const input = document.querySelector("#" + inputId);
    const errorSpan = document.querySelector("#" + inputId + "-error");

    input.classList.remove("input-error");
    errorSpan.textContent = "";
}

function checkField(input) {
    const message = getFieldError(input);

    if (message === "") {
        clearError(input.id);
        return true;
    }

    showError(input.id, message);
    return false;
}

function validateForm() {
    let errorCount = 0;

    formFields.forEach(function (fieldId) {
        const input = document.getElementById(fieldId);
        if (!checkField(input)) {
            errorCount++;
        }
    });

    return errorCount;
}

function showFormStatus(message, type) {
    const status = document.getElementById("form-status");
    status.textContent = message;
    status.classList.remove("success", "error");
    status.classList.add(type);
}

function showErrorSummary(errorCount) {
    if (errorCount === 1) {
        showFormStatus("Please fix the field marked above before sending.", "error");
    } else {
        showFormStatus("Please fix the " + errorCount + " fields marked above before sending.", "error");
    }
}

function updateErrorSummary() {
    const status = document.getElementById("form-status");
    const errorCount = document.querySelectorAll("form .input-error").length;

    if (status.classList.contains("success") && errorCount > 0) {
        status.textContent = "";
        status.classList.remove("success");
    }

    if (status.classList.contains("error")) {
        if (errorCount === 0) {
            status.textContent = "";
            status.classList.remove("error");
        } else {
            showErrorSummary(errorCount);
        }
    }
}

function handleSendClick() {
    const errorCount = validateForm();
    if (errorCount > 0) {
        showErrorSummary(errorCount);
    }
}

function handleSubmit(event) {
    event.preventDefault();

    const errorCount = validateForm();
    if (errorCount > 0) {
        showErrorSummary(errorCount);
    } else {
        const name = document.getElementById("fullName").value.trim();
        saveContactInfo();
        showFormStatus("Thank you, " + name + "! We received your request and will reply by email to confirm. Your name and email will be filled in for your next request.", "success");
    }
}

function handleFieldInput(event) {
    const input = event.target;
    if (input.classList.contains("input-error")) {
        checkField(input);
        updateErrorSummary();
    }
}

function handleFieldBlur(event) {
    const input = event.target;
    if (input.value.trim() !== "") {
        checkField(input);
        updateErrorSummary();
    }
}

function saveContactInfo() {
    const nameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");

    localStorage.setItem(storageKeys.name, nameInput.value.trim());
    localStorage.setItem(storageKeys.email, emailInput.value.trim());
}

function loadContactInfo() {
    const savedName = localStorage.getItem(storageKeys.name);
    const savedEmail = localStorage.getItem(storageKeys.email);

    if (savedName) {
        document.getElementById("fullName").value = savedName;
    }
    if (savedEmail) {
        document.getElementById("email").value = savedEmail;
    }
}

function prefillItemDetails() {
    const details = document.getElementById("itemDetails");
    loadFavorites();

    if (favorites.length > 0 && details.value === "") {
        details.value = "I would like to pre-order: " + favorites.join(", ") + ".";
    }
}

function initForm() {
    const status = document.getElementById("form-status");
    if (status) {
        const form = document.querySelector("form");
        const sendButton = form.querySelector("button");

        sendButton.addEventListener("click", handleSendClick);
        form.addEventListener("submit", handleSubmit);

        formFields.forEach(function (fieldId) {
            const input = document.getElementById(fieldId);
            input.addEventListener("input", handleFieldInput);
            input.addEventListener("blur", handleFieldBlur);
        });

        loadContactInfo();
        prefillItemDetails();
    }
}

initForm();
