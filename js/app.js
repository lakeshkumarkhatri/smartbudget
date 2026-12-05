
const budgetKey = "budgetCategories";
const monthlyBudgetKey = "smartBudgetMonthlyBudget";
const expensesKey = "smartBudgetExpenses";
const savingsKey = "smartBudgetSavings";
const currencyKey = "smartBudgetCurrency";
const profileKey = "smartBudgetProfile";
const defaultMonthlyBudget = 100000;

const dashboardBudget = document.getElementById("dashboardBudget");
const dashboardExpenses = document.getElementById("dashboardExpenses");
const dashboardBalance = document.getElementById("dashboardBalance");
const dashboardSavings = document.getElementById("dashboardSavings");
const dashboardSpendingChart = document.getElementById("dashboardSpendingChart");
const dashboardChartTotal = document.getElementById("dashboardChartTotal");
const dashboardCategoryLegend = document.getElementById("dashboardCategoryLegend");
const dashboardSpendingEmpty = document.getElementById("dashboardSpendingEmpty");
const dashboardAllocatedBudget = document.getElementById("dashboardAllocatedBudget");
const dashboardProgressExpenses = document.getElementById("dashboardProgressExpenses");
const dashboardProgressBalance = document.getElementById("dashboardProgressBalance");
const dashboardBudgetTrack = document.getElementById("dashboardBudgetTrack");
const dashboardBudgetFill = document.getElementById("dashboardBudgetFill");
const dashboardBudgetProgressLabel = document.getElementById("dashboardBudgetProgressLabel");
const dashboardRecentTransactions = document.getElementById("dashboardRecentTransactions");
const dashboardInsightCategory = document.getElementById("dashboardInsightCategory");
const dashboardInsightCategoryAmount = document.getElementById("dashboardInsightCategoryAmount");
const dashboardInsightBudget = document.getElementById("dashboardInsightBudget");
const dashboardInsightBudgetDetail = document.getElementById("dashboardInsightBudgetDetail");
const dashboardInsightSavings = document.getElementById("dashboardInsightSavings");
const dashboardInsightSavingsDetail = document.getElementById("dashboardInsightSavingsDetail");
const profileName = document.querySelector(".profile-info h4");
const profileAvatar = document.querySelector(".profile-avatar");

const chartColors = [
    "#2563eb",
    "#16a34a",
    "#f59e0b",
    "#dc2626",
    "#8b5cf6",
    "#0ea5e9",
    "#ec4899",
    "#84cc16"
];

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

function isValidDateString(dateString) {
    if (
        typeof dateString !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
    ) {
        return false;
    }

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(`${dateString}T00:00:00`);

    return !Number.isNaN(date.getTime()) &&
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
}

function formatDate(dateString) {
    if (!isValidDateString(dateString)) {
        return "Date unavailable";
    }

    return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function getExpenseDateValue(expense) {
    if (!isValidDateString(expense.date)) {
        return Number.NEGATIVE_INFINITY;
    }

    return new Date(`${expense.date}T00:00:00`).getTime();
}

function renderSpendingOverview(categoryTotals, totalExpenses) {
    if (!dashboardSpendingChart) return;

    const categories = Array.from(categoryTotals.entries())
        .sort((first, second) => second[1] - first[1]);

    dashboardChartTotal.textContent = formatCurrency(totalExpenses);
    dashboardCategoryLegend.replaceChildren();

    if (categories.length === 0 || totalExpenses <= 0) {
        dashboardSpendingChart.style.background = "var(--border-color)";
        dashboardSpendingChart.setAttribute("aria-label", "No expenses recorded");
        dashboardSpendingEmpty.hidden = false;
        return;
    }

    dashboardSpendingEmpty.hidden = true;

    let accumulated = 0;
    const gradientSegments = categories.map(([category, amount], index) => {
        const start = (accumulated / totalExpenses) * 100;
        accumulated += amount;
        const end = (accumulated / totalExpenses) * 100;
        const color = chartColors[index % chartColors.length];

        const item = document.createElement("li");
        item.className = "dashboard-legend-item";

        const label = document.createElement("span");
        label.className = "dashboard-legend-label";

        const swatch = document.createElement("span");
        swatch.className = "dashboard-legend-swatch";
        swatch.style.backgroundColor = color;
        swatch.setAttribute("aria-hidden", "true");

        const name = document.createElement("span");
        name.textContent = category;

        label.append(swatch, name);

        const value = document.createElement("strong");
        value.textContent = formatCurrency(amount);

        item.append(label, value);
        dashboardCategoryLegend.appendChild(item);

        return `${color} ${start}% ${end}%`;
    });

    dashboardSpendingChart.style.background =
        `conic-gradient(${gradientSegments.join(", ")})`;
    dashboardSpendingChart.setAttribute(
        "aria-label",
        `Spending by category: ${categories
            .map(([category, amount]) => `${category}, ${formatCurrency(amount)}`)
            .join("; ")}`
    );
}

function renderBudgetProgress(totalBudget, totalExpenses, remainingBalance) {
    if (!dashboardAllocatedBudget) return;

    dashboardAllocatedBudget.textContent = formatCurrency(totalBudget);
    dashboardProgressExpenses.textContent = formatCurrency(totalExpenses);
    dashboardProgressBalance.textContent = totalBudget > 0
        ? formatCurrency(remainingBalance)
        : "—";
    dashboardProgressBalance.classList.toggle(
        "is-over-budget",
        totalBudget > 0 && remainingBalance < 0
    );

    const usagePercent = totalBudget > 0
        ? (totalExpenses / totalBudget) * 100
        : null;
    const visibleProgress = usagePercent === null
        ? 0
        : Math.min(Math.max(usagePercent, 0), 100);

    dashboardBudgetFill.style.width = `${visibleProgress}%`;
    dashboardBudgetTrack.setAttribute(
        "aria-valuenow",
        String(Math.round(visibleProgress))
    );
    dashboardBudgetTrack.classList.toggle(
        "is-over-budget",
        usagePercent !== null && usagePercent > 100
    );

    if (usagePercent === null) {
        dashboardBudgetProgressLabel.textContent =
            "Set a monthly budget to track your progress.";
        dashboardInsightBudget.textContent = "—";
        dashboardInsightBudgetDetail.textContent =
            "Set a monthly budget to track usage.";
        return;
    }

    const roundedUsage = usagePercent.toFixed(1);
    dashboardBudgetProgressLabel.textContent =
        `${roundedUsage}% of your monthly budget used`;
    dashboardInsightBudget.textContent = `${roundedUsage}%`;
    dashboardInsightBudgetDetail.textContent = usagePercent > 100
        ? `${formatCurrency(Math.abs(remainingBalance))} over budget`
        : `${formatCurrency(remainingBalance)} remaining`;
}

function renderRecentTransactions(expenses) {
    if (!dashboardRecentTransactions) return;

    dashboardRecentTransactions.replaceChildren();
    const recentExpenses = expenses
        .map((expense, index) => ({ expense, index }))
        .sort((first, second) =>
            getExpenseDateValue(second.expense) - getExpenseDateValue(first.expense) ||
            second.index - first.index
        )
        .slice(0, 5);

    if (recentExpenses.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "dashboard-empty";
        emptyItem.textContent = "No transactions yet. Your expenses will appear here.";
        dashboardRecentTransactions.appendChild(emptyItem);
        return;
    }

    recentExpenses.forEach(({ expense }) => {
        const item = document.createElement("li");
        item.className = "dashboard-transaction";

        const details = document.createElement("div");
        details.className = "dashboard-transaction-main";

        const title = document.createElement("strong");
        title.textContent = expense.title || expense.category || "Expense";

        const category = document.createElement("span");
        category.className = "dashboard-transaction-category";
        category.textContent = expense.category || "Uncategorized";

        details.append(title, category);

        const metadata = document.createElement("div");
        metadata.className = "dashboard-transaction-meta";

        const date = document.createElement("time");
        date.textContent = formatDate(expense.date);
        if (expense.date) {
            date.dateTime = expense.date;
        }

        const amount = document.createElement("strong");
        amount.textContent = formatCurrency(expense.amount);

        metadata.append(date, amount);
        item.append(details, metadata);
        dashboardRecentTransactions.appendChild(item);
    });
}

function renderFinancialInsights(categoryTotals, savingsTotal, savingsTarget) {
    if (!dashboardInsightCategory) return;

    const highestCategory = Array.from(categoryTotals.entries())
        .sort((first, second) => second[1] - first[1])[0];

    if (highestCategory) {
        dashboardInsightCategory.textContent = highestCategory[0];
        dashboardInsightCategoryAmount.textContent =
            `${formatCurrency(highestCategory[1])} spent`;
    } else {
        dashboardInsightCategory.textContent = "No spending yet";
        dashboardInsightCategoryAmount.textContent =
            "Add an expense to reveal your highest category.";
    }

    if (savingsTarget > 0) {
        const savingsPercent = Math.min((savingsTotal / savingsTarget) * 100, 100);
        dashboardInsightSavings.textContent = `${savingsPercent.toFixed(1)}%`;
        dashboardInsightSavingsDetail.textContent =
            `${formatCurrency(savingsTotal)} saved of ${formatCurrency(savingsTarget)}`;
    } else {
        dashboardInsightSavings.textContent = "No goals yet";
        dashboardInsightSavingsDetail.textContent =
            "Create a savings goal to track progress.";
    }
}

function renderProfile() {
    if (!profileName || !profileAvatar) return;

    let name = "SmartBudget User";

    try {
        const profile = JSON.parse(localStorage.getItem(profileKey));
        if (profile && typeof profile.name === "string" && profile.name.trim()) {
            name = profile.name.trim();
        }
    } catch (error) {
        console.error("Unable to read profile from Local Storage:", error);
    }

    profileName.textContent = name;
    profileAvatar.textContent = Array.from(name)[0].toLocaleUpperCase();
}

function calculateDashboard() {
    const expenses = getStoredData(expensesKey).filter(expense =>
        expense &&
        Number.isFinite(Number(expense.amount)) &&
        Number(expense.amount) > 0
    );
    const currentDate = new Date();
    const monthlyExpenses = expenses.filter(expense => {
        if (!isValidDateString(expense.date)) return false;

        const date = new Date(`${expense.date}T00:00:00`);

        return !Number.isNaN(date.getTime()) &&
            date.getMonth() === currentDate.getMonth() &&
            date.getFullYear() === currentDate.getFullYear();
    });
    const savingsGoals = getStoredData(savingsKey).filter(goal =>
        goal &&
        typeof goal === "object" &&
        !Array.isArray(goal) &&
        Number.isFinite(Number(goal.target)) &&
        Number(goal.target) > 0 &&
        Number.isFinite(Number(goal.current)) &&
        Number(goal.current) >= 0 &&
        Number(goal.current) <= Number(goal.target)
    );

    const totalBudget = getMonthlyBudget();

    const categoryTotals = new Map();
    const totalExpenses = monthlyExpenses.reduce((total, expense) => {
        const amount = Number(expense.amount);
        const category = String(expense.category || "Uncategorized");

        categoryTotals.set(
            category,
            (categoryTotals.get(category) || 0) + amount
        );
        return total + amount;
    }, 0);

    const remainingBalance = totalBudget - totalExpenses;

    const totalSavings = savingsGoals.reduce((total, goal) => {
        const amount = Number(goal && goal.current);
        return total + (Number.isFinite(amount) ? amount : 0);
    }, 0);
    const savingsTarget = savingsGoals.reduce((total, goal) => {
        const target = Number(goal && goal.target);
        return total + (Number.isFinite(target) && target > 0 ? target : 0);
    }, 0);

    if (dashboardBudget) {
        dashboardBudget.textContent = formatCurrency(totalBudget);
    }

    if (dashboardExpenses) {
        dashboardExpenses.textContent = formatCurrency(totalExpenses);
    }

    if (dashboardBalance) {
        dashboardBalance.textContent = totalBudget > 0
            ? formatCurrency(remainingBalance)
            : "—";
    }

    if (dashboardSavings) {
        dashboardSavings.textContent = formatCurrency(totalSavings);
    }

    renderSpendingOverview(categoryTotals, totalExpenses);
    renderBudgetProgress(totalBudget, totalExpenses, remainingBalance);
    renderRecentTransactions(expenses);
    renderFinancialInsights(categoryTotals, totalSavings, savingsTarget);
    renderProfile();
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
            currencyKey,
            profileKey
        ].includes(event.key)
    ) {
        calculateDashboard();
    }
});

console.log("SmartBudget Dashboard connected!");
