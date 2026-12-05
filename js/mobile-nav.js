const menuButton = document.querySelector(".mobile-menu-toggle");
const sidebar = document.querySelector(".sidebar");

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
    });

    placeProfile(mobileViewport.matches);
    setMenuOpen(false);
}
