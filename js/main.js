document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initHeroEffects();
});

function initNavigation() {
    const navbar = document.querySelector('.navbar');
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function closeMenu() {
        navLinks?.classList.remove('active');
        navToggle?.classList.remove('active');
        navToggle?.setAttribute('aria-expanded', 'false');
    }

    navToggle?.addEventListener('click', () => {
        const open = navLinks?.classList.toggle('active') ?? false;
        navToggle.classList.toggle('active', open);
        navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

    // Update the navbar only when crossing the threshold, not on every scroll event.
    let wasScrolled;
    function updateNavbar() {
        const scrolled = window.scrollY > 50;
        if (scrolled === wasScrolled) return;
        wasScrolled = scrolled;
        navbar?.classList.toggle('navbar-scrolled', scrolled);
    }
    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', event => {
            const id = anchor.getAttribute('href').slice(1);
            const target = id && document.getElementById(id);
            if (!target) return;
            event.preventDefault();
            window.scrollTo({
                top: target.getBoundingClientRect().top + window.scrollY - 80,
                behavior: reducedMotion.matches ? 'auto' : 'smooth'
            });
        });
    });
}

function initHeroEffects() {
    const container = document.getElementById('floating-cubes');
    if (!container) return;

    const positions = [7, 46, 83, 72, 17, 34, 59, 91];
    const faces = ['front', 'back', 'right', 'left', 'top', 'bottom'];
    const fragment = document.createDocumentFragment();
    positions.forEach((left, index) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'cube-wrapper';
        wrapper.style.left = `${left}%`;
        wrapper.style.setProperty('--float-duration', `${23 + index * 0.7}s`);
        wrapper.style.setProperty('--float-delay', `${-6 - index * 3.2}s`);
        wrapper.style.setProperty('--spin-duration', `${17 + index * 1.3}s`);
        const rotor = document.createElement('div');
        rotor.className = 'cube-rotor';
        faces.forEach(face => {
            const element = document.createElement('span');
            element.className = `cube-face cube-${face}`;
            rotor.appendChild(element);
        });
        wrapper.appendChild(rotor);
        fragment.appendChild(wrapper);
    });
    container.replaceChildren(fragment);

    // Animate only sections intersecting the viewport and pause hidden tabs.
    const sections = [...document.querySelectorAll('#hero, #schedule, #team')];
    const visibleSections = new Set();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updateMotion() {
        sections.forEach(section => {
            section.classList.toggle('motion-visible',
                visibleSections.has(section) && !document.hidden && !reducedMotion.matches);
        });
    }
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) visibleSections.add(entry.target);
            else visibleSections.delete(entry.target);
        });
        updateMotion();
    });
    sections.forEach(section => observer.observe(section));
    document.addEventListener('visibilitychange', updateMotion);
    reducedMotion.addEventListener('change', updateMotion);
}
