gsap.registerPlugin(ScrollToPlugin);

// ==================== SCROLL SYSTEM ====================
let scenes = gsap.utils.toArray(".scene");
let currentIndex = 0;
let isAnimating = false;
let touchStartY = 0;
let scrollTimeout = null;
let lastScrollTime = 0;
const SCROLL_COOLDOWN = 600;
const DEBOUNCE_DELAY = 50;

const dots = document.querySelectorAll('.dot');

function loadSavedPosition() {
    const savedIndex = sessionStorage.getItem('currentSlide');
    if (savedIndex !== null) {
        const index = parseInt(savedIndex);
        if (index >= 0 && index < scenes.length) {
            currentIndex = index;
            window.scrollTo(0, scenes[currentIndex].offsetTop);
            updateProgress();
            updateDots(currentIndex);
            animateContent(scenes[currentIndex]);
            return true;
        }
    }
    return false;
}

function saveCurrentPosition() {
    sessionStorage.setItem('currentSlide', currentIndex);
}

function updateProgress() {
    const progress = (currentIndex / (scenes.length - 1)) * 100;
    document.getElementById("myBar").style.width = progress + "%";
}

function updateDots(index) {
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });
}

function goToScene(index) {
    if (scrollTimeout) clearTimeout(scrollTimeout);
    
    const now = Date.now();
    if (now - lastScrollTime < SCROLL_COOLDOWN) return;
    
    if (index >= 0 && index < scenes.length && !isAnimating) {
        isAnimating = true;
        lastScrollTime = now;
        currentIndex = index;
        
        saveCurrentPosition();
        updateProgress();
        updateDots(currentIndex);
        
        gsap.to(window, {
            scrollTo: { y: scenes[currentIndex], autoKill: false },
            duration: 0.6,
            ease: "power2.out",
            onComplete: () => { 
                isAnimating = false;
                preloadAdjacentScenes(currentIndex);
            }
        });
        
        animateContent(scenes[currentIndex]);
    }
}

function preloadAdjacentScenes(index) {
    const nextScene = scenes[index + 1];
    const prevScene = scenes[index - 1];
    if (nextScene) gsap.set(nextScene.querySelector(".content"), { opacity: 1 });
    if (prevScene) gsap.set(prevScene.querySelector(".content"), { opacity: 1 });
}

function handleWheel(e) {
    e.preventDefault();
    if (scrollTimeout) clearTimeout(scrollTimeout);
    
    scrollTimeout = setTimeout(() => {
        if (isAnimating) return;
        goToScene(currentIndex + (e.deltaY > 0 ? 1 : -1));
        scrollTimeout = null;
    }, DEBOUNCE_DELAY);
}

window.addEventListener("wheel", handleWheel, { passive: false });
window.addEventListener("touchstart", (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
window.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (scrollTimeout) clearTimeout(scrollTimeout);
    
    scrollTimeout = setTimeout(() => {
        if (isAnimating) return;
        const diff = touchStartY - e.touches[0].clientY;
        if (Math.abs(diff) > 30) {
            goToScene(currentIndex + (diff > 0 ? 1 : -1));
            touchStartY = e.touches[0].clientY;
        }
        scrollTimeout = null;
    }, DEBOUNCE_DELAY);
}, { passive: false });

window.addEventListener("keydown", (e) => {
    if (scrollTimeout) clearTimeout(scrollTimeout);
    
    scrollTimeout = setTimeout(() => {
        if (isAnimating) return;
        if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); goToScene(currentIndex + 1); }
        else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); goToScene(currentIndex - 1); }
        else if (e.key === "Home") { e.preventDefault(); goToScene(0); }
        else if (e.key === "End") { e.preventDefault(); goToScene(scenes.length - 1); }
        scrollTimeout = null;
    }, DEBOUNCE_DELAY);
});

dots.forEach((dot, index) => dot.addEventListener('click', () => goToScene(index)));

function animateContent(scene) {
    const content = scene.querySelector(".content");
    if (content) {
        gsap.fromTo(content, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
    }
    
    const skillCards = scene.querySelectorAll(".skill-card");
    if (skillCards.length > 0) {
        gsap.fromTo(skillCards, { opacity: 0, y: 15 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.2)" });
    }
    
    const milestoneCards = scene.querySelectorAll(".milestone-card");
    if (milestoneCards.length > 0) {
        gsap.fromTo(milestoneCards, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, stagger: 0.1, duration: 0.5, ease: "elastic.out(1, 0.5)" });
    }
}

// ==================== EFFECT SYSTEM ====================
const effectCanvas = document.getElementById('effectCanvas');
const sunCanvas = document.getElementById('sunCanvas');
const eCtx = effectCanvas.getContext('2d');
const sCtx = sunCanvas.getContext('2d');

let currentEffect = 'rain';
let intensity = 1;
let effectElements = [];
let animationFrame = null;

// Effect toggle panel
const toggleBtn = document.getElementById('effectToggleBtn');
const controls = document.getElementById('effectControls');
const effectBtns = document.querySelectorAll('.effect-btn');
const intensitySlider = document.getElementById('intensitySlider');

toggleBtn.addEventListener('click', () => {
    controls.classList.toggle('show');
});

effectBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        effectBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentEffect = btn.dataset.effect;
        initEffect();
    });
});

intensitySlider.addEventListener('input', (e) => {
    intensity = parseFloat(e.target.value);
    initEffect();
});

function resizeCanvas() {
    effectCanvas.width = window.innerWidth;
    effectCanvas.height = window.innerHeight;
    sunCanvas.width = window.innerWidth;
    sunCanvas.height = window.innerHeight;
    initEffect();
}

function initEffect() {
    effectElements = [];
    const count = Math.floor(150 * intensity);
    
    switch(currentEffect) {
        case 'rain':
            for (let i = 0; i < count; i++) {
                effectElements.push({
                    x: Math.random() * effectCanvas.width,
                    y: Math.random() * effectCanvas.height,
                    len: 20 + Math.random() * 30,
                    speed: (8 + Math.random() * 10) * intensity,
                    opacity: 0.3 + Math.random() * 0.4
                });
            }
            break;
        case 'snow':
            for (let i = 0; i < count; i++) {
                effectElements.push({
                    x: Math.random() * effectCanvas.width,
                    y: Math.random() * effectCanvas.height,
                    radius: 2 + Math.random() * 4,
                    speed: (1 + Math.random() * 2) * intensity,
                    wind: (Math.random() - 0.5) * 1.5,
                    opacity: 0.6 + Math.random() * 0.4
                });
            }
            break;
        case 'leaves':
            for (let i = 0; i < count; i++) {
                effectElements.push({
                    x: Math.random() * effectCanvas.width,
                    y: Math.random() * effectCanvas.height,
                    size: 8 + Math.random() * 12,
                    speed: (1.5 + Math.random() * 2) * intensity,
                    rot: Math.random() * Math.PI * 2,
                    rotSpeed: (Math.random() - 0.5) * 0.05,
                    swing: Math.random() * 3,
                    color: `rgba(${139 + Math.random() * 60}, ${69 + Math.random() * 40}, ${19}, 0.7)`
                });
            }
            break;
        case 'stars':
            for (let i = 0; i < count * 2; i++) {
                effectElements.push({
                    x: Math.random() * effectCanvas.width,
                    y: Math.random() * effectCanvas.height,
                    radius: 1 + Math.random() * 2.5,
                    twinkle: Math.random() * 0.03,
                    phase: Math.random() * Math.PI * 2,
                    opacity: 0.5 + Math.random() * 0.5
                });
            }
            break;
        case 'sun':
            // Sun effect handled separately
            break;
        case 'fog':
            for (let i = 0; i < count / 2; i++) {
                effectElements.push({
                    x: Math.random() * effectCanvas.width,
                    y: Math.random() * effectCanvas.height,
                    radius: 80 + Math.random() * 150,
                    speed: (0.2 + Math.random() * 0.3) * intensity,
                    opacity: 0.05 + Math.random() * 0.1
                });
            }
            break;
        case 'fireflies':
            for (let i = 0; i < count; i++) {
                effectElements.push({
                    x: Math.random() * effectCanvas.width,
                    y: Math.random() * effectCanvas.height,
                    vx: (Math.random() - 0.5) * 1.5,
                    vy: (Math.random() - 0.5) * 1.5,
                    radius: 2 + Math.random() * 3,
                    glow: 10 + Math.random() * 15,
                    phase: Math.random() * Math.PI * 2
                });
            }
            break;
    }
}

function drawEffect() {
    eCtx.clearRect(0, 0, effectCanvas.width, effectCanvas.height);
    sCtx.clearRect(0, 0, sunCanvas.width, sunCanvas.height);
    
    switch(currentEffect) {
        case 'rain':
            eCtx.strokeStyle = `rgba(150, 200, 255, 0.6)`;
            eCtx.lineWidth = 1.5;
            effectElements.forEach(d => {
                eCtx.beginPath();
                eCtx.moveTo(d.x, d.y);
                eCtx.lineTo(d.x - 5, d.y + d.len);
                eCtx.strokeStyle = `rgba(150, 200, 255, ${d.opacity})`;
                eCtx.stroke();
                d.y += d.speed;
                if (d.y > effectCanvas.height) {
                    d.y = -d.len;
                    d.x = Math.random() * effectCanvas.width;
                }
            });
            break;
            
        case 'snow':
            effectElements.forEach(s => {
                eCtx.beginPath();
                eCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                eCtx.fillStyle = `rgba(255, 255, 255, ${s.opacity})`;
                eCtx.fill();
                s.y += s.speed;
                s.x += s.wind;
                if (s.y > effectCanvas.height) {
                    s.y = -10;
                    s.x = Math.random() * effectCanvas.width;
                }
                if (s.x > effectCanvas.width) s.x = 0;
                if (s.x < 0) s.x = effectCanvas.width;
            });
            break;
            
        case 'leaves':
            effectElements.forEach(l => {
                eCtx.save();
                eCtx.translate(l.x, l.y);
                eCtx.rotate(l.rot);
                eCtx.fillStyle = l.color;
                eCtx.beginPath();
                eCtx.ellipse(0, 0, l.size / 2, l.size / 3, 0, 0, Math.PI * 2);
                eCtx.fill();
                eCtx.restore();
                
                l.y += l.speed;
                l.x += Math.sin(l.y * 0.01) * l.swing;
                l.rot += l.rotSpeed;
                
                if (l.y > effectCanvas.height + 50) {
                    l.y = -50;
                    l.x = Math.random() * effectCanvas.width;
                }
            });
            break;
            
        case 'stars':
            eCtx.fillStyle = 'white';
            effectElements.forEach(s => {
                const twinkle = Math.sin(Date.now() * s.twinkle + s.phase) * 0.3 + 0.7;
                eCtx.globalAlpha = s.opacity * twinkle * intensity;
                eCtx.beginPath();
                eCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                eCtx.fill();
                if (s.radius > 1.5) {
                    eCtx.shadowColor = '#fff';
                    eCtx.shadowBlur = 10;
                    eCtx.fill();
                    eCtx.shadowBlur = 0;
                }
            });
            eCtx.globalAlpha = 1;
            break;
            
        case 'sun':
            const gradient = sCtx.createRadialGradient(
                sunCanvas.width * 0.7, 100, 0,
                sunCanvas.width * 0.7, 100, 400 * intensity
            );
            gradient.addColorStop(0, 'rgba(255, 200, 100, 0.3)');
            gradient.addColorStop(0.5, 'rgba(255, 150, 50, 0.1)');
            gradient.addColorStop(1, 'transparent');
            sCtx.fillStyle = gradient;
            sCtx.fillRect(0, 0, sunCanvas.width, sunCanvas.height);
            
            // Sun rays
            const time = Date.now() * 0.001;
            sCtx.strokeStyle = 'rgba(255, 200, 100, 0.15)';
            sCtx.lineWidth = 2;
            for (let i = 0; i < 12; i++) {
                const angle = (i * 30 + time * 5) * Math.PI / 180;
                const dx = Math.cos(angle) * 300;
                const dy = Math.sin(angle) * 100;
                sCtx.beginPath();
                sCtx.moveTo(sunCanvas.width * 0.7, 100);
                sCtx.lineTo(sunCanvas.width * 0.7 + dx, 100 + dy);
                sCtx.stroke();
            }
            break;
            
        case 'fog':
            effectElements.forEach(f => {
                const gradient = eCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
                gradient.addColorStop(0, `rgba(200, 220, 255, ${f.opacity})`);
                gradient.addColorStop(1, 'transparent');
                eCtx.fillStyle = gradient;
                eCtx.fillRect(f.x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2);
                f.x += f.speed;
                if (f.x > effectCanvas.width + f.radius) {
                    f.x = -f.radius;
                    f.y = Math.random() * effectCanvas.height;
                }
            });
            break;
            
        case 'fireflies':
            effectElements.forEach(f => {
                f.x += f.vx * intensity;
                f.y += f.vy * intensity;
                
                if (f.x < 0 || f.x > effectCanvas.width) f.vx *= -1;
                if (f.y < 0 || f.y > effectCanvas.height) f.vy *= -1;
                
                f.x = Math.max(0, Math.min(effectCanvas.width, f.x));
                f.y = Math.max(0, Math.min(effectCanvas.height, f.y));
                
                const pulse = Math.sin(Date.now() * 0.005 + f.phase) * 0.5 + 0.5;
                const gradient = eCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.glow);
                gradient.addColorStop(0, `rgba(255, 220, 100, ${0.6 + pulse * 0.3})`);
                gradient.addColorStop(0.5, `rgba(255, 150, 0, ${0.3 + pulse * 0.2})`);
                gradient.addColorStop(1, 'transparent');
                eCtx.fillStyle = gradient;
                eCtx.beginPath();
                eCtx.arc(f.x, f.y, f.glow, 0, Math.PI * 2);
                eCtx.fill();
                
                eCtx.fillStyle = '#ffdd44';
                eCtx.shadowColor = '#ffaa00';
                eCtx.shadowBlur = 15;
                eCtx.beginPath();
                eCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
                eCtx.fill();
                eCtx.shadowBlur = 0;
            });
            break;
    }
    
    animationFrame = requestAnimationFrame(drawEffect);
}

// ==================== PREVIEW & MAGNETIC ====================
const cursor = document.querySelector('.cursor-follower');
const overlay = document.getElementById('previewOverlay');
const pTitle = document.getElementById('pTitle');
const pDesc = document.getElementById('pDesc');
const pVisual = document.getElementById('pVisual');

const projects = {
    library: { title: "Web Perpustakaan", desc: "Sistem manajemen perpustakaan digital dengan fitur lengkap menggunakan Laravel.", color: "#00f2ff" },
    prayer: { title: "Jadwal Sholat", desc: "Aplikasi web jadwal sholat real-time dengan integrasi API dan tampilan responsif.", color: "#00ff88" },
    wokwi: { title: "Simulasi Wokwi", desc: "Simulasi rangkaian elektronika dan mikrokontroler interaktif berbasis web.", color: "#ff6b35" }
};

if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll('.interactive-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            const data = projects[card.dataset.type];
            if (data) {
                pTitle.innerText = data.title;
                pDesc.innerText = data.desc;
                pVisual.style.background = `linear-gradient(135deg, #0a0a0a, ${data.color}33)`;
                overlay.style.opacity = "1";
                gsap.to(cursor, { scale: 2.5, duration: 0.2 });
            }
        });
        card.addEventListener('mouseleave', () => {
            overlay.style.opacity = "0";
            gsap.to(cursor, { scale: 1, duration: 0.2 });
        });
    });

    window.addEventListener('mousemove', (e) => {
        gsap.to(cursor, { x: e.clientX - 7.5, y: e.clientY - 7.5, duration: 0.1 });
        gsap.to(overlay, { x: e.clientX + 20, y: e.clientY - 100, duration: 0.3 });
    });
} else {
    cursor.style.display = 'none';
}

const mBtn = document.querySelector('.magnetic');
if (mBtn) {
    mBtn.addEventListener('mousemove', (e) => {
        const rect = mBtn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width/2) * 0.3;
        const y = (e.clientY - rect.top - rect.height/2) * 0.3;
        gsap.to(mBtn, { x, y, duration: 0.2 });
    });
    mBtn.addEventListener('mouseleave', () => {
        gsap.to(mBtn, { x: 0, y: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" });
    });
}

// ==================== PARTICLE BACKGROUND ====================
const particleCanvas = document.getElementById('particleCanvas');
const pCtx = particleCanvas.getContext('2d');

function resizeParticleCanvas() { 
    particleCanvas.width = window.innerWidth; 
    particleCanvas.height = window.innerHeight; 
}

function initParticles() {
    return Array.from({length: 40}, () => ({
        x: Math.random() * particleCanvas.width, 
        y: Math.random() * particleCanvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 1
    }));
}

let particles = initParticles();
resizeParticleCanvas();

function drawParticles() {
    pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    pCtx.fillStyle = '#00f2ff';
    
    particles.forEach(p => {
        p.x += p.vx; 
        p.y += p.vy;
        if(p.x < 0) p.x = particleCanvas.width;
        if(p.x > particleCanvas.width) p.x = 0;
        if(p.y < 0) p.y = particleCanvas.height;
        if(p.y > particleCanvas.height) p.y = 0;
        
        pCtx.globalAlpha = 0.4 + Math.sin(Date.now() * 0.001 + p.x) * 0.2;
        pCtx.beginPath(); 
        pCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2); 
        pCtx.fill();
    });
    
    requestAnimationFrame(drawParticles);
}

// ==================== INITIALIZATION ====================
window.addEventListener('resize', () => {
    resizeCanvas();
    resizeParticleCanvas();
    initEffect();
});

window.addEventListener('beforeunload', saveCurrentPosition);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveCurrentPosition(); });

window.addEventListener('load', () => {
    resizeCanvas();
    resizeParticleCanvas();
    
    const loaded = loadSavedPosition();
    if (!loaded) {
        currentIndex = 0;
        updateProgress();
        updateDots(0);
        animateContent(scenes[0]);
    }
    
    preloadAdjacentScenes(currentIndex);
    
    let scrollEndTimer;
    window.addEventListener('scroll', () => {
        clearTimeout(scrollEndTimer);
        scrollEndTimer = setTimeout(() => {
            const scrollPosition = window.scrollY;
            const closestScene = scenes.reduce((prev, curr) => {
                return (Math.abs(curr.offsetTop - scrollPosition) < Math.abs(prev.offsetTop - scrollPosition) ? curr : prev);
            });
            const sceneIndex = scenes.indexOf(closestScene);
            if (sceneIndex !== currentIndex) {
                currentIndex = sceneIndex;
                updateProgress();
                updateDots(currentIndex);
                saveCurrentPosition();
            }
        }, 150);
    });
    
    initEffect();
    drawEffect();
    drawParticles();
});