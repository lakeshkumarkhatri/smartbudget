import { renderNavigation } from "./components/navigation.js";

const navigationMount = document.querySelector("[data-shared-navigation]");
if (navigationMount) {
    renderNavigation(navigationMount);
}

const menuButton = document.querySelector(".mobile-menu-toggle");
const sidebar = document.querySelector(".sidebar");
const appContainer = document.querySelector(".app-container");
const header = document.querySelector(".header");
const sidebarPreferenceKey = "smartBudgetDesktopSidebar";

const navigationIconPaths = {
    Dashboard: "M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5M9 21v-7h6v7",
    "Budget Planner": "M6 3h9l3 3v15H6zM14 3v4h4M9 11h6M9 15h6",
    Expenses: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
    "Spending Simulator": "M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4",
    "Savings Goals": "M12 3.5l2.6 5.3 5.9.9-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.9z",
    "Spending Analysis": "M4 20V12h4v8M10 20V5h4v15M16 20V9h4v11M3 20h18",
    Settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2m9-9h-2M5 12H3m15.36-6.36-1.42 1.42M7.06 16.94l-1.42 1.42m12.72 0-1.42-1.42M7.06 7.06 5.64 5.64"
};

function decorateNavigationLinks(sidebar) {
    const svgNamespace = "http://www.w3.org/2000/svg";

    sidebar.querySelectorAll(".nav-link").forEach(function(link) {
        const label = link.textContent.trim();
        const iconPath = navigationIconPaths[label];
        const icon = document.createElementNS(svgNamespace, "svg");
        const path = document.createElementNS(svgNamespace, "path");
        const labelElement = document.createElement("span");

        icon.classList.add("nav-link-icon");
        icon.setAttribute("viewBox", "0 0 24 24");
        icon.setAttribute("aria-hidden", "true");
        path.setAttribute("d", iconPath);
        icon.appendChild(path);

        labelElement.className = "nav-link-label";
        labelElement.textContent = label;

        link.setAttribute("aria-label", label);
        link.setAttribute("title", label);
        link.replaceChildren(icon, labelElement);
    });
}

if (sidebar && appContainer && header) {
    decorateNavigationLinks(sidebar);

    const desktopMenuButton = document.createElement("button");
    const menuIcon = document.createElement("span");

    desktopMenuButton.type = "button";
    desktopMenuButton.className = "desktop-menu-toggle";
    desktopMenuButton.setAttribute("aria-controls", sidebar.id);
    desktopMenuButton.setAttribute("aria-expanded", "true");
    menuIcon.className = "menu-icon";
    menuIcon.setAttribute("aria-hidden", "true");

    for (let index = 0; index < 3; index += 1) {
        menuIcon.appendChild(document.createElement("span"));
    }

    desktopMenuButton.appendChild(menuIcon);
    header.insertBefore(desktopMenuButton, header.firstElementChild);

    function setDesktopSidebarExpanded(isExpanded, persist) {
        appContainer.classList.toggle("sidebar-collapsed", !isExpanded);
        desktopMenuButton.setAttribute("aria-expanded", String(isExpanded));
        desktopMenuButton.setAttribute(
            "aria-label",
            isExpanded ? "Collapse sidebar" : "Expand sidebar"
        );
        desktopMenuButton.title = isExpanded ? "Collapse sidebar" : "Expand sidebar";

        if (persist) {
            try {
                localStorage.setItem(
                    sidebarPreferenceKey,
                    isExpanded ? "expanded" : "collapsed"
                );
            } catch (error) {
                console.error("Unable to save desktop sidebar preference:", error);
            }
        }
    }

    desktopMenuButton.addEventListener("click", function() {
        setDesktopSidebarExpanded(
            desktopMenuButton.getAttribute("aria-expanded") !== "true",
            true
        );
    });

    let isSidebarExpanded = true;
    try {
        isSidebarExpanded =
            localStorage.getItem(sidebarPreferenceKey) !== "collapsed";
    } catch (error) {
        console.error("Unable to read desktop sidebar preference:", error);
    }

    setDesktopSidebarExpanded(isSidebarExpanded, false);
    if (!window.matchMedia("(max-width: 768px)").matches) {
        appContainer.classList.add("sidebar-state-ready");
    }
}

if (menuButton && sidebar) {
    const navigationLinks = sidebar.querySelectorAll(".nav-link");
    const mobileViewport = window.matchMedia("(max-width: 768px)");
    const profile = document.querySelector(".header-profile");
    const profileHeader = profile && profile.closest(".header");
    const profileTitle = profileHeader && profileHeader.querySelector(".header-title");
    const sidebarNavigation = sidebar.querySelector(".sidebar-nav");

    function setMenuOpen(isOpen) {
        sidebar.classList.toggle("is-open", isOpen);
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
        sidebar.setAttribute("aria-hidden", String(mobileViewport.matches && !isOpen));
    }

    function placeProfile(isMobile) {
        if (!profile || !profileHeader || !profileTitle || !sidebarNavigation) return;

        if (isMobile) {
            sidebar.insertBefore(profile, sidebarNavigation);
        } else {
            profileHeader.insertBefore(profile, profileTitle.nextSibling);
        }
    }

    menuButton.addEventListener("click", function() {
        setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("click", function(event) {
        if (
            mobileViewport.matches &&
            menuButton.getAttribute("aria-expanded") === "true" &&
            !sidebar.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {
            setMenuOpen(false);
        }
    });

    document.addEventListener("keydown", function(event) {
        if (
            event.key === "Escape" &&
            menuButton.getAttribute("aria-expanded") === "true"
        ) {
            setMenuOpen(false);
            menuButton.focus();
        }
    });

    navigationLinks.forEach(function(link) {
        link.addEventListener("click", function() {
            setMenuOpen(false);
        });
    });

    if (profile) {
        profile.addEventListener("click", function() {
            if (mobileViewport.matches) {
                setMenuOpen(false);
            }
        });
    }

    mobileViewport.addEventListener("change", function(event) {
        setMenuOpen(false);
        placeProfile(event.matches);
        sidebar.setAttribute("aria-hidden", String(event.matches));
        if (!event.matches && appContainer) {
            appContainer.classList.add("sidebar-state-ready");
        }
    });

    placeProfile(mobileViewport.matches);
    setMenuOpen(false);
}
