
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

function validateBackup(backup) {
    if (
        !backup ||
        typeof backup !== "object" ||
        Array.isArray(backup)
    ) {
        return false;
    }

    // Validate category, expense and savings arrays.
    const arrayKeys = [
        "budgetCategories",
        "smartBudgetExpenses",
        "smartBudgetSavings"
    ];

    for (const key of arrayKeys) {
        if (
            Object.hasOwn(backup, key) &&
            backup[key] !== null
        ) {
            try {
                if (!Array.isArray(parseBackupValue(backup[key]))) {
                    return false;
                }
            } catch {
                return false;
            }
        }
    }

    // Validate monthly budget.
    if (
        Object.hasOwn(backup, monthlyBudgetKey) &&
        backup[monthlyBudgetKey] !== null
    ) {
        const budget = Number(backup[monthlyBudgetKey]);

        if (!Number.isFinite(budget) || budget <= 0) {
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
                typeof profile.email !== "string"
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
        !Object.values(currencyNames).some(value =>
            value.startsWith(String(backup[currencyKey]))
        ) &&
        !["PKR", "USD", "EUR", "GBP"].includes(backup[currencyKey])
    ) {
        return false;
    }

    return true;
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

        allStorageKeys.forEach(key => {
            if (!Object.hasOwn(backup, key)) return;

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

// Initialize settings.
loadProfile();
loadCurrency();
