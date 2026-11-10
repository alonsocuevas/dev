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

const carousel = document.querySelector('#projects-carousel');
const carouselCards = carousel ? Array.from(carousel.children) : [];
const previousProjectButton = document.querySelector('[data-carousel-previous]');
const nextProjectButton = document.querySelector('[data-carousel-next]');
const autoplayButton = document.querySelector('[data-carousel-autoplay]');
let currentProjectIndex = 0;
let fallbackAutoplayTimer;
let userPausedAutoplay = prefersReducedMotion;
let pointerPausedAutoplay = false;

const getOwlCarousel = () => window.jQuery?.(carousel).data('owl.carousel');

const moveFallbackCarousel = (direction) => {
    currentProjectIndex = (currentProjectIndex + direction + carouselCards.length) % carouselCards.length;
    carousel.scrollTo({
        left: carouselCards[currentProjectIndex].offsetLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
};

const syncCarouselAutoplay = () => {
    const shouldPlay = !userPausedAutoplay && !pointerPausedAutoplay && !prefersReducedMotion;
    const owlCarousel = getOwlCarousel();

    if (autoplayButton) {
        autoplayButton.setAttribute('aria-pressed', String(!shouldPlay));
        autoplayButton.setAttribute('aria-label', shouldPlay ? 'Pausar reproducción' : 'Reanudar reproducción');
        autoplayButton.title = shouldPlay ? 'Pausar reproducción' : 'Reanudar reproducción';
        autoplayButton.querySelector('i')?.classList.toggle('fa-pause', shouldPlay);
        autoplayButton.querySelector('i')?.classList.toggle('fa-play', !shouldPlay);
    }

    if (owlCarousel) {
        window.jQuery(carousel).trigger(shouldPlay ? 'play.owl.autoplay' : 'stop.owl.autoplay');
        return;
    }

    window.clearInterval(fallbackAutoplayTimer);
    if (shouldPlay && carouselCards.length > 1) {
        fallbackAutoplayTimer = window.setInterval(() => moveFallbackCarousel(1), 2000);
    }
};

if (carousel && window.jQuery?.fn?.owlCarousel) {
    window.jQuery(carousel).owlCarousel({
        margin: 20,
        loop: true,
        autoplay: false,
        autoplayTimeout: 2000,
        autoplayHoverPause: true,
        responsive: {
            0: { items: 1, nav: false },
            600: { items: 2, nav: false },
            1000: { items: 3, nav: false },
            1600: { items: 4, nav: false }
        }
    });
} else if (carousel && carouselCards.length > 1) {
    carousel.addEventListener('scroll', () => {
        const carouselLeft = carousel.getBoundingClientRect().left;
        currentProjectIndex = carouselCards.reduce((nearestIndex, card, index) => {
            const nearestDistance = Math.abs(carouselCards[nearestIndex].getBoundingClientRect().left - carouselLeft);
            const distance = Math.abs(card.getBoundingClientRect().left - carouselLeft);
            return distance < nearestDistance ? index : nearestIndex;
        }, 0);
    }, {passive: true});

    carousel.addEventListener('mouseenter', () => {
        pointerPausedAutoplay = true;
        syncCarouselAutoplay();
    });
    carousel.addEventListener('mouseleave', () => {
        pointerPausedAutoplay = false;
        syncCarouselAutoplay();
    });
    carousel.addEventListener('touchstart', () => {
        pointerPausedAutoplay = true;
        syncCarouselAutoplay();
    }, {passive: true});
    carousel.addEventListener('touchend', () => {
        pointerPausedAutoplay = false;
        syncCarouselAutoplay();
    }, {passive: true});
}

previousProjectButton?.addEventListener('click', () => {
    userPausedAutoplay = true;
    const owlCarousel = getOwlCarousel();
    if (owlCarousel) {
        owlCarousel.prev();
    } else if (carouselCards.length > 1) {
        moveFallbackCarousel(-1);
    }
    syncCarouselAutoplay();
});

nextProjectButton?.addEventListener('click', () => {
    userPausedAutoplay = true;
    const owlCarousel = getOwlCarousel();
    if (owlCarousel) {
        owlCarousel.next();
    } else if (carouselCards.length > 1) {
        moveFallbackCarousel(1);
    }
    syncCarouselAutoplay();
});

autoplayButton?.addEventListener('click', () => {
    userPausedAutoplay = !userPausedAutoplay;
    syncCarouselAutoplay();
});

syncCarouselAutoplay();

const emailjsPublicKey = "0rIaZMnZh69BFi4g6";

const form = document.getElementById("contact-form");
const submitButton = document.getElementById("submit-btn");
const message = document.getElementById("message");

form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    window.trackPortfolioAction?.("Enviar correo");

    if (!window.emailjs) {
        message.className = "message error";
        message.textContent = "El servicio de correo no está disponible. Inténtalo más tarde.";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Enviando...";
    message.className = "message";
    message.textContent = "";

    const data = Object.fromEntries(new FormData(form));

    try {
        window.emailjs.init(emailjsPublicKey);
        await window.emailjs.send("service_j1kx5x9", "template_2z54hdq", {
            to_email: "alonsocuevaspizarro@gmail.com",
            from_name: data.nombre,
            from_email: data.email,
            reply_to: data.email,
            subject: data.asunto,
            message: data.mensaje
        });

        form.reset();
        message.className = "message success";
        message.textContent = "Mensaje enviado. Te responderé pronto.";
    } catch (error) {
        message.className = "message error";
        const status = error?.status ? ` (${error.status})` : "";
        const details = error?.text || error?.message || "Error desconocido";
        message.textContent = `No se pudo enviar el mensaje${status}: ${details}`;
        console.error("Error al enviar el formulario:", error);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Enviar correo";
    }
});