
const monthlyBudgetKey = "smartBudgetMonthlyBudget";
const budgetCategoriesKey = "budgetCategories";
const expensesKey = "smartBudgetExpenses";
const currencyKey = "smartBudgetCurrency";

const defaultMonthlyBudget = 100000;

const simulatorForm = document.getElementById("simulatorForm");
const purchaseName = document.getElementById("purchaseName");
const purchaseCategory = document.getElementById("purchaseCategory");
const purchaseAmount = document.getElementById("purchaseAmount");

const simulatorBudget = document.getElementById("simulatorBudget");
const simulatorExpenses = document.getElementById("simulatorExpenses");
const simulatorBalance = document.getElementById("simulatorBalance");

const balanceBefore = document.getElementById("balanceBefore");
const simulatedAmount = document.getElementById("simulatedAmount");
const balanceAfter = document.getElementById("balanceAfter");
const simulationMessage = document.getElementById("simulationMessage");

const applyButton = document.getElementById("applySimulation");
const resetButton = document.getElementById("resetSimulation");

const purchaseCurrencyLabel = document.getElementById("purchaseCurrencyLabel");

let currentSimulation = null;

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

function updateCurrencyLabel() {
    if (purchaseCurrencyLabel) {
        purchaseCurrencyLabel.textContent =
            getCurrency() === "PKR" ? "Rs." : getCurrency();
    }
}

// ==========================================
// LOCAL STORAGE
// ==========================================

function getStoredData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error(`Unable to read ${key}:`, error);
        return [];
    }
}

// ==========================================
// GET MONTHLY BUDGET
// ==========================================

function getBudget() {
    const storedBudget = Number(
        localStorage.getItem(monthlyBudgetKey)
    );

    if (
        Number.isFinite(storedBudget) &&
        storedBudget > 0
    ) {
        return storedBudget;
    }

    return defaultMonthlyBudget;
}

// ==========================================
// GET EXPENSES
// ==========================================

function getExpenses() {
    return getStoredData(expensesKey).filter(expense =>
        expense &&
        typeof expense === "object" &&
        !Array.isArray(expense) &&
        Number.isFinite(Number(expense.amount)) &&
        Number(expense.amount) > 0
    );
}

function getTotalExpenses() {
    const currentDate = new Date();

    return getExpenses()
        .filter(expense => {
            if (
                typeof expense.date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(expense.date)
            ) {
                return false;
            }

            const date = new Date(`${expense.date}T00:00:00`);
            const [year, month, day] = expense.date.split("-").map(Number);

            return !Number.isNaN(date.getTime()) &&
                date.getFullYear() === year &&
                date.getMonth() === month - 1 &&
                date.getDate() === day &&
                date.getMonth() === currentDate.getMonth() &&
                date.getFullYear() === currentDate.getFullYear();
        })
        .reduce((total, expense) => total + Number(expense.amount), 0);
}

// ==========================================
// LOAD BUDGET CATEGORIES
// ==========================================

function loadCategories() {
    const categories = getStoredData(budgetCategoriesKey).filter(category =>
        category &&
        typeof category.name === "string" &&
        category.name.trim()
    );
    const uniqueCategories = new Map();

    categories.forEach(category => {
        const name = category.name.trim();
        const normalizedName = name.toLocaleLowerCase();

        if (!uniqueCategories.has(normalizedName)) {
            uniqueCategories.set(normalizedName, name);
        }
    });

    const previouslySelected = purchaseCategory.value;

    purchaseCategory.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select Category";

    purchaseCategory.appendChild(defaultOption);

    uniqueCategories.forEach(name => {
        const option = document.createElement("option");

        option.value = name;
        option.textContent = name;

        purchaseCategory.appendChild(option);
    });

    if (Array.from(uniqueCategories.values()).includes(previouslySelected)) {
        purchaseCategory.value = previouslySelected;
    }
}

// ==========================================
// UPDATE SUMMARY
// ==========================================

function updateSummary() {
    const budget = getBudget();
    const expenses = getTotalExpenses();
    const balance = budget - expenses;

    simulatorBudget.textContent = formatCurrency(budget);
    simulatorExpenses.textContent = formatCurrency(expenses);
    simulatorBalance.textContent = formatCurrency(balance);

    return {
        budget,
        expenses,
        balance
    };
}

// ==========================================
// RESET SIMULATION RESULTS
// ==========================================

function resetResults() {
    const { balance } = updateSummary();

    balanceBefore.textContent = formatCurrency(balance);
    simulatedAmount.textContent = formatCurrency(0);
    balanceAfter.textContent = formatCurrency(balance);

    simulationMessage.textContent =
        "This is a hypothetical result. Your actual expenses will not change unless you explicitly apply the simulation.";

    currentSimulation = null;

    applyButton.disabled = true;
}

// ==========================================
// SIMULATE PURCHASE
// ==========================================

simulatorForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = purchaseName.value.trim();
    const category = purchaseCategory.value;
    const amount = Number(purchaseAmount.value);

    if (
        !name ||
        !category ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        alert("Please enter a valid purchase name, category, and amount.");
        return;
    }

    const { balance } = updateSummary();
    const newBalance = balance - amount;

    currentSimulation = {
        title: name,
        category: category,
        amount: amount,
        date: new Date().toISOString().split("T")[0]
    };

    balanceBefore.textContent = formatCurrency(balance);
    simulatedAmount.textContent = formatCurrency(amount);
    balanceAfter.textContent = formatCurrency(newBalance);

    if (newBalance < 0) {
        simulationMessage.textContent =
            "Warning: This purchase exceeds your available balance by " +
            formatCurrency(Math.abs(newBalance)) + ".";
    } else {
        simulationMessage.textContent =
            "After this purchase, you would have " +
            formatCurrency(newBalance) + " remaining.";
    }

    applyButton.disabled = false;
});

// ==========================================
// APPLY SIMULATION
// ==========================================

applyButton.addEventListener("click", () => {
    if (!currentSimulation) {
        alert("Please simulate a purchase first.");
        return;
    }

    const expenses = getExpenses();

    expenses.push({
        id: Date.now(),
        ...currentSimulation
    });

    localStorage.setItem(
        expensesKey,
        JSON.stringify(expenses)
    );

    alert("Purchase successfully added to your expenses.");

    simulatorForm.reset();
    resetResults();
});

// ==========================================
// RESET SIMULATION
// ==========================================

resetButton.addEventListener("click", () => {
    simulatorForm.reset();
    resetResults();
});

// ==========================================
// CROSS-TAB UPDATES
// ==========================================

window.addEventListener("storage", event => {
    if (
        event.key === null ||
        [
            monthlyBudgetKey,
            budgetCategoriesKey,
            expensesKey,
            currencyKey
        ].includes(event.key)
    ) {
        updateCurrencyLabel();
        loadCategories();
        resetResults();
    }
});

// ==========================================
// INITIALIZE SIMULATOR
// ==========================================

updateCurrencyLabel();
loadCategories();
resetResults();

console.log("SmartBudget Spending Simulator connected!");
