
import {
    showEditModal,
    showDeleteModal
} from "../components/action-modals.js";

const storageKey = "smartBudgetSavings";
const currencyKey = "smartBudgetCurrency";

const savingsForm = document.getElementById("savingsForm");
const goalList = document.getElementById("goalList");

const totalSavingsElement = document.getElementById("totalSavings");
const activeGoalsElement = document.getElementById("activeGoals");
const remainingTargetElement = document.getElementById("remainingTarget");

const goalName = document.getElementById("goalName");
const targetAmount = document.getElementById("targetAmount");
const currentSavings = document.getElementById("currentSavings");
const goalDeadline = document.getElementById("goalDeadline");

const targetCurrencyLabel = document.getElementById("targetCurrencyLabel");
const currentCurrencyLabel = document.getElementById("currentCurrencyLabel");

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
    return getCurrency() === "PKR" ? "Rs." : getCurrency();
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
    const label = getCurrencyLabel();

    if (targetCurrencyLabel) {
        targetCurrencyLabel.textContent = label;
    }

    if (currentCurrencyLabel) {
        currentCurrencyLabel.textContent = label;
    }
}

// ==========================================
// LOAD AND SAVE GOALS
// ==========================================

function loadGoals() {
    try {
        const storedData = JSON.parse(localStorage.getItem(storageKey));

        return Array.isArray(storedData)
            ? storedData.filter(goal =>
                goal &&
                goal.id !== undefined &&
                typeof goal.name === "string" &&
                Number.isFinite(Number(goal.target)) &&
                Number(goal.target) > 0 &&
                Number.isFinite(Number(goal.current)) &&
                Number(goal.current) >= 0 &&
                Number(goal.current) <= Number(goal.target)
            )
            : [];
    } catch (error) {
        console.error("Unable to load savings goals:", error);
        return [];
    }
}

let goals = loadGoals();

function saveGoals() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(goals));
    } catch (error) {
        console.error("Unable to save savings goals:", error);
        alert("Unable to save your changes. Please check your browser storage.");
    }
}

// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// ==========================================
// UPDATE SUMMARY
// ==========================================

function updateSummary() {
    const totalSavings = goals.reduce((total, goal) => {
        return total + Number(goal.current || 0);
    }, 0);

    const activeGoals = goals.filter(goal => {
        return Number(goal.current) < Number(goal.target);
    }).length;

    const remainingTarget = goals.reduce((total, goal) => {
        return total + Math.max(
            Number(goal.target) - Number(goal.current),
            0
        );
    }, 0);

    totalSavingsElement.textContent = formatCurrency(totalSavings);
    activeGoalsElement.textContent = activeGoals;
    remainingTargetElement.textContent = formatCurrency(remainingTarget);
}

// ==========================================
// DISPLAY GOALS
// ==========================================

function displayGoals() {
    goalList.innerHTML = "";

    if (goals.length === 0) {
        goalList.innerHTML = `
            <p class="empty-state">
                No savings goals yet. Create your first goal above.
            </p>
        `;

        updateSummary();
        return;
    }

    goals.forEach(goal => {
        const target = Number(goal.target);
        const saved = Number(goal.current);

        const percentage = target > 0
            ? Math.min((saved / target) * 100, 100)
            : 0;

        const remaining = Math.max(target - saved, 0);
        const completed = saved >= target;

        const goalItem = document.createElement("div");
        goalItem.className = "goal-item";

        goalItem.innerHTML = `
            <div class="goal-info">
                <div>
                    <h4>${escapeHTML(goal.name)}</h4>
                    <p>Target: ${formatCurrency(target)}</p>
                    <p>Deadline: ${escapeHTML(goal.deadline || "Not set")}</p>
                </div>
                <strong>${percentage.toFixed(1)}%</strong>
            </div>

            <div class="progress-track">
                <div class="progress-fill"
                     style="width: ${percentage}%;"></div>
            </div>

            <div class="goal-amount">
                <span>Saved: ${formatCurrency(saved)}</span>
                <span>Remaining: ${formatCurrency(remaining)}</span>
            </div>

            ${completed ? `
                <p class="goal-completed">Goal Completed!</p>
            ` : ""}

            <div class="goal-actions">
                <button type="button" class="primary-btn add-savings-btn">
                    + Add Savings
                </button>

                <button type="button" class="edit-category-btn">
                    <svg class="action-button-icon" viewBox="0 0 16 16"
                        aria-hidden="true" focusable="false">
                        <path d="m10.8 3.2 2 2M3 13l.7-3 7.7-7.7a1.4 1.4 0 0 1 2 2l-7.7 7.7L3 13Z"></path>
                    </svg>
                    <span>Edit</span>
                </button>

                <button type="button" class="delete-category-btn">
                    <svg class="action-button-icon" viewBox="0 0 16 16"
                        aria-hidden="true" focusable="false">
                        <path d="M3.5 4.5h9M6 4.5V3h4v1.5m2 0-.5 8.5h-7L4 4.5m2.5 2.5v4m3-4v4"></path>
                    </svg>
                    <span>Delete</span>
                </button>
            </div>
        `;

        const [addButton, editButton, deleteButton] =
            goalItem.querySelectorAll("button");

        addButton.disabled = completed;

        addButton.addEventListener("click", () => addSavings(goal.id));
        editButton.addEventListener("click", () => editGoal(goal.id));
        deleteButton.addEventListener("click", () => deleteGoal(goal.id));

        goalList.appendChild(goalItem);
    });

    updateSummary();
}

// ==========================================
// ADD SAVINGS GOAL
// ==========================================

savingsForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = goalName.value.trim();
    const target = Number(targetAmount.value);
    const current = Number(currentSavings.value);
    const deadline = goalDeadline.value;

    if (
        !name ||
        !Number.isFinite(target) ||
        !Number.isFinite(current) ||
        target <= 0 ||
        current < 0 ||
        current > target ||
        !deadline
    ) {
        alert("Please enter valid goal details. Current savings cannot exceed the target amount.");
        return;
    }

    goals.push({
        id: Date.now(),
        name,
        target,
        current,
        deadline
    });

    saveGoals();
    displayGoals();
    savingsForm.reset();

    currentSavings.value = 0;
});

// ==========================================
// ADD SAVINGS TO GOAL
// ==========================================

async function addSavings(id) {
    const goal = goals.find(item => item.id === id);

    if (!goal) return;

    const remaining = Number(goal.target) - Number(goal.current);

    if (remaining <= 0) {
        alert("This savings goal has already been completed.");
        return;
    }

    const result = await showEditModal({
        title: "Add Savings",
        fields: [
            {
                name: "amount",
                label: `Amount to Add (${getCurrencyLabel()})`,
                type: "number",
                value: "",
                min: 0.01
            }
        ]
    });

    if (!result) return;

    const amount = Number(result.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid savings amount.");
        return;
    }

    if (amount > remaining) {
        alert(`You can add a maximum of ${formatCurrency(remaining)} to complete this goal.`);
        return;
    }

    goal.current = Number(goal.current) + amount;

    saveGoals();
    displayGoals();
}

// ==========================================
// EDIT SAVINGS GOAL
// ==========================================

async function editGoal(id) {
    const goal = goals.find(item => item.id === id);

    if (!goal) return;

    const currencyLabel = getCurrencyLabel();

    const result = await showEditModal({
        title: "Edit Savings Goal",
        fields: [
            {
                name: "name",
                label: "Goal Name",
                type: "text",
                value: goal.name
            },
            {
                name: "target",
                label: `Target Amount (${currencyLabel})`,
                type: "number",
                value: String(goal.target),
                min: 0.01,
                step: 0.01
            },
            {
                name: "current",
                label: `Current Savings (${currencyLabel})`,
                type: "number",
                value: String(goal.current),
                min: 0,
                step: 0.01
            },
            {
                name: "deadline",
                label: "Target Date",
                type: "date",
                value: goal.deadline
            }
        ]
    });

    if (!result) return;

    const name = result.name.trim();
    const target = Number(result.target);
    const current = Number(result.current);

    if (
        !name ||
        !Number.isFinite(target) ||
        !Number.isFinite(current) ||
        target <= 0 ||
        current < 0 ||
        current > target ||
        !result.deadline
    ) {
        alert("Please enter valid goal details. Current savings cannot exceed the target amount.");
        return;
    }

    goal.name = name;
    goal.target = target;
    goal.current = current;
    goal.deadline = result.deadline;

    saveGoals();
    displayGoals();
}

// ==========================================
// DELETE SAVINGS GOAL
// ==========================================

async function deleteGoal(id) {
    const goal = goals.find(item => item.id === id);

    if (!goal) return;

    const confirmed = await showDeleteModal(
        `Are you sure you want to delete "${goal.name}"?`
    );

    if (!confirmed) return;

    goals = goals.filter(item => item.id !== id);

    saveGoals();
    displayGoals();
}

// ==========================================
// CROSS-TAB UPDATES
// ==========================================

window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) {
        goals = loadGoals();
        displayGoals();
    }

    if (event.key === currencyKey || event.key === null) {
        updateCurrencyLabels();
        displayGoals();
    }
});

// ==========================================
// INITIAL PAGE LOAD
// ==========================================

updateCurrencyLabels();
displayGoals();

console.log("SmartBudget Savings Goals connected!");
