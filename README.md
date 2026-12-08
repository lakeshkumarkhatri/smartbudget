# SmartBudget

**Student-First Financial Planning and Decision Support Web Application**

SmartBudget is a frontend-only web application developed to help university students plan budgets, manage expenses, track savings goals, and make informed spending decisions.

Unlike a basic expense tracker, SmartBudget focuses on financial planning and decision-making. Its What-If Spending Simulator allows users to evaluate hypothetical purchases and understand their impact on the remaining budget before deciding whether to apply the purchase.

## Project Objectives

- Create and manage a personal monthly budget.
- Organize budget allocations by category.
- Record, edit, delete, search, and filter expenses.
- Monitor spending and remaining budget through a financial dashboard.
- Simulate hypothetical purchases before making spending decisions.
- Set savings goals and track contributions and progress.
- Analyze spending patterns through category-wise breakdowns.
- Manage personal profile and currency preferences.
- Export and import financial data for backup and recovery.
- Store application data locally in the browser.

## Application Modules and Features

1. **Budget Planner**
   - Set and update the monthly budget.
   - Add, edit, and delete budget categories.
   - Allocate funds to different categories.
   - View total allocated funds and remaining budget.
   - Validate category allocations against the monthly budget.

2. **Expense Manager**
   - Add, edit, and delete expenses.
   - Search expenses and filter them by category.
   - Select categories created in the Budget Planner.
   - View expense summaries and transaction records.

3. **Financial Dashboard**
   - View monthly budget, expenses, remaining balance, and savings.
   - Monitor budget progress and spending overview.
   - View recent transactions.
   - Display financial insights based on saved data.

4. **What-If Spending Simulator**
   - Simulate hypothetical purchases.
   - Select an expense category and enter purchase details.
   - View the potential impact on the available budget.
   - Apply a simulation to save it as an actual expense.
   - Reset a simulation without changing saved financial data.

5. **Savings Goal Planner**
   - Create and manage savings goals.
   - Set target amounts and deadlines.
   - Add savings contributions.
   - Track current savings and goal progress.
   - Edit and delete savings goals.

6. **Spending Analysis**
   - View total expenses and transaction counts.
   - Identify the highest-spending category.
   - Explore category-wise spending breakdowns.
   - View spending insights based on recorded expenses.

7. **Settings and Data Management**
   - Update profile information.
   - Select a preferred display currency.
   - Export financial data as a JSON backup.
   - Import previously exported data.
   - Reset application data with confirmation.

8. **Local Data Storage**
   - Persist application data using browser `localStorage`.
   - Synchronize updates between application pages and browser tabs.
   - Maintain data locally without requiring a backend or database.

## Technology Stack

- **HTML5** — Semantic structure and forms.
- **CSS3** — Responsive layouts, Flexbox, Grid, and styling.
- **Vanilla JavaScript (ES6+)** — Application logic and interactivity.
- **DOM API and Events** — Dynamic interface updates and user interactions.
- **localStorage and JSON** — Browser-local data persistence and backup management.
- **Git and GitHub** — Version control and project collaboration.

The application does not require a backend, database, authentication system, or frontend framework.

## Supported Currencies

SmartBudget supports the following currency display options:

- PKR — Pakistani Rupee (Rs.)
- USD — US Dollar ($)
- EUR — Euro (€)
- GBP — British Pound (£)

**Note:** Currency selection changes the way monetary values are displayed. It does not perform real-time exchange-rate conversion or change the underlying stored amounts.

## Project Structure

```text
smartbudget/
│
├── assets/
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── layout.css
│   ├── components.css
│   ├── pages.css
│   └── responsive.css
│
├── docs/
│
├── js/
│   ├── components/
│   │   ├── action-modals.js
│   │   └── navigation.js
│   ├── pages/
│   │   ├── budget.js
│   │   ├── expenses.js
│   │   ├── simulator.js
│   │   ├── savings.js
│   │   ├── analysis.js
│   │   └── settings.js
│   ├── navigation-controller.js
│   └── app.js
│
├── pages/
│   ├── budget.html
│   ├── expenses.html
│   ├── simulator.html
│   ├── savings.html
│   ├── analysis.html
│   └── settings.html
│
├── .gitignore
├── index.html
└── README.md
```

## Getting Started

### Prerequisites

- A modern web browser.
- Visual Studio Code.
- VS Code Live Server extension.

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   ```

2. Open the project folder in Visual Studio Code.

3. Install the Live Server extension if it is not already installed.

4. Open `index.html`.

5. Right-click the file and select **Open with Live Server**.

6. SmartBudget will open in your default browser.

No additional package installation, backend setup, or database configuration is required.

## How to Use

1. **Dashboard:** View financial summaries, budget progress, recent transactions, and insights.
2. **Budget Planner:** Set your monthly budget and manage category allocations.
3. **Expenses:** Record and manage expenses, search transactions, and filter by category.
4. **Simulator:** Test hypothetical purchases and decide whether to add them to actual expenses.
5. **Savings:** Create savings goals, contribute amounts, and monitor progress.
6. **Analysis:** Review spending patterns and category-wise expense breakdowns.
7. **Settings:** Update profile information, change currency preferences, and manage data backups.

## Data and Privacy

SmartBudget stores application data locally in the browser using `localStorage`.

- Data remains available in the same browser and on the same device unless browser site data is cleared.
- Data does not automatically synchronize across different devices or browsers.
- Users can export their financial information as a JSON backup.
- Previously exported backups can be imported when needed.
- Users can reset application data through the Settings page.

Since the application is frontend-only, financial data is not automatically uploaded to a project server.

## Testing and Quality Assurance

A project-wide quality assurance audit was conducted to identify and resolve functional, integration, and interface issues.

Testing included:

- All seven application pages.
- Add, edit, and delete operations for relevant records.
- Budget allocation and expense calculations.
- Category validation, search, and filtering.
- Spending simulation and budget warnings.
- Savings goal contributions and progress.
- Currency formatting across application pages.
- Local Storage persistence and cross-tab synchronization.
- Backup export, valid and invalid imports, and data reset.
- Modal interactions, cancellation, confirmation, and Escape-key behavior.
- Desktop, tablet, and mobile viewport layouts.
- JavaScript syntax checks and Git diff validation.

**Testing limitations:** The QA audit used one browser engine and simulated viewport sizes. Testing across multiple browser engines, physical devices, and extreme storage or monetary conditions was outside the completed test scope.

## Development Team

- **Lakesh Kumar** — [LinkedIn](https://www.linkedin.com/in/lakesh-kumar/)
- **Deepa Kumari** — [LinkedIn](https://www.linkedin.com/in/deepa-kumari-6b8a06376/)

## Academic Information

- **Course:** Web Engineering
- **Program:** BS Software Engineering
- **Semester:** Fall 2026
- **University:** Sukkur IBA University

## Project Status

<badge color="success">Completed</badge>

SmartBudget has been developed as a university Web Engineering course project. The application modules have been implemented and integrated, and project-wide testing and bug fixing have been completed.

The final project includes budget management, expense tracking, financial analysis, savings goals, spending simulation, currency preferences, and local data backup functionality.

## Future Enhancements

Potential future improvements include:

- Recurring expense management.
- More detailed historical spending trends.
- Advanced financial reports.
- Scenario comparison for purchase simulations.
- Real-time currency exchange-rate conversion.
- Backend integration and optional cloud synchronization.
- Additional accessibility and cross-browser improvements.
