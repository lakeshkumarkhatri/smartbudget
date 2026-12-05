# 💰 SmartBudget

### Student-First Financial Planning & Decision Support Web Application

\<p align="center">
&#x20; \<strong>Plan Smarter. Spend Wisely. Save Better.\</strong>
\</p>

\<p align="center">
&#x20; A simple, responsive, and interactive personal finance management application built for university students.
\</p>

---

## 🌟 Overview

**SmartBudget** is a frontend-only financial planning and decision support web application developed to help university students manage their money more effectively.

Unlike a traditional expense tracker, SmartBudget goes beyond recording transactions. It provides tools for budgeting, expense management, savings tracking, spending analysis, and hypothetical purchase simulation.

Its **What-If Spending Simulator** helps users evaluate potential purchases and understand their impact on the remaining budget before deciding whether to make them.

## ✨ Key Features

| Feature                | Description                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| 📊 Financial Dashboard | View financial summaries, spending overview, budget progress, recent transactions, and insights. |
| 💵 Budget Planner      | Set monthly budgets, manage categories, and monitor allocated and remaining funds.               |
| 🧾 Expense Manager     | Add, edit, delete, search, and filter expense records.                                           |
| 🔮 Spending Simulator  | Test hypothetical purchases and evaluate their impact on the available budget.                   |
| 🎯 Savings Goals       | Create savings targets, add contributions, and track progress.                                   |
| 📈 Spending Analysis   | Explore category-wise expenses and identify spending patterns.                                   |
| ⚙️ Settings            | Manage profile information, currency preferences, and application data.                          |
| 💾 Data Management     | Export and import JSON backups and reset application data.                                       |

## 🖥️ Application Modules

### 1. 📊 Financial Dashboard

- Monthly budget, expenses, remaining balance, and savings summaries.
- Spending overview and budget progress.
- Recent transactions.
- Smart financial insights based on saved data.

### 2. 💵 Budget Planner

- Set and update the monthly budget.
- Add, edit, and delete budget categories.
- Allocate funds to different categories.
- Monitor total allocations and remaining budget.
- Validate allocations against the available monthly budget.

### 3. 🧾 Expense Manager

- Record new expenses.
- Edit and delete existing transactions.
- Search expenses.
- Filter expenses by category.
- Use categories created in the Budget Planner.

### 4. 🔮 What-If Spending Simulator

- Simulate hypothetical purchases.
- Select an expense category and enter purchase details.
- Evaluate the potential impact on the available budget.
- Apply a simulation to save it as an actual expense.
- Reset simulations without modifying saved financial data.

### 5. 🎯 Savings Goal Planner

- Create and manage savings goals.
- Set target amounts and deadlines.
- Add savings contributions.
- Monitor savings progress.
- Edit and delete savings goals.

### 6. 📈 Spending Analysis

- View total expenses and transaction counts.
- Identify the highest-spending category.
- Explore category-wise spending breakdowns.
- Review insights based on recorded expenses.

### 7. ⚙️ Settings & Data Management

- Update personal profile information.
- Select preferred currency.
- Export financial data as a JSON backup.
- Import previously exported backups.
- Reset application data with confirmation.

## 🛠️ Technology Stack

\<p>   \<img src="[https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge\&logo=html5\&logoColor=white)" alt="HTML5"/>   \<img src="[https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge\&logo=css3\&logoColor=white)" alt="CSS3"/>   \<img src="[https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge\&logo=javascript\&logoColor=black)" alt="JavaScript"/>   \<img src="[https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white](https://img.shields.io/badge/Git-F05032?style=for-the-badge\&logo=git\&logoColor=white)" alt="Git"/>   \<img src="[https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white](https://img.shields.io/badge/GitHub-181717?style=for-the-badge\&logo=github\&logoColor=white)" alt="GitHub"/> \</p>

| Technology                | Purpose                                        |
| ------------------------- | ---------------------------------------------- |
| HTML5                     | Semantic structure and forms                   |
| CSS3                      | Responsive layouts, Flexbox, Grid, and styling |
| Vanilla JavaScript (ES6+) | Application logic and interactivity            |
| DOM API & Events          | Dynamic interface updates                      |
| Local Storage             | Browser-local data persistence                 |
| JSON                      | Data backup and restoration                    |
| Git & GitHub              | Version control and collaboration              |

**Architecture:** SmartBudget is a frontend-only application. It does not require a backend, database, authentication system, or frontend framework.

## 💱 Supported Currencies

SmartBudget supports four currency display options:

| Currency        | Code | Display |
| --------------- | ---- | ------- |
| Pakistani Rupee | PKR  | Rs.     |
| US Dollar       | USD  | $       |
| Euro            | EUR  | €       |
| British Pound   | GBP  | £       |

> **Note:** Currency selection changes monetary display formatting only. It does not perform exchange-rate conversion or modify the underlying stored amounts.

## 📁 Project Structure

```text
smartbudget/
│
├── assets/
│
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
│   │   └── action-modals.js
│   │
│   ├── pages/
│   │   ├── budget.js
│   │   ├── expenses.js
│   │   ├── simulator.js
│   │   ├── savings.js
│   │   ├── analysis.js
│   │   └── settings.js
│   │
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

## 🚀 Getting Started

### Prerequisites

Before running SmartBudget, make sure you have:

- A modern web browser.
- [Visual Studio Code](https://code.visualstudio.com/).
- VS Code **Live Server** extension.

### Installation & Setup

**1. Clone the repository**

```bash
git clone <repository-url>
```

**2. Open the project**

Open the cloned `smartbudget` folder in Visual Studio Code.

**3. Install Live Server**

Install the Live Server extension from the VS Code Extensions marketplace.

**4. Run the application**

Open `index.html`, right-click, and select:

```text
Open with Live Server
```

**5. Explore SmartBudget**

The application will open in your default browser.

No additional package installation, backend setup, or database configuration is required.

## 📖 How to Use

| Page           | What You Can Do                                   |
| -------------- | ------------------------------------------------- |
| Dashboard      | Monitor your overall financial position.          |
| Budget Planner | Set your monthly budget and category allocations. |
| Expenses       | Manage, search, and filter transactions.          |
| Simulator      | Evaluate hypothetical purchases.                  |
| Savings        | Create goals and track contributions.             |
| Analysis       | Understand category-wise spending patterns.       |
| Settings       | Manage your profile, currency, and data backups.  |

## 🔐 Data Storage & Privacy

SmartBudget uses browser `localStorage` to save application data.

- Data remains available in the same browser and on the same device unless browser site data is cleared.
- Data does not automatically synchronize across different devices or browsers.
- Financial information can be exported as a JSON backup.
- Previously exported backups can be imported.
- Application data can be reset through Settings.

Since SmartBudget is frontend-only, financial data is not automatically uploaded to a project server.

## 🧪 Testing & Quality Assurance

A project-wide QA audit was conducted to identify and resolve functional, integration, and interface issues.

### Testing Coverage

- All seven application pages.
- Add, edit, and delete operations.
- Budget allocation and expense calculations.
- Category validation, search, and filtering.
- Spending simulation and budget warnings.
- Savings contributions and progress.
- Currency formatting across application pages.
- Local Storage persistence and cross-tab synchronization.
- Backup export, valid and invalid imports, and data reset.
- Modal interactions, cancellation, confirmation, and Escape-key behavior.
- Desktop, tablet, and mobile viewport layouts.
- JavaScript syntax checks and Git diff validation.

**Testing limitations:** Testing used one browser engine and simulated viewport sizes. Multiple browser engines, physical devices, and extreme storage or monetary conditions were not covered by the completed QA audit.

## 👥 Development Team

| Contributor      | Profile                                                                 |
| ---------------- | ----------------------------------------------------------------------- |
| **Lakesh Kumar** | [LinkedIn Profile](https://www.linkedin.com/in/lakesh-kumar/)           |
| **Deepa Kumari** | [LinkedIn Profile](https://www.linkedin.com/in/deepa-kumari-6b8a06376/) |

## 🎓 Academic Information

| Detail     | Information             |
| ---------- | ----------------------- |
| Project    | SmartBudget             |
| Course     | Web Engineering         |
| Program    | BS Software Engineering |
| Semester   | Fall 2026               |
| University | Sukkur IBA University   |

## 🏁 Project Status

\<p>   \<img src="[https://img.shields.io/badge/Project-Completed-2E8B57?style=for-the-badge](https://img.shields.io/badge/Project-Completed-2E8B57?style=for-the-badge)" alt="Project Completed"/> \</p>

SmartBudget has been completed as a university Web Engineering course project.

The application modules have been implemented and integrated, and project-wide testing, bug fixing, and final code cleanup have been completed.

## 🔮 Future Enhancements

Potential future improvements include:

- Recurring expense management.
- More detailed historical spending trends.
- Advanced financial reports.
- Scenario comparison for purchase simulations.
- Real-time currency exchange-rate conversion.
- Backend integration and optional cloud synchronization.
- Additional accessibility and cross-browser improvements.

---

\<p align="center">
&#x20; \<strong>SmartBudget — Plan Smarter. Spend Wisely. Save Better.\</strong>
&#x20; \<br/>
&#x20; Developed with ❤️ as a Web Engineering University Project.
\</p>
