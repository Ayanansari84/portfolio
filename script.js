// 1. Typing Animation
const roles = [
    "Python Developer",
    "Front-End Web Developer",
    "Data Science Enthusiast",
    "BCA Student"
];

let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typingEl = document.getElementById("typing");

function runTyping() {
    if (!typingEl) return;
    const current = roles[roleIndex];

    if (!isDeleting) {
        typingEl.textContent = current.substring(0, charIndex++);
        if (charIndex > current.length) {
            isDeleting = true;
            setTimeout(runTyping, 1300);
            return;
        }
    } else {
        typingEl.textContent = current.substring(0, charIndex--);
        if (charIndex < 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            charIndex = 0;
        }
    }

    setTimeout(runTyping, isDeleting ? 55 : 105);
}

runTyping();

// 2. Theme Toggle (Dark / Light) + Three.js color sync hook
const themeBtn = document.getElementById("theme-btn");
let updateSceneTheme = () => {};

function applyTheme(isLight) {
    document.body.classList.toggle("light", isLight);
    if (themeBtn) {
        themeBtn.innerHTML = isLight
            ? '<i class="fa-solid fa-sun"></i>'
            : '<i class="fa-solid fa-moon"></i>';
    }
    localStorage.setItem("portfolio-theme", isLight ? "light" : "dark");
    updateSceneTheme(isLight);
}

const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "light") {
    applyTheme(true);
}

if (themeBtn) {
    themeBtn.addEventListener("click", () => {
        applyTheme(!document.body.classList.contains("light"));
    });
}

// 3. Mobile Navigation Drawer
const menuBtn = document.getElementById("menu-btn");
const navMenu = document.getElementById("nav-menu");
const navLinks = document.querySelectorAll(".nav-link");

if (menuBtn && navMenu) {
    menuBtn.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
        menuBtn.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("open");
            menuBtn.setAttribute("aria-expanded", "false");
            menuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        });
    });
}

// 4. Scroll Progress & Active Section Highlight
const scrollProgress = document.getElementById("scroll-progress");
const sections = document.querySelectorAll("main section[id]");

function onScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    if (scrollProgress) {
        scrollProgress.style.width = `${Math.min(100, Math.max(0, scrolled))}%`;
    }

    const scrollPos = window.scrollY + 180;
    sections.forEach((sec) => {
        const top = sec.offsetTop;
        const height = sec.offsetHeight;
        const id = sec.getAttribute("id");
        if (scrollPos >= top && scrollPos < top + height) {
            navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
        }
    });
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// 5. Scroll Reveal Observer
const revealEls = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.14 }
);

revealEls.forEach((el) => revealObserver.observe(el));

// 6. Interactive 3D Tilt & Specular Glare for Cards
const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (supportsHover) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
        const glare = card.querySelector(".tilt-glare");
        const maxTilt = 11;

        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            const rotateY = (x - 0.5) * (maxTilt * 2);
            const rotateX = (0.5 - y) * (maxTilt * 2);

            card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;

            if (glare) {
                glare.style.background = `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, var(--glare), transparent 65%)`;
            }
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
        });
    });

    // Interactive 3D Hero Stage
    const heroStage = document.getElementById("hero-3d-card");
    const heroSection = document.getElementById("home");

    if (heroStage && heroSection) {
        heroSection.addEventListener("mousemove", (e) => {
            const rect = heroSection.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            heroStage.style.transform = `rotateY(${(x * 22).toFixed(2)}deg) rotateX(${(-y * 18).toFixed(2)}deg)`;
        });

        heroSection.addEventListener("mouseleave", () => {
            heroStage.style.transform = "rotateY(0deg) rotateX(0deg)";
        });
    }
}

// 7. Copy to Clipboard + Toast Notification
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
        const value = btn.getAttribute("data-copy");
        try {
            await navigator.clipboard.writeText(value);
            showToast(`Copied: ${value}`);
        } catch {
            showToast(`Contact: ${value}`);
        }
    });
});

// 8. Three.js Real-time 3D WebGL Background Scene
(function init3DScene() {
    const canvas = document.getElementById("bg-3d");
    if (!canvas || typeof THREE === "undefined") return;

    try {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        camera.position.z = 28;

        const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);

        // Starfield Particles
        const particleCount = 750;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 90;
            positions[i + 1] = (Math.random() - 0.5) * 90;
            positions[i + 2] = (Math.random() - 0.5) * 70;
        }

        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const particleMat = new THREE.PointsMaterial({
            color: 0x38bdf8,
            size: 0.24,
            transparent: true,
            opacity: 0.75
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        // Wireframe 3D Geometric Shapes
        const icoGeo = new THREE.IcosahedronGeometry(7.2, 1);
        const icoMat = new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            wireframe: true,
            transparent: true,
            opacity: 0.2
        });
        const icosahedron = new THREE.Mesh(icoGeo, icoMat);
        icosahedron.position.set(14, 3, -8);
        scene.add(icosahedron);

        const torusGeo = new THREE.TorusKnotGeometry(4.2, 1.1, 80, 14);
        const torusMat = new THREE.MeshBasicMaterial({
            color: 0x818cf8,
            wireframe: true,
            transparent: true,
            opacity: 0.16
        });
        const torusKnot = new THREE.Mesh(torusGeo, torusMat);
        torusKnot.position.set(-15, -7, -12);
        scene.add(torusKnot);

        const octGeo = new THREE.OctahedronGeometry(3.2, 0);
        const octMat = new THREE.MeshBasicMaterial({
            color: 0x22d3ee,
            wireframe: true,
            transparent: true,
            opacity: 0.22
        });
        const octahedron = new THREE.Mesh(octGeo, octMat);
        octahedron.position.set(-10, 11, -14);
        scene.add(octahedron);

        // Sync 3D colors with Dark / Light theme
        updateSceneTheme = (isLight) => {
            particleMat.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
            particleMat.opacity = isLight ? 0.55 : 0.75;
            icoMat.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
            icoMat.opacity = isLight ? 0.22 : 0.2;
            torusMat.color.setHex(isLight ? 0x4f46e5 : 0x818cf8);
            torusMat.opacity = isLight ? 0.18 : 0.16;
            octMat.color.setHex(isLight ? 0x0ea5e9 : 0x22d3ee);
        };
        updateSceneTheme(document.body.classList.contains("light"));

        let mouseX = 0;
        let mouseY = 0;
        window.addEventListener(
            "mousemove",
            (e) => {
                mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
                mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
            },
            { passive: true }
        );

        window.addEventListener("resize", () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            if (!reducedMotion) {
                icosahedron.rotation.x = t * 0.14;
                icosahedron.rotation.y = t * 0.2;

                torusKnot.rotation.x = t * 0.18;
                torusKnot.rotation.y = -t * 0.15;

                octahedron.rotation.y = t * 0.25;
                octahedron.position.y = 11 + Math.sin(t * 0.9) * 1.4;

                particles.rotation.y = t * 0.025;
                particles.rotation.x = t * 0.01;
            }

            const scrollFactor = window.scrollY * 0.006;
            camera.position.x += (mouseX * 2.5 - camera.position.x) * 0.04;
            camera.position.y += (-mouseY * 2.0 - scrollFactor - camera.position.y) * 0.04;
            camera.lookAt(0, -scrollFactor * 0.4, 0);

            renderer.render(scene, camera);
        }

        animate();
    } catch {
        // Gracefully fall back to CSS 3D & ambient glows if WebGL is unavailable
    }
})();
