const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const navbar = document.querySelector('.navbar');
const scrollUpButton = document.querySelector('.scroll-up-btn');
const menu = document.querySelector('.navbar .menu');
const menuToggle = document.querySelector('.menu-toggle');

window.addEventListener('scroll', () => {
    navbar?.classList.toggle('sticky', window.scrollY > 20);
    scrollUpButton?.classList.toggle('show', window.scrollY > 500);
});

scrollUpButton?.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
});

menuToggle?.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
    menuToggle.setAttribute('aria-label', isExpanded ? 'Abrir menú' : 'Cerrar menú');
    menu?.classList.toggle('active', !isExpanded);
    menuToggle.querySelector('i')?.classList.toggle('active', !isExpanded);
});

menu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
        menu.classList.remove('active');
        menuToggle?.setAttribute('aria-expanded', 'false');
        menuToggle?.setAttribute('aria-label', 'Abrir menú');
        menuToggle?.querySelector('i')?.classList.remove('active');
    });
});

const typingTargets = document.querySelectorAll('[data-typing-text]');

const typeText = (element) => {
    const text = element.dataset.typingText;
    let characterCount = 0;

    const typeNextCharacter = () => {
        characterCount += 1;
        element.textContent = text.slice(0, characterCount);

        if (characterCount < text.length) {
            window.setTimeout(typeNextCharacter, 100);
        }
    };

    typeNextCharacter();
};

if (prefersReducedMotion) {
    typingTargets.forEach((element) => {
        element.textContent = element.dataset.typingText;
    });
} else {
    typingTargets.forEach(typeText);
}

