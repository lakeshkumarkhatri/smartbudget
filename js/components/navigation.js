const navigationItems = [
    { id: "dashboard", label: "Dashboard", path: "index.html" },
    { id: "budget", label: "Budget Planner", path: "pages/budget.html" },
    { id: "expenses", label: "Expenses", path: "pages/expenses.html" },
    { id: "simulator", label: "Spending Simulator", path: "pages/simulator.html" },
    { id: "savings", label: "Savings Goals", path: "pages/savings.html" },
    { id: "analysis", label: "Spending Analysis", path: "pages/analysis.html" },
    { id: "settings", label: "Settings", path: "pages/settings.html" }
];

function createBrand(className, href, includeHeading) {
    const brand = document.createElement("a");
    const icon = document.createElement("div");

    brand.className = className;
    brand.href = href;
    brand.setAttribute("aria-label", "SmartBudget Dashboard");

    icon.className = "brand-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "S";
    brand.appendChild(icon);

    if (includeHeading) {
        const heading = document.createElement("h2");
        heading.textContent = "SmartBudget";
        brand.appendChild(heading);
    } else {
        const name = document.createElement("span");
        name.textContent = "SmartBudget";
        brand.appendChild(name);
    }

    return brand;
}

export function renderNavigation(mount) {
    const basePath = mount.dataset.basePath || "";
    const activePage = mount.dataset.activePage;
    const dashboardPath = `${basePath}index.html`;
    const mobileHeader = document.createElement("div");
    const menuButton = document.createElement("button");
    const menuIcon = document.createElement("span");
    const sidebar = document.createElement("aside");
    const navigation = document.createElement("nav");

    mobileHeader.className = "mobile-header";
    mobileHeader.appendChild(
        createBrand("mobile-brand", dashboardPath, false)
    );

    menuButton.type = "button";
    menuButton.className = "mobile-menu-toggle";
    menuButton.setAttribute("aria-label", "Open navigation menu");
    menuButton.setAttribute("aria-controls", "primary-navigation");
    menuButton.setAttribute("aria-expanded", "false");

    menuIcon.className = "menu-icon";
    menuIcon.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 3; index += 1) {
        menuIcon.appendChild(document.createElement("span"));
    }
    menuButton.appendChild(menuIcon);
    mobileHeader.appendChild(menuButton);

    sidebar.className = "sidebar";
    sidebar.id = "primary-navigation";
    sidebar.setAttribute("aria-label", "Primary navigation");
    sidebar.appendChild(createBrand("sidebar-brand", dashboardPath, true));

    navigation.className = "sidebar-nav";
    navigationItems.forEach(function(item) {
        const link = document.createElement("a");
        link.href = `${basePath}${item.path}`;
        link.className = "nav-link";
        link.textContent = item.label;

        if (item.id === activePage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }

        navigation.appendChild(link);
    });

    sidebar.appendChild(navigation);
    mount.replaceWith(mobileHeader, sidebar);
}
