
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
const expensesKey = "smartBudgetExpenses";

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

function getCurrencyLabel() {
    const currency = getCurrency();
    return currency === "PKR" ? "Rs." : currency;
}

function formatCurrency(amount) {
    const value = Number(amount) || 0;
    const currency = getCurrency();

    if (currency === "PKR") {
        return `Rs. ${new Intl.NumberFormat("en-US", {
            maximumFractionDigits: 2
        }).format(value)}`;
    }

    return new Intl.NumberFormat("en", {
        style: "currency",
        currency,
        maximumFractionDigits: 2
    }).format(value);
}

function formatPercentage(value) {
    return `${new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 1
    }).format(value)}%`;
}

function updateCurrencyLabels() {
    const currencyLabel = getCurrencyLabel();

    if (budgetCurrencyCode) {
        budgetCurrencyCode.textContent = currencyLabel;
    }

    if (categoryCurrencyCode) {
        categoryCurrencyCode.textContent = currencyLabel;
    }
}

// ==========================================
// LOCAL STORAGE
// ==========================================

function getStoredCategories() {
    try {
        const stored = JSON.parse(localStorage.getItem(categoriesKey));
        return Array.isArray(stored)
            ? stored.filter(category =>
                category &&
                typeof category.name === "string" &&
                category.name.trim() &&
                Number.isFinite(Number(category.amount)) &&
                Number(category.amount) >= 0
            )
            : [];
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

function getMonthlyExpenses() {
    try {
        const stored = JSON.parse(localStorage.getItem(expensesKey));

        if (!Array.isArray(stored)) {
            return [];
        }

        const currentDate = new Date();
        const currentMonth = `${currentDate.getFullYear()}-${String(
            currentDate.getMonth() + 1
        ).padStart(2, "0")}`;

        return stored.filter(expense =>
            expense &&
            typeof expense.category === "string" &&
            String(expense.date || "").startsWith(currentMonth) &&
            Number.isFinite(Number(expense.amount)) &&
            Number(expense.amount) > 0
        );
    } catch (error) {
        console.error("Unable to load expenses:", error);
        return [];
    }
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
    const monthlyExpenses = getMonthlyExpenses();
    const spendingByCategory = new Map();

    monthlyExpenses.forEach(expense => {
        const categoryName = expense.category.trim().toLocaleLowerCase();
        spendingByCategory.set(
            categoryName,
            (spendingByCategory.get(categoryName) || 0) +
                Number(expense.amount)
        );
    });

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
        details.classList.add("budget-category-details");

        const heading = document.createElement("h4");
        heading.textContent = category.name;

        const description = document.createElement("p");
        description.textContent = "Monthly category spending";

        const spent =
            spendingByCategory.get(category.name.trim().toLocaleLowerCase()) || 0;
        const hasBudget = Number(category.amount) > 0;
        const percentage = hasBudget
            ? (spent / Number(category.amount)) * 100
            : null;
        const isOverBudget = percentage !== null && percentage > 100;

        const progress = document.createElement("div");
        progress.classList.add("category-progress");

        const progressSummary = document.createElement("div");
        progressSummary.classList.add("category-progress-summary");

        const spentAmount = document.createElement("span");
        spentAmount.textContent = hasBudget
            ? `Spent ${formatCurrency(spent)} of ${formatCurrency(category.amount)}`
            : `Spent ${formatCurrency(spent)} - No budget set`;

        const percentageLabel = document.createElement("strong");
        percentageLabel.textContent = hasBudget
            ? `${formatPercentage(percentage)} used`
            : "No budget";
        percentageLabel.classList.toggle("is-over-budget", isOverBudget);

        progressSummary.append(spentAmount, percentageLabel);

        if (hasBudget) {
            const progressTrack = document.createElement("div");
            progressTrack.classList.add("category-progress-track");
            progressTrack.setAttribute("role", "img");
            progressTrack.setAttribute(
                "aria-label",
                `${formatPercentage(percentage)} of ${category.name} budget used`
            );

            const progressFill = document.createElement("div");
            progressFill.classList.add("category-progress-fill");
            progressFill.style.width = `${Math.min(percentage, 100)}%`;
            progressFill.classList.toggle("is-over-budget", isOverBudget);
            progressTrack.appendChild(progressFill);
            progress.append(progressSummary, progressTrack);

            if (isOverBudget) {
                const overrun = document.createElement("div");
                overrun.classList.add("category-progress-overrun");
                const overrunPercentage = Number((percentage - 100).toFixed(1));

                const overrunLabel = document.createElement("span");
                overrunLabel.textContent =
                    `${formatPercentage(overrunPercentage)} over budget`;

                const overrunTrack = document.createElement("div");
                overrunTrack.classList.add("category-progress-overrun-track");
                overrunTrack.setAttribute("aria-hidden", "true");

                const overrunFill = document.createElement("div");
                overrunFill.classList.add("category-progress-overrun-fill");
                overrunFill.style.width =
                    `${Math.min(overrunPercentage, 100)}%`;

                overrunTrack.appendChild(overrunFill);
                overrun.append(overrunLabel, overrunTrack);
                progress.appendChild(overrun);
            }
        } else {
            progress.appendChild(progressSummary);
        }

        details.append(heading, description, progress);

        const actions = document.createElement("div");
        actions.classList.add("category-actions");

        const amount = document.createElement("strong");
        amount.textContent = formatCurrency(category.amount);

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.classList.add("edit-category-btn");
        editButton.innerHTML = `
            <svg class="action-button-icon" viewBox="0 0 16 16"
                aria-hidden="true" focusable="false">
                <path d="m10.8 3.2 2 2M3 13l.7-3 7.7-7.7a1.4 1.4 0 0 1 2 2l-7.7 7.7L3 13Z"></path>
            </svg>
            <span>Edit</span>
        `;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("delete-category-btn");
        deleteButton.innerHTML = `
            <svg class="action-button-icon" viewBox="0 0 16 16"
                aria-hidden="true" focusable="false">
                <path d="M3.5 4.5h9M6 4.5V3h4v1.5m2 0-.5 8.5h-7L4 4.5m2.5 2.5v4m3-4v4"></path>
            </svg>
            <span>Delete</span>
        `;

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
                        label: `Planned Amount (${getCurrencyLabel()})`,
                        value: category.amount,
                        type: "number",
                        min: 0.01,
                        step: 0.01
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

            const duplicateCategory = categories.some(function (item) {
                return item !== category &&
                    item.name.trim().toLocaleLowerCase() === newName.toLocaleLowerCase();
            });

            if (duplicateCategory) {
                alert("Another budget category already uses this name.");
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
        return category.name.trim().toLocaleLowerCase() ===
            categoryName.toLocaleLowerCase();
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
    if (event.key === categoriesKey || event.key === null) {
        categories = getStoredCategories();
        displayCategories();
        updateBudgetSummary();
    }

    if (event.key === budgetKey || event.key === null) {
        monthlyBudget = event.key === null || event.newValue === null
            ? defaultMonthlyBudget
            : getStoredBudget();
        updateBudgetSummary();
    }

    if (event.key === currencyKey || event.key === null) {
        updateCurrencyLabels();
        displayCategories();
        updateBudgetSummary();
    }

    if (event.key === expensesKey || event.key === null) {
        displayCategories();
    }

});

// ==========================================
// INITIAL PAGE LOAD
// ==========================================

updateCurrencyLabels();
displayCategories();
updateBudgetSummary();
