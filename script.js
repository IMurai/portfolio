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