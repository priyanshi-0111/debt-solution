

export function setup() {
    const passwordVisibilityToggle = document.querySelector('.password-visibility-toggle');
    const loginPassword = document.querySelector('#login-password');
    passwordVisibilityToggle?.addEventListener('click', () => {
        if (!loginPassword) return;
        const isVisible = loginPassword.type === 'password';
        loginPassword.type = isVisible ? 'text' : 'password';
        passwordVisibilityToggle.setAttribute('aria-label', isVisible ? 'Hide password' : 'Show password');
        passwordVisibilityToggle.setAttribute('aria-pressed', String(isVisible));
        const icon = passwordVisibilityToggle.querySelector('i');
        icon?.classList.toggle('fa-eye', !isVisible);
        icon?.classList.toggle('fa-eye-slash', isVisible);
    });

    const menuToggle = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('#primary-navigation');
    const serviceDropdown = navigation?.querySelector('.nav-dropdown');
    const serviceDropdownToggle = serviceDropdown?.querySelector('.nav-dropdown-toggle');
    const desktopNavigation = window.matchMedia('(min-width: 1051px)');
    const adminSidebar = document.querySelector('#admin-sidebar');
    const adminSidebarToggle = document.querySelector('.admin-sidebar-toggle');
    const adminSidebarScrim = document.querySelector('.admin-sidebar-scrim');
    const adminProfileToggle = document.querySelector('.admin-profile-toggle');
    const adminProfileDropdown = document.querySelector('#admin-profile-dropdown');
    const setMenuOpen = (isOpen) => {
        document.body.classList.toggle('menu-open', isOpen);
        menuToggle?.setAttribute('aria-expanded', String(isOpen));
        menuToggle?.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
        const icon = menuToggle?.querySelector('i');
        icon?.classList.toggle('fa-bars', !isOpen);
        icon?.classList.toggle('fa-xmark', isOpen);
    };
    const setServiceDropdownOpen = (isOpen) => {
        serviceDropdown?.classList.toggle('is-open', isOpen);
        serviceDropdownToggle?.setAttribute('aria-expanded', String(isOpen));
    };
    const setAdminMobileNavigationOpen = (isOpen) => {
        document.body.classList.toggle('admin-mobile-nav-open', isOpen);
        adminSidebarToggle?.setAttribute('aria-expanded', String(isOpen));
    };

    serviceDropdownToggle?.addEventListener('click', () => {
        setServiceDropdownOpen(!serviceDropdown.classList.contains('is-open'));
    });

    serviceDropdown?.addEventListener('pointerenter', (event) => {
        if (desktopNavigation.matches && event.pointerType === 'mouse') {
            setServiceDropdownOpen(true);
        }
    });

    serviceDropdown?.addEventListener('pointerleave', () => {
        if (desktopNavigation.matches) setServiceDropdownOpen(false);
    });

    serviceDropdown?.addEventListener('focusin', () => setServiceDropdownOpen(true));
    serviceDropdown?.addEventListener('focusout', (event) => {
        if (!serviceDropdown.contains(event.relatedTarget)) setServiceDropdownOpen(false);
    });

    document.addEventListener('pointerdown', (event) => {
        if (!serviceDropdown?.contains(event.target)) setServiceDropdownOpen(false);
    });

    menuToggle?.addEventListener('click', () => {
        const isOpen = !document.body.classList.contains('menu-open');
        setServiceDropdownOpen(false);
        setMenuOpen(isOpen);
    });

    navigation?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            setServiceDropdownOpen(false);
            setMenuOpen(false);
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && serviceDropdown?.classList.contains('is-open')) {
            setServiceDropdownOpen(false);
            serviceDropdownToggle?.focus();
        } else if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
            setMenuOpen(false);
            menuToggle?.focus();
        }
    });

    desktopNavigation.addEventListener('change', (event) => {
        setServiceDropdownOpen(false);
        if (event.matches) setMenuOpen(false);
    });

    const homeSectionOrder = document.body.dataset.homeOrder?.split(',').map((name) => name.trim()).filter(Boolean) ?? [];
    const homeSectionNodes = [...document.querySelectorAll('[data-home-section]')];
    if (homeSectionNodes.length > 1 && homeSectionOrder.length) {
        const sectionByName = new Map(homeSectionNodes.map((section) => [section.dataset.homeSection, section]));
        const orderedSections = [...homeSectionOrder, ...sectionByName.keys()]
            .filter((name, index, names) => names.indexOf(name) === index)
            .map((name) => sectionByName.get(name))
            .filter(Boolean);
        if (orderedSections.length) {
            const firstSection = homeSectionNodes[0];
            const sectionMarker = document.createComment('home-section-order');
            firstSection.before(sectionMarker);
            const sectionFragment = document.createDocumentFragment();
            orderedSections.forEach((section) => sectionFragment.append(section));
            sectionMarker.before(sectionFragment);
            sectionMarker.remove();
        }
    }

    adminSidebarToggle?.addEventListener('click', () => {
        if (window.matchMedia('(max-width: 1050px)').matches) {
            setAdminMobileNavigationOpen(!document.body.classList.contains('admin-mobile-nav-open'));
        } else {
            document.body.classList.toggle('admin-sidebar-collapsed');
        }
    });
    adminSidebarScrim?.addEventListener('click', () => setAdminMobileNavigationOpen(false));
    adminSidebar?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setAdminMobileNavigationOpen(false));
    });

    adminProfileToggle?.addEventListener('click', () => {
        const isOpen = adminProfileToggle.getAttribute('aria-expanded') !== 'true';
        adminProfileToggle.setAttribute('aria-expanded', String(isOpen));
        if (adminProfileDropdown) adminProfileDropdown.hidden = !isOpen;
    });
    document.addEventListener('pointerdown', (event) => {
        if (!event.target.closest('.admin-profile-menu') && adminProfileDropdown && !adminProfileDropdown.hidden) {
            adminProfileDropdown.hidden = true;
            adminProfileToggle?.setAttribute('aria-expanded', 'false');
        }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        if (adminProfileDropdown && !adminProfileDropdown.hidden) {
            adminProfileDropdown.hidden = true;
            adminProfileToggle?.setAttribute('aria-expanded', 'false');
            adminProfileToggle?.focus();
        }
        setAdminMobileNavigationOpen(false);
    });

    const processCards = document.querySelectorAll('.process-card');
    if ('IntersectionObserver' in window && processCards.length) {
        const observer = new IntersectionObserver((entries, currentObserver) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    currentObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        document.querySelectorAll('.process-timeline').forEach((timeline) => {
            timeline.classList.add('process-reveal-ready');
        });
        processCards.forEach((card) => observer.observe(card));
    }

    document.querySelectorAll('.faq-item button').forEach((button) => {
        button.addEventListener('click', () => {
            const item = button.closest('.faq-item');
            const isOpen = item.classList.toggle('open');
            button.setAttribute('aria-expanded', String(isOpen));
        });
    });
}
