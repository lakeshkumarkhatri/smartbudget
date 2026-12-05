
const profileKey = "smartBudgetProfile";
const currencyKey = "smartBudgetCurrency";
const monthlyBudgetKey = "smartBudgetMonthlyBudget";

const dataKeys = [
    "budgetCategories",
    monthlyBudgetKey,
    "smartBudgetExpenses",
    "smartBudgetSavings"
];

const allStorageKeys = [
    ...dataKeys,
    profileKey,
    currencyKey
];

const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");
const currency = document.getElementById("currency");

const saveProfileBtn = document.getElementById("saveProfileBtn");
const saveCurrencyBtn = document.getElementById("saveCurrencyBtn");
const exportDataBtn = document.getElementById("exportDataBtn");
const importDataBtn = document.getElementById("importDataBtn");
const importFile = document.getElementById("importFile");
const resetDataBtn = document.getElementById("resetDataBtn");
const currentCurrency = document.getElementById("currentCurrency");

const currencyNames = {
    PKR: "Pakistani Rupee (PKR)",
    USD: "US Dollar (USD)",
    EUR: "Euro (EUR)",
    GBP: "British Pound (GBP)"
};

function loadProfile() {
    try {
        const profile = JSON.parse(localStorage.getItem(profileKey));

        userName.value = profile?.name || "SmartBudget User";
        userEmail.value = profile?.email || "";
    } catch (error) {
        console.error("Unable to load profile:", error);
        userName.value = "SmartBudget User";
        userEmail.value = "";
    }
}

function saveProfile() {
    const name = userName.value.trim();
    const email = userEmail.value.trim();

    if (!name) {
        alert("Please enter your full name.");
        return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email address.");
        return;
    }

    try {
        localStorage.setItem(
            profileKey,
            JSON.stringify({ name, email })
        );

        alert("Profile saved successfully!");
    } catch (error) {
        console.error("Unable to save profile:", error);
        alert("Unable to save your profile.");
    }
}

function loadCurrency() {
    const savedCurrency = localStorage.getItem(currencyKey) || "PKR";

    currency.value = Object.hasOwn(currencyNames, savedCurrency)
        ? savedCurrency
        : "PKR";

    updateCurrencyInformation();
}

function updateCurrencyInformation() {
    currentCurrency.textContent =
        currencyNames[currency.value] || currencyNames.PKR;
}

function saveCurrency() {
    if (!Object.hasOwn(currencyNames, currency.value)) {
        alert("Please select a valid currency.");
        return;
    }

    try {
        localStorage.setItem(currencyKey, currency.value);
        updateCurrencyInformation();

        alert("Currency preference saved successfully!");
    } catch (error) {
        console.error("Unable to save currency:", error);
        alert("Unable to save your currency preference.");
    }
}

// Export all SmartBudget data, including the monthly budget.
function exportData() {
    try {
        const backup = {};

        allStorageKeys.forEach(key => {
            backup[key] = localStorage.getItem(key);
        });

        const backupFile = new Blob(
            [JSON.stringify(backup, null, 4)],
            { type: "application/json" }
        );

        const downloadURL = URL.createObjectURL(backupFile);
        const link = document.createElement("a");

        link.href = downloadURL;
        link.download = "smartbudget-backup.json";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(downloadURL), 1000);
    } catch (error) {
        console.error("Export failed:", error);
        alert("Unable to export your SmartBudget data.");
    }
}

function openImportPicker() {
    importFile.click();
}

// Convert exported JSON strings into values for validation.
function parseBackupValue(value) {
    if (typeof value === "string") {
        return JSON.parse(value);
    }

    return value;
}

function isValidDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(`${value}T00:00:00`);

    return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
}

function isValidAmount(value, minimum) {
    if (
        typeof value !== "number" &&
        (typeof value !== "string" || !value.trim())
    ) {
        return false;
    }

    const amount = Number(value);
    return Number.isFinite(amount) && amount >= minimum;
}

function validateBackup(backup) {
    if (
        !backup ||
        typeof backup !== "object" ||
        Array.isArray(backup)
    ) {
        return false;
    }

    try {
        if (Object.hasOwn(backup, "budgetCategories") && backup.budgetCategories !== null) {
            const categories = parseBackupValue(backup.budgetCategories);

            if (!Array.isArray(categories)) return false;

            for (const category of categories) {
                if (
                    !category ||
                    typeof category !== "object" ||
                    Array.isArray(category) ||
                    typeof category.name !== "string" ||
                    !category.name.trim() ||
                    !isValidAmount(category.amount, 0)
                ) {
                    return false;
                }
            }
        }

        if (Object.hasOwn(backup, "smartBudgetExpenses") && backup.smartBudgetExpenses !== null) {
            const expenses = parseBackupValue(backup.smartBudgetExpenses);

            if (
                !Array.isArray(expenses) ||
                expenses.some(expense =>
                    !expense ||
                    typeof expense !== "object" ||
                    Array.isArray(expense) ||
                    typeof expense.title !== "string" ||
                    !expense.title.trim() ||
                    typeof expense.category !== "string" ||
                    !expense.category.trim() ||
                    !isValidAmount(expense.amount, Number.MIN_VALUE) ||
                    !isValidDate(expense.date)
                )
            ) {
                return false;
            }
        }

        if (Object.hasOwn(backup, "smartBudgetSavings") && backup.smartBudgetSavings !== null) {
            const goals = parseBackupValue(backup.smartBudgetSavings);

            if (
                !Array.isArray(goals) ||
                goals.some(goal =>
                    !goal ||
                    typeof goal !== "object" ||
                    Array.isArray(goal) ||
                    goal.id === undefined ||
                    (typeof goal.id === "string"
                        ? !goal.id.trim()
                        : !Number.isFinite(goal.id)) ||
                    typeof goal.name !== "string" ||
                    !goal.name.trim() ||
                    !isValidAmount(goal.target, Number.MIN_VALUE) ||
                    !isValidAmount(goal.current, 0) ||
                    Number(goal.current) > Number(goal.target) ||
                    (goal.deadline !== undefined && goal.deadline !== "" && !isValidDate(goal.deadline))
                )
            ) {
                return false;
            }
        }
    } catch {
        return false;
    }

    // Validate monthly budget.
    if (
        Object.hasOwn(backup, monthlyBudgetKey) &&
        backup[monthlyBudgetKey] !== null
    ) {
        if (!isValidAmount(backup[monthlyBudgetKey], Number.MIN_VALUE)) {
            return false;
        }
    }

    // Validate profile.
    if (
        Object.hasOwn(backup, profileKey) &&
        backup[profileKey] !== null
    ) {
        try {
            const profile = parseBackupValue(backup[profileKey]);

            if (
                !profile ||
                typeof profile !== "object" ||
                Array.isArray(profile) ||
                typeof profile.name !== "string" ||
                !profile.name.trim() ||
                typeof profile.email !== "string" ||
                (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))
            ) {
                return false;
            }
        } catch {
            return false;
        }
    }

    // Validate currency.
    if (
        Object.hasOwn(backup, currencyKey) &&
        backup[currencyKey] !== null &&
        !["PKR", "USD", "EUR", "GBP"].includes(backup[currencyKey])
    ) {
        return false;
    }

    return true;
}

function applyBackup(backup) {
    const previousValues = new Map(
        allStorageKeys.map(key => [key, localStorage.getItem(key)])
    );
    const attemptedKeys = [];

    try {
        allStorageKeys.forEach(key => {
            if (!Object.hasOwn(backup, key)) return;

            attemptedKeys.push(key);
            const value = backup[key];

            if (value === null) {
                localStorage.removeItem(key);
            } else if (value !== undefined) {
                localStorage.setItem(
                    key,
                    typeof value === "string" ? value : JSON.stringify(value)
                );
            }
        });
    } catch (error) {
        try {
            attemptedKeys.forEach(key => localStorage.removeItem(key));
            attemptedKeys.forEach(key => {
                const previousValue = previousValues.get(key);
                if (previousValue !== null) {
                    localStorage.setItem(key, previousValue);
                }
            });
        } catch (rollbackError) {
            console.error("Unable to restore SmartBudget data after import failure:", rollbackError);
        }

        throw error;
    }
}

async function importBackup() {
    const file = importFile.files[0];

    if (!file) return;

    try {
        const fileText = await file.text();
        const backup = JSON.parse(fileText);

        if (!validateBackup(backup)) {
            alert("Invalid backup file. Please select a valid SmartBudget backup.");
            return;
        }

        const confirmed = confirm(
            "Importing this backup will replace matching saved data. Continue?"
        );

        if (!confirmed) return;

        applyBackup(backup);

        loadProfile();
        loadCurrency();

        alert("SmartBudget data imported successfully!");

    } catch (error) {
        console.error("Import failed:", error);
        alert("Unable to import the backup file.");
    } finally {
        importFile.value = "";
    }
}

function resetApplication() {
    const confirmed = confirm(
        "Are you sure you want to reset SmartBudget? This will permanently delete your profile, currency preferences, monthly budget, categories, expenses, and savings goals."
    );

    if (!confirmed) return;

    try {
        allStorageKeys.forEach(key => {
            localStorage.removeItem(key);
        });

        loadProfile();
        loadCurrency();

        alert("SmartBudget data has been reset.");
    } catch (error) {
        console.error("Reset failed:", error);
        alert("Unable to reset all application data.");
    }
}

// Event listeners
saveProfileBtn.addEventListener("click", saveProfile);
saveCurrencyBtn.addEventListener("click", saveCurrency);
exportDataBtn.addEventListener("click", exportData);
importDataBtn.addEventListener("click", openImportPicker);
importFile.addEventListener("change", importBackup);
resetDataBtn.addEventListener("click", resetApplication);

window.addEventListener("storage", event => {
    if (event.key === profileKey || event.key === null) {
        loadProfile();
    }

    if (event.key === currencyKey || event.key === null) {
        loadCurrency();
    }
});

// Initialize settings.
loadProfile();
loadCurrency();
