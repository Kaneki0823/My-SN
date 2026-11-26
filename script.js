
/* =========================================
   FOR RAIN — MAIN JAVASCRIPT
   Made with love by Kei
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ELEMENTS
    // =====================================

    const introScreen = document.getElementById("introScreen");
    const startButton = document.getElementById("startButton");
    const mainContent = document.getElementById("mainContent");

    const backgroundMusic = document.getElementById("backgroundMusic");
    const musicControl = document.getElementById("musicControl");
    const musicLabel = document.getElementById("musicLabel");

    const floatingPetals = document.getElementById("floatingPetals");

    const flowerField = document.getElementById("flowerField");

    const starCanvas = document.getElementById("starCanvas");
    const starMessage = document.getElementById("starMessage");
    const replayStars = document.getElementById("replayStars");

    // =====================================
    // SETTINGS
    // =====================================

    const SETTINGS = {
        petalInterval: 1400,
        maxPetals: 12,
        starCount: 1000,
        starFormationDuration: 4500
    };

    let websiteOpened = false;
    let musicPlaying = false;
    let starAnimationStarted = false;

    // =====================================
    // OPENING EXPERIENCE
    // =====================================

    startButton.addEventListener("click", () => {

        if (websiteOpened) return;

        websiteOpened = true;

        introScreen.classList.add("hide");

        mainContent.classList.add("visible");

        document.body.style.overflowX = "hidden";

        // Start ambient music after her interaction.
        playMusic();

        // Start floating petals.
        startPetals();

        // Trigger initial animations.
        setTimeout(() => {
            observeElements();
        }, 300);

        // Remove the opening screen after transition.
        setTimeout(() => {
            introScreen.style.display = "none";
        }, 1400);

    });


    // =====================================
    // BACKGROUND MUSIC
    // =====================================

    async function playMusic() {

        if (!backgroundMusic.getAttribute("src")) {
            return;
        }

        try {

            await backgroundMusic.play();

            musicPlaying = true;

            updateMusicButton();

        } catch (error) {

            musicPlaying = false;

            updateMusicButton();

        }

    }

    function pauseMusic() {

        backgroundMusic.pause();

        musicPlaying = false;

        updateMusicButton();

    }

    function updateMusicButton() {

        if (musicPlaying) {

            musicControl.classList.add("playing");
            musicLabel.textContent = "Music on";

        } else {

            musicControl.classList.remove("playing");
            musicLabel.textContent = "Music off";

        }

    }

    musicControl.addEventListener("click", async () => {

        if (musicPlaying) {

            pauseMusic();

        } else {

            await playMusic();

        }

    });


    // =====================================
    // FLOATING PETALS
    // =====================================

    let petalTimer = null;

    function createPetal() {

        const existingPetals =
            floatingPetals.querySelectorAll(".floating-petal");

        if (existingPetals.length >= SETTINGS.maxPetals) {
            return;
        }

        const petal = document.createElement("div");

        petal.className = "floating-petal";

        const symbols = ["✿", "❀", "✧", "·"];

        const symbol = symbols[
            Math.floor(Math.random() * symbols.length)
        ];

        const size = 10 + Math.random() * 12;

        const duration = 12 + Math.random() * 12;

        const horizontalPosition = Math.random() * 100;

        petal.textContent = symbol;

        petal.style.left = horizontalPosition + "%";

        petal.style.fontSize = size + "px";

        petal.style.animationDuration = duration + "s";

        petal.style.opacity = 0.3 + Math.random() * 0.5;

        floatingPetals.appendChild(petal);

        setTimeout(() => {

            petal.remove();

        }, duration * 1000);

    }

    function startPetals() {

        if (petalTimer) return;

        createPetal();

        petalTimer = setInterval(
            createPetal,
            SETTINGS.petalInterval
        );

    }


    // =====================================
    // SCROLL REVEAL
    // =====================================

    let revealObserver;

    function observeElements() {

        const revealElements =
            document.querySelectorAll(".reveal");

        if ("IntersectionObserver" in window) {

            revealObserver = new IntersectionObserver(
                (entries, observer) => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            entry.target.classList.add("active");

                            observer.unobserve(entry.target);

                        }

                    });

                },
                {
                    threshold: 0.12,
                    rootMargin: "0px 0px -35px 0px"
                }
            );

            revealElements.forEach(element => {

                revealObserver.observe(element);

            });

        } else {

            revealElements.forEach(element => {

                element.classList.add("active");

            });

        }

    }


    // =====================================
    // FLOWER GARDEN ANIMATION
    // =====================================

    let gardenGrown = false;

    const gardenObserver = new IntersectionObserver(
        (entries) => {

            entries.forEach(entry => {

                if (
                    entry.isIntersecting &&
                    !gardenGrown
                ) {

                    gardenGrown = true;

                    flowerField.classList.add("grow");

                }

            });

        },
        {
            threshold: 0.25
        }
    );

    gardenObserver.observe(flowerField);


    // =====================================
    // THOUSAND STARS HEART ANIMATION
    // =====================================

    const ctx = starCanvas.getContext("2d");

    let canvasWidth = 0;
    let canvasHeight = 0;
    let particles = [];

    let animationFrame = null;
    let animationStart = null;
    let animationHasFinished = false;

    const STAR_COUNT = SETTINGS.starCount;

    // -------------------------------------
    // RESIZE CANVAS
    // -------------------------------------

    function resizeCanvas() {

        const rect = starCanvas.getBoundingClientRect();

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvasWidth = rect.width;
        canvasHeight = rect.height;

        starCanvas.width = Math.round(canvasWidth * dpr);
        starCanvas.height = Math.round(canvasHeight * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    }

    // -------------------------------------
    // RANDOM NUMBER
    // -------------------------------------

    function random(min, max) {

        return Math.random() * (max - min) + min;

    }

    // -------------------------------------
    // HEART SHAPE
    // -------------------------------------

    function getHeartPosition(t, scale) {

        const x =
            16 * Math.pow(Math.sin(t), 3);

        const y =
            13 * Math.cos(t)
            - 5 * Math.cos(2 * t)
            - 2 * Math.cos(3 * t)
            - Math.cos(4 * t);

        return {
            x: x * scale,
            y: -y * scale
        };

    }

    // -------------------------------------
    // CREATE STAR PARTICLES
    // -------------------------------------

    function createParticles() {

        particles = [];

        const scale = Math.min(
            canvasWidth / 37,
            canvasHeight / 31
        ) * 0.90;

        for (let i = 0; i < STAR_COUNT; i++) {

            const t = random(0, Math.PI * 2);

            // Distribute stars throughout the heart.
            const radius = Math.sqrt(Math.random());

            const heart = getHeartPosition(t, scale);

            const targetX =
                canvasWidth / 2 + heart.x * radius;

            const targetY =
                canvasHeight / 2 + heart.y * radius;

            particles.push({

                x: random(0, canvasWidth),
                y: random(0, canvasHeight),

                targetX,
                targetY,

                size: random(0.6, 2.1),

                alpha: random(0.35, 1),

                twinkleSpeed: random(0.001, 0.004),

                phase: random(0, Math.PI * 2),

                drift: random(0.1, 0.8),

                color: Math.random() > 0.88
                    ? "#f4c9ad"
                    : "#fff1d8"

            });

        }

    }

    // -------------------------------------
    // DRAW INDIVIDUAL STAR
    // -------------------------------------

    function drawStar(particle, progress, time) {

        const easedProgress =
            1 - Math.pow(1 - progress, 3);

        const x =
            particle.x +
            (particle.targetX - particle.x) * easedProgress;

        const y =
            particle.y +
            (particle.targetY - particle.y) * easedProgress;

        const twinkle =
            0.55 +
            Math.sin(time * particle.twinkleSpeed * 1000 + particle.phase) * 0.35;

        const alpha =
            particle.alpha * twinkle;

        const size = particle.size;

        // Star glow.
        ctx.beginPath();

        ctx.arc(x, y, size * 3, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(255, 222, 180, ${alpha * 0.12})`;

        ctx.fill();

        // Star center.
        ctx.beginPath();

        ctx.arc(x, y, size, 0, Math.PI * 2);

        ctx.fillStyle = particle.color;

        ctx.globalAlpha = alpha;

        ctx.fill();

        ctx.globalAlpha = 1;

        // Tiny four-point sparkle.
        if (size > 1.5) {

            ctx.beginPath();

            ctx.moveTo(x, y - size * 2.5);
            ctx.lineTo(x, y + size * 2.5);
            ctx.moveTo(x - size * 2.5, y);
            ctx.lineTo(x + size * 2.5, y);

            ctx.strokeStyle = particle.color;

            ctx.globalAlpha = alpha * 0.5;

            ctx.lineWidth = 0.5;

            ctx.stroke();

            ctx.globalAlpha = 1;

        }

    }

    // -------------------------------------
    // ANIMATION LOOP
    // -------------------------------------

    function animateStars(timestamp) {

        if (!animationStart) {

            animationStart = timestamp;

        }

        const elapsed =
            timestamp - animationStart;

        const progress = Math.min(
            elapsed / SETTINGS.starFormationDuration,
            1
        );

        ctx.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        // Small background stars.
        for (let i = 0; i < 35; i++) {

            const x =
                (i * 137.5) % canvasWidth;

            const y =
                (i * 79.3) % canvasHeight;

            const alpha =
                0.15 +
                Math.sin(timestamp * 0.001 + i) * 0.12;

            ctx.beginPath();

            ctx.arc(x, y, 1, 0, Math.PI * 2);

            ctx.fillStyle = `rgba(255,240,220,${alpha})`;

            ctx.fill();

        }

        // Main heart formation.
        particles.forEach(particle => {

            drawStar(
                particle,
                progress,
                timestamp
            );

        });

        // Reveal the message once the heart is formed.
        if (
            progress >= 0.95 &&
            !animationHasFinished
        ) {

            animationHasFinished = true;

            starMessage.classList.add("visible");

        }

        if (progress < 1) {

            animationFrame =
                requestAnimationFrame(animateStars);

        } else {

            animationFrame = null;

        }

    }

    // -------------------------------------
    // START STAR EXPERIENCE
    // -------------------------------------

    function startStarExperience() {

        if (starAnimationStarted) return;

        starAnimationStarted = true;

        resizeCanvas();

        createParticles();

        animationStart = null;

        animationHasFinished = false;

        starMessage.classList.remove("visible");

        if (animationFrame) {

            cancelAnimationFrame(animationFrame);

        }

        animationFrame =
            requestAnimationFrame(animateStars);

    }

    // -------------------------------------
    // OBSERVE STAR SECTION
    // -------------------------------------

    const starsObserver = new IntersectionObserver(
        (entries) => {

            entries.forEach(entry => {

                if (
                    entry.isIntersecting &&
                    !starAnimationStarted
                ) {

                    // Small pause before the stars begin.
                    setTimeout(() => {

                        startStarExperience();

                    }, 500);

                }

            });

        },
        {
            threshold: 0.2
        }
    );

    starsObserver.observe(starCanvas);


    // =====================================
    // REPLAY STAR ANIMATION
    // =====================================

    replayStars.addEventListener("click", () => {

        if (animationFrame) {

            cancelAnimationFrame(animationFrame);

        }

        starAnimationStarted = false;

        animationHasFinished = false;

        animationStart = null;

        starMessage.classList.remove("visible");

        // Clear the previous animation.
        ctx.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        // Start again after a short pause.
        setTimeout(() => {

            starAnimationStarted = true;

            resizeCanvas();

            createParticles();

            animationFrame =
                requestAnimationFrame(animateStars);

        }, 300);

    });


    // =====================================
    // WINDOW RESIZE
    // =====================================

    let resizeTimeout;

    window.addEventListener("resize", () => {

        clearTimeout(resizeTimeout);

        resizeTimeout = setTimeout(() => {

            resizeCanvas();

            // Recalculate the heart only after
            // the original formation has finished.
            if (starAnimationStarted && animationHasFinished) {

                createParticles();

                ctx.clearRect(
                    0,
                    0,
                    canvasWidth,
                    canvasHeight
                );

                particles.forEach(particle => {

                    drawStar(particle, 1, performance.now());

                });

            }

        }, 200);

    });


    // =====================================
    // INITIAL SETUP
    // =====================================

    updateMusicButton();

});
