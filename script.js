/* =========================================================
   Theme toggle (persisted in localStorage)
   ========================================================= */
const themeToggle = document.getElementById('themeToggle');
const root = document.documentElement;

function applyTheme(theme){
    if(theme === 'dark'){
        root.classList.add('dark');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        root.classList.remove('dark');
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
}

let savedTheme = 'light';
try { savedTheme = localStorage.getItem('theme') || 'light'; } catch(e) {}
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
    const next = root.classList.contains('dark') ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch(e) {}
    applyTheme(next);
});

/* =========================================================
   Mobile nav toggle
   ========================================================= */
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
});

// Close mobile menu after tapping a nav link
navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', false);
    });
});

/* =========================================================
   Hero terminal typewriter
   ========================================================= */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const terminalLines = [
    { type: 'cmd', text: 'whoami' },
    { type: 'out', text: '> Mei Qi — Computer Science graduate,' },
    { type: 'out', text: '> backend-focused, security-minded' },

    { type: 'cmd', text: 'cat focus.txt' },
    { type: 'out', text: '> Java · Python · PHP · MySQL · Hadoop/Spark · REST APIs' },

    { type: 'cmd', text: 'status --availability' },
    { type: 'out', text: '> seeking opportunities in backend development & software engineering', success: true }
];

function renderStaticTerminal(container){
    container.innerHTML = '';
    terminalLines.forEach(line => {
        const p = document.createElement('p');
        if(line.type === 'cmd'){
            p.innerHTML = `<span class="prompt">$</span> ${line.text}`;
        } else {
            p.className = line.success ? 'output success' : 'output';
            p.textContent = line.text;
        }
        container.appendChild(p);
    });
}

function typeLine(container, text, className, prefix, callback){
    const p = document.createElement('p');
    if(prefix){
        p.innerHTML = `<span class="prompt">${prefix}</span> <span class="typed"></span>`;
    } else {
        p.className = className || '';
        p.innerHTML = '<span class="typed"></span>';
    }
    container.appendChild(p);
    const typedSpan = p.querySelector('.typed');

    let i = 0;
    const interval = setInterval(() => {
        typedSpan.textContent += text.charAt(i);
        i++;
        if(i >= text.length){
            clearInterval(interval);
            if(callback) callback();
        }
    }, 28);
}

function runTypewriter(container){
    container.innerHTML = '';
    let index = 0;

    function next(){
        if(index >= terminalLines.length) return;
        const line = terminalLines[index];
        index++;

        if(line.type === 'cmd'){
            typeLine(container, line.text, null, '$', next);
        } else {
            typeLine(container, line.text, line.success ? 'output success' : 'output', null, next);
        }
    }

    next();
}

const typewriterEl = document.getElementById('typewriter');
if(typewriterEl){
    if(prefersReducedMotion){
        renderStaticTerminal(typewriterEl);
    } else {
        runTypewriter(typewriterEl);
    }
}

/* =========================================================
   Project filtering
   ========================================================= */
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        projectCards.forEach(card => {
            const categories = card.dataset.category.split(' ');
            const show = filter === 'all' || categories.includes(filter);
            card.classList.toggle('hidden', !show);
        });
    });
});

/* =========================================================
   Image carousel (arrows + dots appear when a card has 2+ images)
   ========================================================= */
let lastCarouselAction = 0;   // stops a swipe/tap on the carousel from also flipping the card

document.querySelectorAll('.project-stage').forEach(stage => {
    const slides = Array.from(stage.querySelectorAll('.slide'));
    if(slides.length < 2) return;

    let current = Math.max(0, slides.findIndex(s => s.classList.contains('active')));

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'carousel-btn carousel-prev';
    prev.setAttribute('aria-label', 'Previous image');
    prev.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'carousel-btn carousel-next';
    next.setAttribute('aria-label', 'Next image');
    next.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';

    const dotsWrap = document.createElement('div');
    dotsWrap.className = 'carousel-dots';
    const dots = slides.map((_, i) => {
        const d = document.createElement('button');
        d.type = 'button';
        d.className = 'carousel-dot';
        d.setAttribute('aria-label', `Show image ${i + 1} of ${slides.length}`);
        d.addEventListener('click', () => show(i));
        dotsWrap.appendChild(d);
        return d;
    });

    function show(n){
        current = (n + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle('active', i === current));
        dots.forEach((d, i) => {
            d.classList.toggle('active', i === current);
            d.setAttribute('aria-current', i === current ? 'true' : 'false');
        });
        lastCarouselAction = Date.now();
    }

    prev.addEventListener('click', () => show(current - 1));
    next.addEventListener('click', () => show(current + 1));

    // Swipe on touch screens
    let startX = null;
    stage.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => {
        if(startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        startX = null;
        if(Math.abs(dx) > 40) show(dx < 0 ? current + 1 : current - 1);
    });

    stage.append(prev, next, dotsWrap);
    show(current);
});

/* =========================================================
   Flip cards (click the card, or press Enter / Space on it)
   ========================================================= */
projectCards.forEach(card => {
    const front = card.querySelector('.project-front');
    const back = card.querySelector('.project-back');

    // Only the visible face can be tabbed to or read by screen readers
    function setFlipped(flipped){
        card.classList.toggle('flipped', flipped);
        front.inert = flipped;
        back.inert = !flipped;
        card.setAttribute('aria-label', flipped ? 'Project details. Press to flip back' : 'Project card. Press to see details');
    }

    card.tabIndex = 0;
    setFlipped(false);

    card.addEventListener('click', (e) => {
        // Links, carousel controls and the scrolling text area never flip the card
        if (e.target.closest('a, .carousel-btn, .carousel-dots, .project-back-body')) return;
        if (Date.now() - lastCarouselAction < 400) return;
        setFlipped(!card.classList.contains('flipped'));
    });

    card.addEventListener('keydown', (e) => {
        if (e.target !== card) return;
        if (e.key === 'Enter' || e.key === ' '){
            e.preventDefault();
            setFlipped(!card.classList.contains('flipped'));
        }
    });
});

/* =========================================================
   Contact form
   ========================================================= */
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if(contactForm){
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const actionUrl = contactForm.getAttribute('action');

        // Placeholder action hasn't been replaced yet — guide the user instead of failing silently
        if(!actionUrl || actionUrl.includes('your-form-id')){
            formStatus.textContent = 'Connect this form to Formspree, EmailJS, or your own backend to start receiving messages.';
            formStatus.style.color = 'var(--accent)';
            return;
        }

        formStatus.textContent = 'Sending…';
        formStatus.style.color = 'var(--text-muted)';

        try {
            const response = await fetch(actionUrl, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: new FormData(contactForm)
            });

            if(response.ok){
                formStatus.textContent = 'Message sent — thanks for reaching out!';
                formStatus.style.color = 'var(--success)';
                contactForm.reset();
            } else {
                formStatus.textContent = 'Something went wrong. Please try again or email me directly.';
                formStatus.style.color = 'var(--danger)';
            }
        } catch (err) {
            formStatus.textContent = 'Something went wrong. Please try again or email me directly.';
            formStatus.style.color = 'var(--danger)';
        }
    });
}/* =========================================================
   Theme toggle (persisted in localStorage)
   ========================================================= */
const themeToggle = document.getElementById('themeToggle');
const root = document.documentElement;

function applyTheme(theme){
    if(theme === 'dark'){
        root.classList.add('dark');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        root.classList.remove('dark');
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
}

let savedTheme = 'light';
try { savedTheme = localStorage.getItem('theme') || 'light'; } catch(e) {}
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
    const next = root.classList.contains('dark') ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch(e) {}
    applyTheme(next);
});

/* =========================================================
   Mobile nav toggle
   ========================================================= */
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
});

// Close mobile menu after tapping a nav link
navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', false);
    });
});

/* =========================================================
   Hero terminal typewriter
   ========================================================= */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const terminalLines = [
    { type: 'cmd', text: 'whoami' },
    { type: 'out', text: '> Mei Qi — Computer Science graduate,' },
    { type: 'out', text: '> backend-focused, security-minded' },

    { type: 'cmd', text: 'cat focus.txt' },
    { type: 'out', text: '> Java · Python · PHP · MySQL · Hadoop/Spark · REST APIs' },

    { type: 'cmd', text: 'status --availability' },
    { type: 'out', text: '> seeking opportunities in backend development & software engineering', success: true }
];

function renderStaticTerminal(container){
    container.innerHTML = '';
    terminalLines.forEach(line => {
        const p = document.createElement('p');
        if(line.type === 'cmd'){
            p.innerHTML = `<span class="prompt">$</span> ${line.text}`;
        } else {
            p.className = line.success ? 'output success' : 'output';
            p.textContent = line.text;
        }
        container.appendChild(p);
    });
}

function typeLine(container, text, className, prefix, callback){
    const p = document.createElement('p');
    if(prefix){
        p.innerHTML = `<span class="prompt">${prefix}</span> <span class="typed"></span>`;
    } else {
        p.className = className || '';
        p.innerHTML = '<span class="typed"></span>';
    }
    container.appendChild(p);
    const typedSpan = p.querySelector('.typed');

    let i = 0;
    const interval = setInterval(() => {
        typedSpan.textContent += text.charAt(i);
        i++;
        if(i >= text.length){
            clearInterval(interval);
            if(callback) callback();
        }
    }, 28);
}

function runTypewriter(container){
    container.innerHTML = '';
    let index = 0;

    function next(){
        if(index >= terminalLines.length) return;
        const line = terminalLines[index];
        index++;

        if(line.type === 'cmd'){
            typeLine(container, line.text, null, '$', next);
        } else {
            typeLine(container, line.text, line.success ? 'output success' : 'output', null, next);
        }
    }

    next();
}

const typewriterEl = document.getElementById('typewriter');
if(typewriterEl){
    if(prefersReducedMotion){
        renderStaticTerminal(typewriterEl);
    } else {
        runTypewriter(typewriterEl);
    }
}

/* =========================================================
   Project filtering
   ========================================================= */
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        projectCards.forEach(card => {
            const categories = card.dataset.category.split(' ');
            const show = filter === 'all' || categories.includes(filter);
            card.classList.toggle('hidden', !show);
        });
    });
});

/* =========================================================
   Image carousel (arrows + dots appear when a card has 2+ images)
   ========================================================= */
let lastCarouselAction = 0;   // stops a swipe/tap on the carousel from also flipping the card

document.querySelectorAll('.project-stage').forEach(stage => {
    const slides = Array.from(stage.querySelectorAll('.slide'));
    if(slides.length < 2) return;

    let current = Math.max(0, slides.findIndex(s => s.classList.contains('active')));

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'carousel-btn carousel-prev';
    prev.setAttribute('aria-label', 'Previous image');
    prev.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'carousel-btn carousel-next';
    next.setAttribute('aria-label', 'Next image');
    next.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';

    const dotsWrap = document.createElement('div');
    dotsWrap.className = 'carousel-dots';
    const dots = slides.map((_, i) => {
        const d = document.createElement('button');
        d.type = 'button';
        d.className = 'carousel-dot';
        d.setAttribute('aria-label', `Show image ${i + 1} of ${slides.length}`);
        d.addEventListener('click', () => show(i));
        dotsWrap.appendChild(d);
        return d;
    });

    function show(n, silent){
        current = (n + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle('active', i === current));
        dots.forEach((d, i) => {
            d.classList.toggle('active', i === current);
            d.setAttribute('aria-current', i === current ? 'true' : 'false');
        });
        if(!silent) lastCarouselAction = Date.now();   // 'silent' = synced from the viewer, not a user swipe
    }

    prev.addEventListener('click', () => show(current - 1));
    next.addEventListener('click', () => show(current + 1));

    // Swipe on touch screens
    let startX = null;
    stage.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => {
        if(startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        startX = null;
        if(Math.abs(dx) > 40) show(dx < 0 ? current + 1 : current - 1);
    });

    stage.append(prev, next, dotsWrap);
    stage._show = show;     // lets the full-screen viewer sync the carousel
    show(current);
});

/* =========================================================
   Full-screen image viewer (click an image to open)
   ========================================================= */
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxClose = document.getElementById('lightboxClose');

let lbImages = [];
let lbIndex = 0;
let lbStage = null;
let lbTrigger = null;

function renderLightbox(){
    const img = lbImages[lbIndex];
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    const count = lbImages.length > 1 ? `${lbIndex + 1} / ${lbImages.length}  ·  ` : '';
    lightboxCaption.textContent = count + img.alt;
    lightboxPrev.hidden = lightboxNext.hidden = lbImages.length < 2;
}

function openLightbox(stage, index){
    if(!lightbox || typeof lightbox.showModal !== 'function') return;
    lbStage = stage;
    lbImages = Array.from(stage.querySelectorAll('.slide'));
    lbIndex = index;
    lbTrigger = document.activeElement;
    renderLightbox();
    lightbox.showModal();
    document.body.style.overflow = 'hidden';
}

function stepLightbox(delta){
    if(lbImages.length < 2) return;
    lbIndex = (lbIndex + delta + lbImages.length) % lbImages.length;
    renderLightbox();
}

if(lightbox){
    lightboxPrev.addEventListener('click', () => stepLightbox(-1));
    lightboxNext.addEventListener('click', () => stepLightbox(1));
    lightboxClose.addEventListener('click', () => lightbox.close());

    // Click the dark area around the image to close
    lightbox.addEventListener('click', (e) => {
        if(e.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('keydown', (e) => {
        if(e.key === 'ArrowRight') stepLightbox(1);
        if(e.key === 'ArrowLeft') stepLightbox(-1);
    });

    // Swipe left / right on touch screens
    let lbStartX = null;
    lightbox.addEventListener('touchstart', e => { lbStartX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', e => {
        if(lbStartX === null) return;
        const dx = e.changedTouches[0].clientX - lbStartX;
        lbStartX = null;
        if(Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
    });

    // Runs for Esc, the close button and backdrop clicks
    lightbox.addEventListener('close', () => {
        document.body.style.overflow = '';
        if(lbStage && lbStage._show) lbStage._show(lbIndex, true);   // carousel jumps to the image you were viewing
        lbStage = null;
        if(lbTrigger && lbTrigger.focus) lbTrigger.focus({ preventScroll: true });
    });
}

// Make every card image open the viewer
document.querySelectorAll('.project-stage:not(.no-image)').forEach(stage => {
    const slides = Array.from(stage.querySelectorAll('.slide'));
    if(!slides.length) return;

    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'stage-expand';
    expand.setAttribute('aria-label', 'View image full screen');
    expand.innerHTML = '<i class="fa-solid fa-expand"></i>';
    stage.appendChild(expand);

    stage.addEventListener('click', (e) => {
        if(e.target.closest('.carousel-btn, .carousel-dots')) return;
        if(Date.now() - lastCarouselAction < 400) return;      // ignore the tail of a swipe
        const active = Math.max(0, slides.findIndex(s => s.classList.contains('active')));
        openLightbox(stage, active);
    });
});

/* =========================================================
   Flip cards (click the card, or press Enter / Space on it)
   ========================================================= */
projectCards.forEach(card => {
    const front = card.querySelector('.project-front');
    const back = card.querySelector('.project-back');

    // Only the visible face can be tabbed to or read by screen readers
    function setFlipped(flipped){
        card.classList.toggle('flipped', flipped);
        front.inert = flipped;
        back.inert = !flipped;
        card.setAttribute('aria-label', flipped ? 'Project details. Press to flip back' : 'Project card. Press to see details');
    }

    card.tabIndex = 0;
    setFlipped(false);

    card.addEventListener('click', (e) => {
        // Links, carousel controls and the scrolling text area never flip the card
        if (e.target.closest('a, .carousel-btn, .carousel-dots, .stage-expand, .project-back-body, .project-stage:not(.no-image)')) return;
        if (Date.now() - lastCarouselAction < 400) return;
        setFlipped(!card.classList.contains('flipped'));
    });

    card.addEventListener('keydown', (e) => {
        if (e.target !== card) return;
        if (e.key === 'Enter' || e.key === ' '){
            e.preventDefault();
            setFlipped(!card.classList.contains('flipped'));
        }
    });
});

/* =========================================================
   Contact form
   ========================================================= */
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if(contactForm){
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const actionUrl = contactForm.getAttribute('action');

        // Placeholder action hasn't been replaced yet — guide the user instead of failing silently
        if(!actionUrl || actionUrl.includes('your-form-id')){
            formStatus.textContent = 'Connect this form to Formspree, EmailJS, or your own backend to start receiving messages.';
            formStatus.style.color = 'var(--accent)';
            return;
        }

        formStatus.textContent = 'Sending…';
        formStatus.style.color = 'var(--text-muted)';

        try {
            const response = await fetch(actionUrl, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: new FormData(contactForm)
            });

            if(response.ok){
                formStatus.textContent = 'Message sent — thanks for reaching out!';
                formStatus.style.color = 'var(--success)';
                contactForm.reset();
            } else {
                formStatus.textContent = 'Something went wrong. Please try again or email me directly.';
                formStatus.style.color = 'var(--danger)';
            }
        } catch (err) {
            formStatus.textContent = 'Something went wrong. Please try again or email me directly.';
            formStatus.style.color = 'var(--danger)';
        }
    });
}