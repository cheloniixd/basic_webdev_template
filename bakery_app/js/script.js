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

// The visitor's pre-order: an array of { id, qty } objects
let preorder = [];

// Pre-order list

function findMenuItem(id) {
  return menu.find((item) => item.id === id);
}

function findPreorderEntry(id) {
  return preorder.find((entry) => entry.id === id);
}

function addToPreorder(id) {
  // debugger
  if (!findMenuItem(id)) {
    console.warn("No menu item with id:", id);
    return;
  }

  const entry = findPreorderEntry(id);
  if (entry) {
    entry.qty += 1;
  } else {
    preorder.push({ id: id, qty: 1 });
  }

  // debugger
  console.log("Added:", id);
  console.table(preorder);

  renderPreorder();
}

function removeFromPreorder(id) {
  // debugger
  console.log("Removed:", id);

  preorder = preorder.filter((entry) => entry.id !== id);
  renderPreorder();
}

function clearPreorder() {
  preorder = [];
  renderPreorder();
}

function calculateTotal() {
  const total = { low: 0, high: 0 };
  preorder.forEach((entry) => {
    const item = findMenuItem(entry.id);
    total.low += item.low * entry.qty;
    total.high += item.high * entry.qty;
  });

  // debugger
  console.log("Total:", total);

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
  const addButtons = document.querySelectorAll(".add-btn");
  // debugger
  console.log("Add buttons found:", addButtons.length);

  addButtons.forEach((button) => {
    button.addEventListener("click", () => addToPreorder(button.dataset.id));
  });
  document.getElementById("clear-preorder").addEventListener("click", clearPreorder);
  renderPreorder();
}

// Start

function init() {
  // debugger
  console.log('script.js loaded!');

  if (document.getElementById("preorder-list")) {
    setupProductsPage();
  }
}

init();
