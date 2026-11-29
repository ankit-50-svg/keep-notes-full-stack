(() => {
    const sidebar = document.querySelector(".sidebar");
    const header = document.querySelector(".top-navbar, .topbar");

    if (!sidebar || !header) return;

    document.body.classList.add("panel-menu-enabled");
    const mobileViewport = window.matchMedia("(max-width: 850px)");
    sidebar.id ||= "panel-navigation";
    sidebar.setAttribute("aria-label", sidebar.getAttribute("aria-label") || "Main navigation");

    const toggle = document.createElement("button");
    const icon = document.createElement("span");
    toggle.type = "button";
    toggle.className = "panel-menu-toggle";
    toggle.setAttribute("aria-controls", sidebar.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "☰";
    toggle.append(icon);

    const userTopMenu = header.classList.contains("top-navbar")
        ? header.querySelector(".top-menu")
        : null;
    if (userTopMenu) {
        const addAction = userTopMenu.querySelector("#addNoteTop") || userTopMenu.firstElementChild;
        if (addAction) {
            userTopMenu.insertBefore(toggle, addAction);
        } else {
            userTopMenu.append(toggle);
        }
    } else if (header.classList.contains("topbar")) {
        const logoIcon = sidebar.querySelector(".brand-icon");
        const logoName = sidebar.querySelector(".brand-text, .brand-name");
        if (logoIcon) {
            const brand = document.createElement("a");
            const brandLabel = document.createElement("span");
            brand.className = "panel-header-brand";
            brand.href = "/admin/dashboard.html";
            brand.append(logoIcon.cloneNode(true));
            brandLabel.textContent = logoName ? logoName.textContent.trim() : "Keep Notes";
            brand.append(brandLabel);
            header.insertBefore(brand, header.firstChild);
            const actions = header.querySelector(".top-right, .topbar-right");
            if (actions) {
                actions.insertBefore(toggle, actions.firstChild);
            } else {
                header.insertBefore(toggle, brand.nextSibling);
            }
        } else {
            header.insertBefore(toggle, header.firstChild);
        }
    } else {
        header.insertBefore(toggle, header.firstChild);
    }

    if (header.classList.contains("top-navbar")) {
        const logo = header.querySelector(".logo");
        const logoIcon = logo && logo.querySelector(".logo-icon");
        const logoName = logo && logo.querySelector("span:last-child");
        if (logoIcon) {
            const brand = document.createElement("a");
            const brandName = document.createElement("span");
            brand.className = "panel-menu-brand";
            brand.href = "/user/dashboard.html";
            brand.append(logoIcon.cloneNode(true));
            brandName.textContent = logoName ? logoName.textContent.trim() : "Keep Notes";
            brand.append(brandName);
            sidebar.insertBefore(brand, sidebar.firstChild);
        }
    }

    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.className = "panel-menu-backdrop";
    backdrop.setAttribute("aria-label", "Close navigation menu");
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.tabIndex = -1;
    document.body.append(backdrop);

    function setMenuOpen(open, returnFocus) {
        const isOpen = mobileViewport.matches && open;
        const isHidden = mobileViewport.matches && !isOpen;
        document.body.classList.toggle("panel-menu-open", isOpen);
        sidebar.inert = isHidden;
        sidebar.setAttribute("aria-hidden", String(isHidden));
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        icon.textContent = isOpen ? "×" : "☰";
        backdrop.setAttribute("aria-hidden", String(!isOpen));

        if (returnFocus) toggle.focus();
    }

    setMenuOpen(false, false);
    toggle.addEventListener("click", () => {
        setMenuOpen(toggle.getAttribute("aria-expanded") !== "true", false);
    });
    backdrop.addEventListener("click", () => setMenuOpen(false, true));
    sidebar.addEventListener("click", event => {
        if (event.target.closest("a")) setMenuOpen(false, false);
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && document.body.classList.contains("panel-menu-open")) {
            setMenuOpen(false, true);
        }
    });
    mobileViewport.addEventListener("change", () => setMenuOpen(false, false));
})();
