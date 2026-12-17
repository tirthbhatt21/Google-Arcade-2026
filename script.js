const track = document.querySelector(".scroller-track");

track.innerHTML += track.innerHTML;

(function () {
    "use strict";

    /* =========================================
       DIWALI FIREWORKS & GLOWING DUST SYSTEM
    ========================================= */

    const canvas = document.getElementById("diwaliCanvas");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let fireworks = [];
    let rockets = [];
    let dustParticles = [];
    let sideConfetti = [];

    let animationId = null;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    /* =========================================
       CANVAS SIZE
    ========================================= */

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;

        canvas.style.width = window.innerWidth + "px";
        canvas.style.height = window.innerHeight + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();

    /* =========================================
       FIREWORK COLORS
    ========================================= */

    const colors = [
        "#4285F4",
        "#EA4335",
        "#FBBC05",
        "#34A853",
        "#FF6D00",
        "#FF4081",
        "#AB47BC",
        "#00E5FF",
        "#FFD700"
    ];

    function randomColor() {
        return colors[
            Math.floor(Math.random() * colors.length)
        ];
    }

    /* =========================================
       FIREWORK PARTICLE
    ========================================= */

    class FireworkParticle {

        constructor(x, y, color, speedMultiplier = 1) {

            this.x = x;
            this.y = y;
            this.color = color;

            const angle = Math.random() * Math.PI * 2;

            const speed =
                (Math.random() * 7 + 2) * speedMultiplier;

            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;

            this.alpha = 1;
            this.decay = Math.random() * 0.012 + 0.009;
            this.gravity = 0.045;
            this.friction = 0.985;
            this.size = Math.random() * 2 + 1.5;

            this.history = [];
        }

        update() {

            this.history.push({
                x: this.x,
                y: this.y
            });

            if (this.history.length > 5) {
                this.history.shift();
            }

            this.x += this.vx;
            this.y += this.vy;

            this.vy += this.gravity;

            this.vx *= this.friction;
            this.vy *= this.friction;

            this.alpha -= this.decay;
        }

        draw() {

            ctx.save();

            ctx.globalAlpha = Math.max(0, this.alpha);

            if (this.history.length > 0) {

                const previous = this.history[0];

                ctx.beginPath();
                ctx.moveTo(previous.x, previous.y);
                ctx.lineTo(this.x, this.y);

                ctx.strokeStyle = this.color;
                ctx.lineWidth = this.size;
                ctx.lineCap = "round";

                ctx.shadowBlur = 12;
                ctx.shadowColor = this.color;

                ctx.stroke();
            }

            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y,
                this.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = this.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;

            ctx.fill();

            ctx.restore();
        }
    }

    /* =========================================
       ROCKET SYSTEM
    ========================================= */

    class Rocket {

        constructor(targetX, targetY) {

            this.x = Math.random() * window.innerWidth;
            this.y = window.innerHeight + 10;

            this.targetX = targetX;
            this.targetY = targetY;

            this.vx = (targetX - this.x) * 0.025;
            this.vy = -(Math.random() * 3 + 8);

            this.color = randomColor();
            this.alpha = 1;
            this.exploded = false;

            this.trail = [];
        }

        update() {

            this.trail.push({
                x: this.x,
                y: this.y
            });

            if (this.trail.length > 8) {
                this.trail.shift();
            }

            this.x += this.vx;
            this.y += this.vy;

            this.vy += 0.025;

            if (
                this.y <= this.targetY ||
                this.vy >= 0
            ) {

                this.exploded = true;

                triggerFirework(
                    this.x,
                    this.y,
                    this.color,
                    65
                );
            }
        }

        draw() {

            ctx.save();

            ctx.globalAlpha = this.alpha;

            for (let i = 0; i < this.trail.length; i++) {

                const point = this.trail[i];

                ctx.beginPath();

                ctx.arc(
                    point.x,
                    point.y,
                    2.5 * (i / this.trail.length),
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle = this.color;
                ctx.globalAlpha = i / this.trail.length;

                ctx.fill();
            }

            ctx.globalAlpha = 1;

            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y,
                3,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#FFFFFF";
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;

            ctx.fill();

            ctx.restore();
        }
    }

    /* =========================================
       FLOATING GOLDEN DUST
    ========================================= */

    class DustParticle {

        constructor() {

            this.x = Math.random() * window.innerWidth;
            this.y = Math.random() * window.innerHeight;

            this.size = Math.random() * 2 + 0.5;

            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = -(Math.random() * 0.5 + 0.1);

            this.alpha = Math.random() * 0.6 + 0.2;

            this.color = Math.random() > 0.5
                ? "#FFD700"
                : "#FFA726";
        }

        update() {

            this.x += this.vx;
            this.y += this.vy;

            if (this.y < -10) {

                this.y = window.innerHeight + 10;
                this.x = Math.random() * window.innerWidth;
            }

            if (
                this.x < 0 ||
                this.x > window.innerWidth
            ) {
                this.vx *= -1;
            }
        }

        draw() {

            ctx.save();

            ctx.globalAlpha = this.alpha;

            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y,
                this.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;

            ctx.fill();

            ctx.restore();
        }
    }

    /* =========================================
       LEFT & RIGHT SIDE CONFETTI
    ========================================= */

    class SideConfetti {

        constructor(side) {

            this.side = side;

            this.reset(true);
        }

        reset(initial = false) {

            const width = window.innerWidth;
            const height = window.innerHeight;

            if (this.side === "left") {

                this.x = Math.random() * width * 0.16;

            } else {

                this.x = width * 0.84 +
                    Math.random() * width * 0.16;
            }

            this.y = initial
                ? Math.random() * height
                : -20;

            this.size = Math.random() * 7 + 3;

            this.speedY = Math.random() * 2 + 1;

            this.speedX = (Math.random() - 0.5) * 1.5;

            this.rotation = Math.random() * 360;

            this.rotationSpeed = Math.random() * 6 - 3;

            this.color = randomColor();

            this.opacity = Math.random() * 0.5 + 0.5;

            this.swing = Math.random() * 0.8 + 0.2;
        }

        update() {

            this.y += this.speedY;

            this.x += this.speedX;

            this.rotation += this.rotationSpeed;

            this.x += Math.sin(this.y * 0.015) * this.swing;

            if (this.y > window.innerHeight + 20) {
                this.reset();
            }

            const width = window.innerWidth;

            if (this.side === "left") {

                this.x = Math.max(
                    0,
                    Math.min(this.x, width * 0.19)
                );

            } else {

                this.x = Math.max(
                    width * 0.81,
                    Math.min(this.x, width)
                );
            }
        }

        draw() {

            ctx.save();

            ctx.globalAlpha = this.opacity;

            ctx.translate(this.x, this.y);

            ctx.rotate(this.rotation * Math.PI / 180);

            ctx.fillStyle = this.color;

            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;

            ctx.fillRect(
                -this.size / 2,
                -this.size / 2,
                this.size,
                this.size * 1.5
            );

            ctx.restore();
        }
    }

    /* =========================================
       INITIALIZE FLOATING DUST
    ========================================= */

    for (let i = 0; i < 75; i++) {

        dustParticles.push(
            new DustParticle()
        );
    }

    /* =========================================
       INITIALIZE SIDE CONFETTI
    ========================================= */

    if (!reducedMotion.matches) {

        for (let i = 0; i < 45; i++) {

            sideConfetti.push(
                new SideConfetti("left")
            );

            sideConfetti.push(
                new SideConfetti("right")
            );
        }
    }

    /* =========================================
       FIREWORK EXPLOSION
    ========================================= */

    function triggerFirework(
        x,
        y,
        color = randomColor(),
        particleCount = 45
    ) {

        if (reducedMotion.matches) return;

        for (let i = 0; i < particleCount; i++) {

            fireworks.push(
                new FireworkParticle(
                    x,
                    y,
                    color
                )
            );
        }
    }

    /* =========================================
       CREATE ROCKET
    ========================================= */

    function launchRocket() {

        if (reducedMotion.matches) return;

        const targetX =
            Math.random() * window.innerWidth * 0.8 +
            window.innerWidth * 0.1;

        const targetY =
            Math.random() * window.innerHeight * 0.45 +
            window.innerHeight * 0.1;

        rockets.push(
            new Rocket(targetX, targetY)
        );
    }

    /* =========================================
       CLICK / TOUCH FIREWORKS
    ========================================= */

    function handleInteraction(event) {

        if (reducedMotion.matches) return;

        const x = event.clientX;
        const y = event.clientY;

        triggerFirework(
            x,
            y,
            randomColor(),
            50
        );
    }

    window.addEventListener(
        "click",
        handleInteraction
    );

    /* =========================================
       ANIMATION LOOP
    ========================================= */

    function animate(timestamp) {

        if (document.hidden) {

            animationId = null;

            return;
        }

        ctx.clearRect(
            0,
            0,
            window.innerWidth,
            window.innerHeight
        );

        /* Floating golden dust */

        for (let i = 0; i < dustParticles.length; i++) {

            dustParticles[i].update();
            dustParticles[i].draw();
        }

        /* Left and right confetti */

        for (let i = 0; i < sideConfetti.length; i++) {

            sideConfetti[i].update();
            sideConfetti[i].draw();
        }

        /* Rockets */

        for (let i = rockets.length - 1; i >= 0; i--) {

            const rocket = rockets[i];

            rocket.update();
            rocket.draw();

            if (rocket.exploded) {

                rockets.splice(i, 1);
            }
        }

        /* Firework particles */

        for (let i = fireworks.length - 1; i >= 0; i--) {

            const particle = fireworks[i];

            particle.update();
            particle.draw();

            if (particle.alpha <= 0) {

                fireworks.splice(i, 1);
            }
        }

        animationId = requestAnimationFrame(animate);
    }

    /* =========================================
       START / STOP ANIMATION
    ========================================= */

    function startAnimation() {

        if (
            animationId === null &&
            !document.hidden
        ) {

            animationId = requestAnimationFrame(animate);
        }
    }

    function stopAnimation() {

        if (animationId !== null) {

            cancelAnimationFrame(animationId);

            animationId = null;
        }
    }

    document.addEventListener(
        "visibilitychange",
        function () {

            if (document.hidden) {

                stopAnimation();

            } else {

                startAnimation();
            }
        }
    );

    startAnimation();

})();





const prizeOpen = document.getElementById("prizeOpen");
const prizeClose = document.getElementById("prizeClose");

const prizeSidebar = document.getElementById("prizeSidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");


function openPrizeSidebar(e) {

    e.preventDefault();

    prizeSidebar.classList.add("active");
    sidebarOverlay.classList.add("active");

    document.body.style.overflow = "hidden";

}


function closePrizeSidebar() {

    prizeSidebar.classList.remove("active");
    sidebarOverlay.classList.remove("active");

    document.body.style.overflow = "";

}


prizeOpen.addEventListener("click", openPrizeSidebar);

prizeClose.addEventListener("click", closePrizeSidebar);

sidebarOverlay.addEventListener("click", closePrizeSidebar);


document.addEventListener("keydown", function(e) {

    if (e.key === "Escape") {
        closePrizeSidebar();
    }

});
