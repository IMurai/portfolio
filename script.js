const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Scroll reveal */

const revealElements = document.querySelectorAll(".reveal");

if (revealElements.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach((element) => element.classList.add("is-visible"));
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.15,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        revealElements.forEach((element) => revealObserver.observe(element));
    }
}

/* Mobile menu */

const navToggle = document.querySelector(".nav-toggle");
const siteMenu = document.querySelector("#site-menu");

if (navToggle && siteMenu) {
    const pageRegions = document.querySelectorAll("main, footer");

    const setMenuState = (isOpen) => {
        navToggle.setAttribute("aria-expanded", String(isOpen));
        navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
        siteMenu.classList.toggle("is-open", isOpen);
        document.body.classList.toggle("menu-open", isOpen);

        pageRegions.forEach((region) => {
            region.inert = isOpen;
        });
    };

    navToggle.addEventListener("click", () => {
        setMenuState(navToggle.getAttribute("aria-expanded") !== "true");
    });

    siteMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
            setMenuState(false);
            navToggle.focus();
        }
    });

    document.addEventListener("click", (event) => {
        if (
            navToggle.getAttribute("aria-expanded") === "true" &&
            !event.target.closest("header")
        ) {
            setMenuState(false);
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            setMenuState(false);
        }
    });
}

/* Stat counters */

const statNumbers = document.querySelectorAll(".stat-count");
const statsContainer = document.querySelector(".stats-container");

if (statNumbers.length > 0 && statsContainer) {
    const statTargets = Array.from(statNumbers).map((element) => {
        const target = parseInt(element.textContent, 10);
        element.textContent = "0";
        return { element, target };
    });

    const animateStatNumber = (element, target, duration) => {
        const startTime = performance.now();

        const update = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            element.textContent = String(Math.round(target * easedProgress));

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        };

        requestAnimationFrame(update);
    };

    if (prefersReducedMotion) {
        statTargets.forEach(({ element, target }) => {
            element.textContent = String(target);
        });
    } else {
        const statsObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        statTargets.forEach(({ element, target }) => {
                            animateStatNumber(element, target, 1500);
                        });
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.15,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        statsObserver.observe(statsContainer);
    }
}

/* Intro overlay */

const introOverlay = document.querySelector(".intro-overlay");
const introWord = document.querySelector(".intro-word");
const introCurvePath = document.querySelector(".intro-curve-path");

const hasSeenIntro = () => {
    try {
        return sessionStorage.getItem("introSeen") !== null;
    } catch (error) {
        return false;
    }
};

const markIntroSeen = () => {
    try {
        sessionStorage.setItem("introSeen", "true");
    } catch (error) {
        /* storage can be blocked; the intro then runs again next visit */
    }
};

if (introOverlay && !hasSeenIntro()) {
    markIntroSeen();

    const greetings = [
        "Hello", "Bonjour", "Hola", "Ciao", "Olá",
        "Hallo", "こんにちは", "안녕하세요", "你好", "مرحبا", "Привет",
    ];

    const curveWidth = document.documentElement.clientWidth;
    const curveHeight = window.innerHeight;
    const curveBulge = `M0 0 L${curveWidth} 0 L${curveWidth} ${curveHeight} Q${curveWidth / 2} ${curveHeight + 300} 0 ${curveHeight} L0 0`;
    const curveFlat = `M0 0 L${curveWidth} 0 L${curveWidth} ${curveHeight} Q${curveWidth / 2} ${curveHeight} 0 ${curveHeight} L0 0`;

    let greetingIndex = 0;

    const finishIntro = () => {
        introOverlay.classList.add("is-hidden");
        document.body.style.overflow = "";

        if (introCurvePath && CSS.supports("d", 'path("M0 0")')) {
            introCurvePath.style.transition = "d 0.7s cubic-bezier(0.76, 0, 0.24, 1) 0.2s";
            introCurvePath.style.d = `path("${curveFlat}")`;
        }

        setTimeout(() => {
            introOverlay.style.display = "none";
        }, 1100);
    };

    if (prefersReducedMotion) {
        introOverlay.style.display = "none";
        document.body.style.overflow = "";
    } else {
        const showNextGreeting = () => {
            greetingIndex += 1;
            introWord.textContent = greetings[greetingIndex];

            if (greetingIndex === greetings.length - 1) {
                setTimeout(finishIntro, 1000);
                return;
            }

            setTimeout(showNextGreeting, 150);
        };

        document.body.style.overflow = "hidden";

        setTimeout(showNextGreeting, 1000);

        if (introCurvePath) {
            introCurvePath.setAttribute("d", curveBulge);
        }
    }
} else if (introOverlay) {
    introOverlay.style.display = "none";
}
