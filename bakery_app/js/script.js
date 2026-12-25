// North Star Bakery: pre-order list
// CLEAN syntax, relearning the basics of vanilla JavaScript!

// Data

// Menu items that can be pre-ordered (low and high ends of each price range)
const menu = [
  { id: "sourdough", name: "Country Sourdough", low: 7, high: 9 },
  { id: "rye", name: "Seeded Rye", low: 8, high: 10 },
  { id: "brioche", name: "Brioche Loaf", low: 8, high: 11 },
  { id: "signature", name: "North Star Signature Loaf", low: 10, high: 12 },
  { id: "croissant", name: "Butter Croissant", low: 3.5, high: 4.5 },
  { id: "danish", name: "Seasonal Fruit Danish", low: 4, high: 5 },
  { id: "morning-bun", name: "Cardamom Morning Bun", low: 4, high: 5 },
  { id: "cupcakes", name: "Cupcakes by the Dozen", low: 30, high: 40 },
  { id: "loaf-cake", name: "Loaf Cake", low: 12, high: 16 }
];

// localStorage key names, prefixed so other projects on the same site can't collide
const storageKeys = {
  preorder: "northstar-preorder",
  requestType: "northstar-request-type"
};

// Form fields that can show an error message
const formFieldIds = ["name", "email", "phone", "request-type", "pickup-date", "item-details"];

const errorMessages = {
  name: "Please enter your name.",
  emailMissing: "Please enter your email address.",
  emailFormat: "Please enter a valid email, like name@example.com.",
  phone: "Please use the format 555-555-0142, or leave it blank.",
  requestType: "Please choose what we can help with.",
  pickupDate: "Pre-orders need a pickup date.",
  itemDetails: "Please tell us a bit more (at least 10 characters)."
};

// The visitor's pre-order: an array of { id, qty } objects
let preorder = [];

// Storage

function loadPreorder() {
  const saved = localStorage.getItem(storageKeys.preorder);
  if (saved === null) {
    return [];
  }
  // localStorage only holds text, so JSON.parse turns it back into an array.
  // Items no longer on the menu are dropped.
  return JSON.parse(saved).filter((entry) => findMenuItem(entry.id));
}

function savePreorder() {
  localStorage.setItem(storageKeys.preorder, JSON.stringify(preorder));
}

function saveRequestType(event) {
  localStorage.setItem(storageKeys.requestType, event.target.value);
  clearError("request-type");
}

// Pre-order list

function findMenuItem(id) {
  return menu.find((item) => item.id === id);
}

function findPreorderEntry(id) {
  return preorder.find((entry) => entry.id === id);
}

function addToPreorder(id) {
  const entry = findPreorderEntry(id);
  if (entry) {
    entry.qty += 1;
  } else {
    preorder.push({ id: id, qty: 1 });
  }
  savePreorder();
  renderPreorder();
}

function removeFromPreorder(id) {
  preorder = preorder.filter((entry) => entry.id !== id);
  savePreorder();
  renderPreorder();
}

function clearPreorder() {
  preorder = [];
  savePreorder();
  renderPreorder();
}

function calculateTotal() {
  const total = { low: 0, high: 0 };
  preorder.forEach((entry) => {
    const item = findMenuItem(entry.id);
    total.low += item.low * entry.qty;
    total.high += item.high * entry.qty;
  });
  return total;
}

function formatPrice(amount) {
  return "$" + amount.toFixed(2);
}

// Products page

function renderPreorder() {
  const list = document.getElementById("preorder-list");
  const totalText = document.getElementById("preorder-total");
  const hasItems = preorder.length > 0;

  list.innerHTML = "";
  preorder.forEach((entry) => {
    list.appendChild(createListItem(entry));
  });

  if (hasItems) {
    const total = calculateTotal();
    totalText.textContent = `Estimated total: ${formatPrice(total.low)} to ${formatPrice(total.high)}`;
  } else {
    totalText.textContent = "Your list is empty. Add items from the menu below.";
  }

  document.getElementById("send-preorder").hidden = !hasItems;
  document.getElementById("clear-preorder").hidden = !hasItems;
  updateAddButtons();
}

function createListItem(entry) {
  const item = findMenuItem(entry.id);
  const li = document.createElement("li");
  li.textContent = `${entry.qty} x ${item.name} `;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "btn-small";
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", `Remove ${item.name}`);
  removeButton.addEventListener("click", () => removeFromPreorder(entry.id));

  li.appendChild(removeButton);
  return li;
}

function updateAddButtons() {
  document.querySelectorAll(".add-btn").forEach((button) => {
    const entry = findPreorderEntry(button.dataset.id);
    if (entry) {
      button.textContent = `Add another (${entry.qty} in list)`;
    } else {
      button.textContent = "Add to pre-order";
    }
  });
}

function setupProductsPage() {
  document.querySelectorAll(".add-btn").forEach((button) => {
    button.addEventListener("click", () => addToPreorder(button.dataset.id));
  });
  document.getElementById("clear-preorder").addEventListener("click", clearPreorder);
  renderPreorder();
}

// Contact page

function prefillItemDetails() {
  const details = document.getElementById("item-details");
  if (preorder.length > 0 && details.value === "") {
    const lines = preorder.map((entry) => `${entry.qty} x ${findMenuItem(entry.id).name}`);
    details.value = lines.join("\n");
  }
}

function restoreRequestType() {
  let type = localStorage.getItem(storageKeys.requestType);
  if (preorder.length > 0) {
    type = "preorder";
  }
  const radio = document.getElementById(`type-${type}`);
  if (radio) {
    radio.checked = true;
  }
}

function setupContactPage() {
  const form = document.getElementById("preorder-form");
  form.addEventListener("submit", handleSubmit);
  form.addEventListener("input", (event) => clearError(event.target.id));
  form.elements["request_type"].forEach((radio) => {
    radio.addEventListener("change", saveRequestType);
  });
  restoreRequestType();
  prefillItemDetails();
}

// Validation

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value) {
  return /^[0-9]{3}-[0-9]{3}-[0-9]{4}$/.test(value);
}

function showError(id, message) {
  document.getElementById(`${id}-error`).textContent = message;
  document.getElementById(id).classList.add("invalid");
}

function clearError(id) {
  const errorText = document.getElementById(`${id}-error`);
  if (errorText) {
    errorText.textContent = "";
    document.getElementById(id).classList.remove("invalid");
  }
}

function clearAllErrors() {
  formFieldIds.forEach((id) => clearError(id));
}

function validateForm(form) {
  const values = {
    name: form.elements["name"].value.trim(),
    email: form.elements["email"].value.trim(),
    phone: form.elements["phone"].value.trim(),
    requestType: form.elements["request_type"].value,
    pickupDate: form.elements["pickup_date"].value,
    itemDetails: form.elements["item_details"].value.trim()
  };
  const invalidFields = [];

  clearAllErrors();

  if (values.name === "") {
    showError("name", errorMessages.name);
    invalidFields.push("name");
  }

  if (values.email === "") {
    showError("email", errorMessages.emailMissing);
    invalidFields.push("email");
  } else if (!isValidEmail(values.email)) {
    showError("email", errorMessages.emailFormat);
    invalidFields.push("email");
  }

  if (values.phone !== "" && !isValidPhone(values.phone)) {
    showError("phone", errorMessages.phone);
    invalidFields.push("phone");
  }

  if (values.requestType === "") {
    showError("request-type", errorMessages.requestType);
    invalidFields.push("type-preorder"); // focus moves to the first radio button
  }

  if (values.requestType === "preorder" && values.pickupDate === "") {
    showError("pickup-date", errorMessages.pickupDate);
    invalidFields.push("pickup-date");
  }

  if (values.itemDetails.length < 10) {
    showError("item-details", errorMessages.itemDetails);
    invalidFields.push("item-details");
  }

  if (invalidFields.length > 0) {
    document.getElementById(invalidFields[0]).focus();
    return false;
  }
  return true;
}

function handleSubmit(event) {
  event.preventDefault();
  const form = event.target;
  document.getElementById("form-message").textContent = "";
  if (validateForm(form)) {
    showConfirmation(form);
  }
}

function showConfirmation(form) {
  // There's no server yet, so nothing is sent. This shows what a real visitor would see.
  document.getElementById("form-message").textContent =
    "Thank you! We'll confirm your request by email within one business day.";
  form.reset();
  preorder = [];
  savePreorder();
}

// Start

function init() {
  preorder = loadPreorder();
  if (document.getElementById("preorder-list")) {
    setupProductsPage();
  }
  if (document.getElementById("preorder-form")) {
    setupContactPage();
  }
}

init();
