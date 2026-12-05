
import {
    showEditModal,
    showDeleteModal
} from "../components/action-modals.js";

// ==========================================
// SMARTBUDGET - EXPENSE MANAGER
// ==========================================

const currencyKey = "smartBudgetCurrency";
const expensesKey = "smartBudgetExpenses";
const categoriesKey = "budgetCategories";
const otherCategoryValue = "__new_category__";

const expenseForm = document.getElementById("expenseForm");
const expenseTitleInput = document.getElementById("expenseTitle");
const expenseAmountInput = document.getElementById("expenseAmount");
const expenseCategoryInput = document.getElementById("expenseCategory");
const newExpenseCategoryGroup = document.getElementById("newExpenseCategoryGroup");
const newExpenseCategoryInput = document.getElementById("newExpenseCategory");
const expenseDateInput = document.getElementById("expenseDate");

const expenseSearch = document.getElementById("expenseSearch");
const categoryFilter = document.getElementById("categoryFilter");
const expenseTableBody = document.getElementById("expenseTableBody");

const totalExpensesElement = document.getElementById("totalExpenses");
const monthlyExpensesElement = document.getElementById("monthlyExpenses");
const transactionCountElement = document.getElementById("transactionCount");

const expenseCurrencyLabel = document.getElementById("expenseCurrencyLabel");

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
    const value = Number(amount) || 0;
    const currency = getCurrency();

    if (currency === "PKR") {
        return `Rs. ${new Intl.NumberFormat("en-US", {
            maximumFractionDigits: 2
        }).format(value)}`;
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 2
    }).format(value);
}

function updateCurrencyLabels() {
    if (expenseCurrencyLabel) {
        expenseCurrencyLabel.textContent =
            getCurrency() === "PKR" ? "Rs." : getCurrency();
    }
}

// ==========================================
// LOCAL STORAGE
// ==========================================

let expenses = [];

try {
    const storedExpenses = JSON.parse(
        localStorage.getItem(expensesKey)
    );

    expenses = Array.isArray(storedExpenses) ? storedExpenses : [];
} catch (error) {
    console.error("Unable to load expenses:", error);
}

function getUniqueCategoryNames(names) {
    const uniqueNames = new Map();

    names.forEach(function(name) {
        if (typeof name !== "string") return;

        const trimmedName = name.trim();
        const normalizedName = trimmedName.toLocaleLowerCase();

        if (trimmedName && !uniqueNames.has(normalizedName)) {
            uniqueNames.set(normalizedName, trimmedName);
        }
    });

    return Array.from(uniqueNames.values());
}

function loadBudgetCategories() {
    try {
        const storedCategories = localStorage.getItem(categoriesKey);

        if (storedCategories === null) return [];

        const parsedCategories = JSON.parse(storedCategories);

        if (!Array.isArray(parsedCategories)) {
            console.error("Unable to load budget categories: expected an array.");
            return [];
        }

        const names = parsedCategories
            .filter(category => category && typeof category.name === "string")
            .map(category => category.name);

        return getUniqueCategoryNames(names);
    } catch (error) {
        console.error("Unable to load budget categories:", error);
        return [];
    }
}

let budgetCategories = loadBudgetCategories();

function populateCategorySelect(select, placeholder, names, includeOther = false) {
    const selectedValue = select.value;
    const placeholderOption = document.createElement("option");

    placeholderOption.value = "";
    placeholderOption.textContent = placeholder;
    select.replaceChildren(placeholderOption);

    getUniqueCategoryNames(names).forEach(function(name) {
        const option = document.createElement("option");

        option.value = name;
        option.textContent = name;
        select.appendChild(option);
    });

    if (includeOther) {
        const otherOption = document.createElement("option");

        otherOption.value = otherCategoryValue;
        otherOption.textContent = "Other (add new category)";
        select.appendChild(otherOption);
    }

    if (Array.from(select.options).some(option => option.value === selectedValue)) {
        select.value = selectedValue;
    }
}

function populateCategoryDropdowns() {
    populateCategorySelect(
        expenseCategoryInput,
        "Select Category",
        budgetCategories,
        true
    );
    populateCategorySelect(
        categoryFilter,
        "All Categories",
        budgetCategories.concat(
            expenses
                .filter(expense => expense && typeof expense.category === "string")
                .map(expense => expense.category)
        )
    );
}

function toggleNewCategoryInput() {
    const isOtherCategory = expenseCategoryInput.value === otherCategoryValue;

    newExpenseCategoryGroup.hidden = !isOtherCategory;
    newExpenseCategoryInput.required = isOtherCategory;

    if (!isOtherCategory) {
        newExpenseCategoryInput.value = "";
    }
}

function ensureBudgetCategory(categoryName) {
    try {
        const storedCategories = localStorage.getItem(categoriesKey);
        const categoryRecords = storedCategories === null
            ? []
            : JSON.parse(storedCategories);

        if (!Array.isArray(categoryRecords)) {
            throw new TypeError("Expected budget categories to be an array.");
        }

        const normalizedName = categoryName.toLocaleLowerCase();
        const existingCategory = categoryRecords.find(function(category) {
            return category &&
                typeof category.name === "string" &&
                category.name.trim().toLocaleLowerCase() === normalizedName;
        });

        if (existingCategory) {
            budgetCategories = loadBudgetCategories();
            populateCategoryDropdowns();
            return existingCategory.name.trim();
        }

        categoryRecords.push({
            name: categoryName,
            amount: 0
        });

        localStorage.setItem(
            categoriesKey,
            JSON.stringify(categoryRecords)
        );

        budgetCategories = loadBudgetCategories();
        populateCategoryDropdowns();
        return categoryName;
    } catch (error) {
        console.error("Unable to save new budget category:", error);
        return null;
    }
}

function saveExpenses() {
    localStorage.setItem(expensesKey, JSON.stringify(expenses));
}

function getValidExpenses() {
    return expenses.filter(expense =>
        expense &&
        typeof expense === "object" &&
        !Array.isArray(expense) &&
        Number.isFinite(Number(expense.amount)) &&
        Number(expense.amount) > 0
    );
}

function isValidDateString(dateString) {
    if (typeof dateString !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(`${dateString}T00:00:00`);

    return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
}

// ==========================================
// DISPLAY EXPENSES
// ==========================================

function displayExpenses() {
    expenseTableBody.innerHTML = "";

    const searchText = expenseSearch.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredExpenses = getValidExpenses()
        .map((expense, index) => ({ expense, index }))
        .filter(function(entry) {
            const matchesSearch =
                String(entry.expense.title || "").toLowerCase().includes(searchText);

            const matchesCategory =
                selectedCategory === "" ||
                entry.expense.category === selectedCategory;

            return matchesSearch && matchesCategory;
        })
        .sort(function(first, second) {
            const dateOrder = String(second.expense.date || "")
                .localeCompare(String(first.expense.date || ""));

            return dateOrder || second.index - first.index;
        })
        .map(entry => entry.expense);

    if (filteredExpenses.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No expenses found.";

        row.appendChild(cell);
        expenseTableBody.appendChild(row);
        return;
    }

    filteredExpenses.forEach(function(expense) {
        const row = document.createElement("tr");

        const titleCell = document.createElement("td");
        titleCell.textContent = expense.title || "Expense";

        const categoryCell = document.createElement("td");
        categoryCell.textContent = expense.category || "Uncategorized";

        const dateCell = document.createElement("td");
        dateCell.textContent = formatDate(expense.date);

        const amountCell = document.createElement("td");
        amountCell.textContent = formatCurrency(expense.amount);

        const actionsCell = document.createElement("td");
        actionsCell.classList.add("expense-actions");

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

        actionsCell.append(editButton, deleteButton);

        row.append(
            titleCell,
            categoryCell,
            dateCell,
            amountCell,
            actionsCell
        );

        expenseTableBody.appendChild(row);

        // EDIT EXPENSE
        editButton.addEventListener("click", async function() {
            const currencyLabel =
                getCurrency() === "PKR" ? "Rs." : getCurrency();
            const expenseCategoryOptions = getUniqueCategoryNames(
                budgetCategories.concat(expense.category)
            );

            const result = await showEditModal({
                title: "Edit Expense",
                fields: [
                    {
                        name: "title",
                        label: "Expense Title",
                        value: expense.title,
                        type: "text"
                    },
                    {
                        name: "amount",
                        label: `Amount (${currencyLabel})`,
                        value: expense.amount,
                        type: "number",
                        min: 0.01,
                        step: 0.01
                    },
                    {
                        name: "category",
                        label: "Category",
                        value: expense.category,
                        type: "select",
                        options: expenseCategoryOptions
                    },
                    {
                        name: "date",
                        label: "Date",
                        value: expense.date,
                        type: "date"
                    }
                ]
            });

            if (!result) return;

            const newTitle = result.title.trim();
            const newAmount = Number(result.amount);
            const newDate = result.date;

            if (
                newTitle === "" ||
                !Number.isFinite(newAmount) ||
                newAmount <= 0 ||
                !newDate
            ) {
                alert("Please enter valid expense details.");
                return;
            }

            expense.title = newTitle;
            expense.amount = newAmount;
            expense.category = result.category;
            expense.date = newDate;

            saveExpenses();
            displayExpenses();
            updateExpenseSummary();
        });

        // DELETE EXPENSE
        deleteButton.addEventListener("click", async function() {
            const confirmed = await showDeleteModal(
                `Are you sure you want to delete "${expense.title}"?`
            );

            if (!confirmed) return;

            expenses.splice(expenses.indexOf(expense), 1);

            saveExpenses();
            displayExpenses();
            updateExpenseSummary();
        });
    });
}

// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(dateString) {
    if (!isValidDateString(dateString)) {
        return "Date unavailable";
    }

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// ==========================================
// UPDATE EXPENSE SUMMARY
// ==========================================

function updateExpenseSummary() {
    const validExpenses = getValidExpenses();
    const totalExpenses = validExpenses.reduce(
        (total, expense) => total + Number(expense.amount),
        0
    );

    const currentDate = new Date();

    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const monthlyExpenses = validExpenses
        .filter(function(expense) {
            if (!isValidDateString(expense.date)) return false;

            const expenseDate = new Date(
                expense.date + "T00:00:00"
            );

            return (
                expenseDate.getMonth() === currentMonth &&
                expenseDate.getFullYear() === currentYear
            );
        })
        .reduce(
            (total, expense) => total + Number(expense.amount || 0),
            0
        );

    totalExpensesElement.textContent = formatCurrency(totalExpenses);
    monthlyExpensesElement.textContent = formatCurrency(monthlyExpenses);
    transactionCountElement.textContent = validExpenses.length;
}

// ==========================================
// ADD EXPENSE
// ==========================================

expenseForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = expenseTitleInput.value.trim();
    const amount = Number(expenseAmountInput.value);
    let category = expenseCategoryInput.value;
    const date = expenseDateInput.value;

    if (
        title === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        category === "" ||
        !isValidDateString(date)
    ) {
        alert("Please fill in all fields with valid information.");
        return;
    }

    if (category === otherCategoryValue) {
        const newCategoryName = newExpenseCategoryInput.value.trim();

        if (newCategoryName === "") {
            alert("Please enter a name for the new category.");
            return;
        }

        category = ensureBudgetCategory(newCategoryName);

        if (category === null) {
            alert("Unable to save the new category. Please check your budget categories and try again.");
            return;
        }
    }

    const newExpense = {
        id: Date.now().toString(),
        title,
        amount,
        category,
        date
    };

    expenses.push(newExpense);

    saveExpenses();
    displayExpenses();
    updateExpenseSummary();

    expenseForm.reset();
    toggleNewCategoryInput();
});

// ==========================================
// SEARCH AND FILTER
// ==========================================

expenseSearch.addEventListener("input", displayExpenses);
categoryFilter.addEventListener("change", displayExpenses);
expenseCategoryInput.addEventListener("change", toggleNewCategoryInput);

// ==========================================
// CURRENCY CHANGE LISTENER
// ==========================================

window.addEventListener("storage", function(event) {
    if (event.key === categoriesKey || event.key === null) {
        budgetCategories = loadBudgetCategories();
        populateCategoryDropdowns();
        displayExpenses();
    }

    if (event.key === currencyKey || event.key === null) {
        updateCurrencyLabels();
        displayExpenses();
        updateExpenseSummary();
    }

    if (event.key === expensesKey || event.key === null) {
        try {
            const storedExpenses = JSON.parse(
                localStorage.getItem(expensesKey)
            );

            expenses = Array.isArray(storedExpenses) ? storedExpenses : [];
        } catch (error) {
            console.error("Unable to load expenses:", error);
            expenses = [];
        }

        displayExpenses();
        updateExpenseSummary();
    }
});

// ==========================================
// INITIAL PAGE LOAD
// ==========================================

updateCurrencyLabels();
populateCategoryDropdowns();
toggleNewCategoryInput();
displayExpenses();
updateExpenseSummary();

console.log("SmartBudget Expense Manager connected!");
