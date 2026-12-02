
const budgetKey = "budgetCategories";
const monthlyBudgetKey = "smartBudgetMonthlyBudget";
const expensesKey = "smartBudgetExpenses";
const savingsKey = "smartBudgetSavings";
const currencyKey = "smartBudgetCurrency";

const defaultMonthlyBudget = 100000;

const dashboardBudget = document.getElementById("dashboardBudget");
const dashboardExpenses = document.getElementById("dashboardExpenses");
const dashboardBalance = document.getElementById("dashboardBalance");
const dashboardSavings = document.getElementById("dashboardSavings");

function getStoredData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error(`Unable to read ${key} from Local Storage:`, error);
        return [];
    }
}

function getMonthlyBudget() {
    const storedBudget = Number(localStorage.getItem(monthlyBudgetKey));

    return Number.isFinite(storedBudget) && storedBudget > 0
        ? storedBudget
        : defaultMonthlyBudget;
}

function getCurrency() {
    const savedCurrency = localStorage.getItem(currencyKey);
    const supportedCurrencies = ["PKR", "USD", "EUR", "GBP"];

    return supportedCurrencies.includes(savedCurrency)
        ? savedCurrency
        : "PKR";
}

function formatCurrency(amount) {
    const value = Number(amount) || 0;
    const selectedCurrency = getCurrency();

    // Display Pakistani Rupees using the shorter Rs. format.
    if (selectedCurrency === "PKR") {
        return `Rs. ${new Intl.NumberFormat("en-US", {
            maximumFractionDigits: 2
        }).format(value)}`;
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: selectedCurrency,
        maximumFractionDigits: 2
    }).format(value);
}

function calculateDashboard() {
    const expenses = getStoredData(expensesKey);
    const savingsGoals = getStoredData(savingsKey);

    const totalBudget = getMonthlyBudget();

    const totalExpenses = expenses.reduce((total, expense) => {
        const amount = Number(expense.amount);
        return total + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    const remainingBalance = totalBudget - totalExpenses;

    const totalSavings = savingsGoals.reduce((total, goal) => {
        const amount = Number(goal.current);
        return total + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    if (dashboardBudget) {
        dashboardBudget.textContent = formatCurrency(totalBudget);
    }

    if (dashboardExpenses) {
        dashboardExpenses.textContent = formatCurrency(totalExpenses);
    }

    if (dashboardBalance) {
        dashboardBalance.textContent = formatCurrency(remainingBalance);
    }

    if (dashboardSavings) {
        dashboardSavings.textContent = formatCurrency(totalSavings);
    }
}

calculateDashboard();

window.addEventListener("storage", function(event) {
    if (
        event.key === null ||
        [
            monthlyBudgetKey,
            budgetKey,
            expensesKey,
            savingsKey,
            currencyKey
        ].includes(event.key)
    ) {
        calculateDashboard();
    }
});

console.log("SmartBudget Dashboard connected!");
