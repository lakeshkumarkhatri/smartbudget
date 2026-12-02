
import {
    showEditModal,
    showDeleteModal
} from "../components/action-modals.js";

// ==========================================
// SMARTBUDGET - BUDGET PLANNER
// ==========================================

const budgetKey = "smartBudgetMonthlyBudget";
const categoriesKey = "budgetCategories";
const currencyKey = "smartBudgetCurrency";

const defaultMonthlyBudget = 100000;

const monthlyBudgetForm = document.getElementById("monthlyBudgetForm");
const monthlyBudgetInput = document.getElementById("monthlyBudgetInput");

const budgetForm = document.getElementById("budgetForm");
const categoryNameInput = document.getElementById("categoryName");
const categoryAmountInput = document.getElementById("categoryAmount");

const monthlyBudgetElement = document.getElementById("monthlyBudget");
const totalAllocatedElement = document.getElementById("totalAllocated");
const remainingBudgetElement = document.getElementById("remainingBudget");

const categoryList = document.getElementById("categoryList");

const budgetCurrencyCode = document.getElementById("budgetCurrencyCode");
const categoryCurrencyCode = document.getElementById("categoryCurrencyCode");

// ==========================================
// CURRENCY
// ==========================================

function getCurrency() {
    const supportedCurrencies = ["PKR", "USD", "EUR", "GBP"];
    const savedCurrency = localStorage.getItem(currencyKey);

    return supportedCurrencies.includes(savedCurrency)
        ? savedCurrency
        : "PKR";
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en", {
        style: "currency",
        currency: getCurrency(),
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}

function updateCurrencyLabels() {
    const currency = getCurrency();

    if (budgetCurrencyCode) {
        budgetCurrencyCode.textContent = currency;
    }

    if (categoryCurrencyCode) {
        categoryCurrencyCode.textContent = currency;
    }

    // Update the edit modal currency label on future edits.
}

// ==========================================
// LOCAL STORAGE
// ==========================================

function getStoredCategories() {
    try {
        const stored = JSON.parse(localStorage.getItem(categoriesKey));
        return Array.isArray(stored) ? stored : [];
    } catch (error) {
        console.error("Unable to load budget categories:", error);
        return [];
    }
}

function getStoredBudget() {
    const stored = localStorage.getItem(budgetKey);

    if (stored === null) {
        localStorage.setItem(budgetKey, defaultMonthlyBudget);
        return defaultMonthlyBudget;
    }

    const amount = Number(stored);

    return Number.isFinite(amount) && amount > 0
        ? amount
        : defaultMonthlyBudget;
}

let categories = getStoredCategories();
let monthlyBudget = getStoredBudget();
let totalAllocated = 0;

function saveCategories() {
    localStorage.setItem(
        categoriesKey,
        JSON.stringify(categories)
    );
}

function saveMonthlyBudget() {
    localStorage.setItem(budgetKey, String(monthlyBudget));
}

// ==========================================
// DISPLAY CATEGORIES
// ==========================================

function displayCategories() {

    categoryList.innerHTML = "";

    if (categories.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No budget categories added yet.";
        categoryList.appendChild(emptyMessage);
        return;
    }

    categories.forEach(function (category) {

        const categoryItem = document.createElement("div");
        categoryItem.classList.add("category-item");

        const details = document.createElement("div");

        const heading = document.createElement("h4");
        heading.textContent = category.name;

        const description = document.createElement("p");
        description.textContent = "Monthly allocation";

        details.append(heading, description);

        const actions = document.createElement("div");
        actions.classList.add("category-actions");

        const amount = document.createElement("strong");
        amount.textContent = formatCurrency(category.amount);

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.classList.add("edit-category-btn");
        editButton.textContent = "✎ Edit";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("delete-category-btn");
        deleteButton.textContent = "♲ Delete";

        actions.append(amount, editButton, deleteButton);
        categoryItem.append(details, actions);
        categoryList.appendChild(categoryItem);

        // EDIT CATEGORY
        editButton.addEventListener("click", async function () {

            const result = await showEditModal({
                title: "Edit Budget Category",
                fields: [
                    {
                        name: "name",
                        label: "Category Name",
                        value: category.name,
                        type: "text"
                    },
                    {
                        name: "amount",
                        label: `Planned Amount (${getCurrency()})`,
                        value: category.amount,
                        type: "number"
                    }
                ]
            });

            if (!result) return;

            const newName = result.name.trim();
            const newAmount = Number(result.amount);

            if (
                newName === "" ||
                !Number.isFinite(newAmount) ||
                newAmount <= 0
            ) {
                alert("Please enter a valid category name and amount.");
                return;
            }

            const updatedTotal =
                totalAllocated - Number(category.amount) + newAmount;

            if (updatedTotal > monthlyBudget) {
                alert("Not enough remaining budget.");
                return;
            }

            category.name = newName;
            category.amount = newAmount;

            saveCategories();
            displayCategories();
            updateBudgetSummary();

        });

        // DELETE CATEGORY
        deleteButton.addEventListener("click", async function () {

            const confirmed = await showDeleteModal(
                `Are you sure you want to delete "${category.name}"?`
            );

            if (!confirmed) return;

            categories.splice(categories.indexOf(category), 1);

            saveCategories();
            displayCategories();
            updateBudgetSummary();

        });

    });

}

// ==========================================
// UPDATE BUDGET SUMMARY
// ==========================================

function updateBudgetSummary() {

    totalAllocated = categories.reduce(
        (total, category) => total + Number(category.amount || 0),
        0
    );

    const remainingBudget = monthlyBudget - totalAllocated;

    monthlyBudgetElement.textContent = formatCurrency(monthlyBudget);
    totalAllocatedElement.textContent = formatCurrency(totalAllocated);
    remainingBudgetElement.textContent = formatCurrency(remainingBudget);

    monthlyBudgetInput.value = monthlyBudget;

}

// ==========================================
// UPDATE MONTHLY BUDGET
// ==========================================

monthlyBudgetForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const newBudget = Number(monthlyBudgetInput.value);

    if (
        !Number.isFinite(newBudget) ||
        newBudget <= 0
    ) {
        alert("Please enter a valid monthly budget.");
        return;
    }

    if (newBudget < totalAllocated) {
        alert(
            "Your monthly budget cannot be less than the total allocated amount."
        );
        return;
    }

    monthlyBudget = newBudget;

    saveMonthlyBudget();
    updateBudgetSummary();

    alert("Monthly budget updated successfully.");

});

// ==========================================
// ADD CATEGORY
// ==========================================

budgetForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const categoryName = categoryNameInput.value.trim();
    const categoryAmount = Number(categoryAmountInput.value);

    if (
        categoryName === "" ||
        !Number.isFinite(categoryAmount) ||
        categoryAmount <= 0
    ) {
        alert("Please enter a valid category name and amount.");
        return;
    }

    const duplicateCategory = categories.some(function (category) {
        return category.name.toLowerCase() === categoryName.toLowerCase();
    });

    if (duplicateCategory) {
        alert("This budget category already exists.");
        return;
    }

    if (categoryAmount > monthlyBudget - totalAllocated) {
        alert("Not enough remaining budget for this category.");
        return;
    }

    categories.push({
        name: categoryName,
        amount: categoryAmount
    });

    saveCategories();
    displayCategories();
    updateBudgetSummary();

    budgetForm.reset();

});

// ==========================================
// CURRENCY CHANGE LISTENER
// ==========================================

window.addEventListener("storage", function (event) {

    if (event.key === currencyKey || event.key === null) {
        updateCurrencyLabels();
        displayCategories();
        updateBudgetSummary();
    }

});

// ==========================================
// INITIAL PAGE LOAD
// ==========================================

updateCurrencyLabels();
displayCategories();
updateBudgetSummary();

console.log("SmartBudget Budget Planner connected!");
