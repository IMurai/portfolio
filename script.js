const revealElements = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    obs.unobserve(entry.target); // animasi jalan sekali
                }
            });
        },
        {
            threshold: 0.15, 
            rootMargin: "0px 0px -40px 0px"
        }
    );

    revealElements.forEach((el) => observer.observe(el));

const statNumbers = document.querySelectorAll(".stat-count");
const statTargets = [];

statNumbers.forEach((stat) => {
    statTargets.push({ element: stat, target: parseInt(stat.textContent, 10) });
    stat.textContent = "0";
});

if (statTargets.length > 0) {
    function animateStatNumber(element, target, duration) {
        const startTime = performance.now();

        function update(currentTime) {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3); // ease-out cubic

            element.textContent = Math.round(target * easedProgress);

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    const statsObserver = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    statTargets.forEach(({ element, target }) => {
                        animateStatNumber(element, target, 1500);
                    });

                    obs.unobserve(entry.target); // animasi jalan sekali
                }
            });
        },
        {
            threshold: 0.15,
            rootMargin: "0px 0px -40px 0px"
        }
    );

    statsObserver.observe(document.querySelector(".stats-container"));
}

const serviceItems = document.querySelectorAll(".service-item");

serviceItems.forEach((item) => {
    const toggle = item.querySelector(".service-toggle");

    toggle.addEventListener("click", () => {
        if (item.classList.contains("is-open")) {
            return;
        }

        serviceItems.forEach((otherItem) => otherItem.classList.remove("is-open"));
        item.classList.add("is-open");
    });
});

const introOverlay = document.querySelector(".intro-overlay");
const introWord = document.querySelector(".intro-word");
const introCurvePath = document.querySelector(".intro-curve-path");

if (introOverlay && sessionStorage.getItem("introSeen") === null) {
    sessionStorage.setItem("introSeen", "true");

    const greetings = [
        "Hello", "Bonjour", "Hola", "Ciao", "Olá",
        "Hallo", "こんにちは", "안녕하세요", "你好", "مرحبا", "Привет",
    ];

    const curveWidth = document.documentElement.clientWidth;
    const curveHeight = window.innerHeight;
    const curveBulge = `M0 0 L${curveWidth} 0 L${curveWidth} ${curveHeight} Q${curveWidth / 2} ${curveHeight + 300} 0 ${curveHeight} L0 0`;
    const curveFlat = `M0 0 L${curveWidth} 0 L${curveWidth} ${curveHeight} Q${curveWidth / 2} ${curveHeight} 0 ${curveHeight} L0 0`;

    let greetingIndex = 0;

    function finishIntro() {
        introOverlay.classList.add("is-hidden");
        document.body.style.overflow = "";

        if (introCurvePath && CSS.supports("d", 'path("M0 0")')) {
            introCurvePath.style.transition = "d 0.7s cubic-bezier(0.76, 0, 0.24, 1) 0.2s";
            introCurvePath.style.d = `path("${curveFlat}")`;
        }

        setTimeout(() => {
            introOverlay.style.display = "none";
        }, 1100);
    }

    function showNextGreeting() {
        greetingIndex += 1;
        introWord.textContent = greetings[greetingIndex];

        if (greetingIndex === greetings.length - 1) {
            setTimeout(finishIntro, 1000);
            return;
        }

        setTimeout(showNextGreeting, 150);
    }

    document.body.style.overflow = "hidden";

    setTimeout(showNextGreeting, 1000);

    if (introCurvePath) {
        introCurvePath.setAttribute("d", curveBulge);
    }
} else if (introOverlay) {
    introOverlay.style.display = "none";
}