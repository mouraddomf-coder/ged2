/* ============================================================
   SMART GED – PREMIUM REDESIGN – main.js
   Particle engine · Slider · KPI counters · Timeline · Etc.
   ============================================================ */

(function () {
  'use strict';

  /* ──────────────────────────────────────────────────────────
     1. DOM READY
     ────────────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    initNavbar();
    initMobileMenu();
    initScrollReveal();
    initParticles('heroParticles', { count: 55, color: '#3d5a6d', opacity: .3 });
    initParticles('ctaParticles', { count: 45, color: '#7dd8d9', opacity: .4 });
    initTestimonialSlider();
    initKPICounters();
    initTimeline();
    initCardTilt();
    initScrollSpy();
    initMobileFab();
    initSmoothScroll();
  }

  /* ──────────────────────────────────────────────────────────
     2. NAVBAR SCROLL
     ────────────────────────────────────────────────────────── */
  function initNavbar() {
    const nav = document.getElementById('navbar');
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ──────────────────────────────────────────────────────────
     3. MOBILE MENU
     ────────────────────────────────────────────────────────── */
  function initMobileMenu() {
    const toggle = document.getElementById('navToggle');
    const menu = document.getElementById('mobileMenu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
      menu.setAttribute('aria-hidden', !isOpen);
    });

    menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        menu.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ──────────────────────────────────────────────────────────
     4. SCROLL REVEAL  (IntersectionObserver)
     ────────────────────────────────────────────────────────── */
  function initScrollReveal() {
    const els = document.querySelectorAll('.reveal-up, .reveal-right');
    if (!els.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    els.forEach(el => io.observe(el));
  }

  /* ──────────────────────────────────────────────────────────
     5. PARTICLE ENGINE  (Canvas)
     ────────────────────────────────────────────────────────── */
  function initParticles(canvasId, opts = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [], raf;

    const cfg = {
      count: opts.count || 50,
      color: opts.color || '#3d5a6d',
      opacity: opts.opacity || 0.3,
      minR: 1, maxR: 3,
      speed: .4,
    };

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      W = canvas.width = rect.width;
      H = canvas.height = rect.height;
    }

    function hexToRgb(hex) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `${r},${g},${b}`;
    }

    const rgb = hexToRgb(cfg.color);

    function makeParticle() {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: cfg.minR + Math.random() * (cfg.maxR - cfg.minR),
        vx: (Math.random() - .5) * cfg.speed,
        vy: (Math.random() - .5) * cfg.speed,
        o: .1 + Math.random() * cfg.opacity,
      };
    }

    function drawLine(a, b, dist, maxDist) {
      const alpha = (1 - dist / maxDist) * .12;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(${rgb},${alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function loop() {
      ctx.clearRect(0, 0, W, H);
      const maxDist = 120;

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;

        // draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},${p.o})`;
        ctx.fill();

        // connect nearby
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < maxDist) drawLine(p, q, d, maxDist);
        }
      });

      raf = requestAnimationFrame(loop);
    }

    function start() {
      resize();
      particles = Array.from({ length: cfg.count }, makeParticle);
      loop();
    }

    window.addEventListener('resize', () => {
      resize();
      particles = Array.from({ length: cfg.count }, makeParticle);
    });

    start();
  }

  /* ──────────────────────────────────────────────────────────
     6. TESTIMONIAL SLIDER
     ────────────────────────────────────────────────────────── */
  function initTestimonialSlider() {
    const track = document.getElementById('sliderTrack');
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    const dots = document.querySelectorAll('.s-dot');
    if (!track || !prevBtn) return;

    const cards = track.querySelectorAll('.t-card');
    const total = cards.length;
    let current = 0;
    let autoTimer;

    function goTo(idx) {
      current = (idx + total) % total;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
    nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });
    dots.forEach(d => {
      d.addEventListener('click', () => { goTo(+d.dataset.slide); resetAuto(); });
    });

    function auto() { goTo(current + 1); }
    function startAuto() { autoTimer = setInterval(auto, 5000); }
    function resetAuto() { clearInterval(autoTimer); startAuto(); }

    // Touch/swipe
    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { goTo(current + (dx < 0 ? 1 : -1)); resetAuto(); }
    });

    startAuto();
  }

  /* ──────────────────────────────────────────────────────────
     7. KPI COUNTERS
     ────────────────────────────────────────────────────────── */
  function initKPICounters() {
    const els = document.querySelectorAll('.kpi-number[data-target]');
    if (!els.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateKPI(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    els.forEach(el => io.observe(el));
  }

  function animateKPI(el) {
    const target = +el.dataset.target;
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const dur = 1800;
    const start = performance.now();

    function step(now) {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(eased * target);
      el.textContent = prefix + val + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = prefix + target + suffix;
    }

    requestAnimationFrame(step);
  }

  /* ──────────────────────────────────────────────────────────
     8. TIMELINE INTERACTION
     ────────────────────────────────────────────────────────── */
  function initTimeline() {
    const steps = document.querySelectorAll('.t-step');
    const progress = document.getElementById('timelineProgress');
    if (!steps.length) return;

    const heights = [0, 25, 50, 75, 100];

    function activate(idx) {
      steps.forEach((s, i) => s.classList.toggle('active', i === idx));
      if (progress) progress.style.height = heights[idx + 1] + '%';
    }

    steps.forEach((step, i) => {
      step.addEventListener('click', () => activate(i));
    });

    // Auto-cycle when section is visible
    let cycleTimer;
    let cycleIdx = 0;

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        // Start progress bar
        if (progress) progress.style.height = '25%';
        cycleTimer = setInterval(() => {
          cycleIdx = (cycleIdx + 1) % steps.length;
          activate(cycleIdx);
        }, 3000);
      } else {
        clearInterval(cycleTimer);
      }
    }, { threshold: 0.3 });

    const section = document.getElementById('how-it-works');
    if (section) io.observe(section);

    // Click stops auto
    steps.forEach((step, i) => {
      step.addEventListener('click', () => {
        clearInterval(cycleTimer);
        activate(i);
        cycleIdx = i;
      });
    });
  }

  /* ──────────────────────────────────────────────────────────
     9. 3D TILT on cards
     ────────────────────────────────────────────────────────── */
  function initCardTilt() {
    const cards = document.querySelectorAll('.feat-card, .kpi-item, .t-card, .poly-card');

    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transition = 'none';
        card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)';
        card.style.transform = '';
      });
    });
  }

  /* ──────────────────────────────────────────────────────────
     10. SCROLL SPY (active nav links)
     ────────────────────────────────────────────────────────── */
  function initScrollSpy() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(l => {
          const active = l.getAttribute('href') === '#' + entry.target.id;
          l.classList.toggle('active', active);
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });

    sections.forEach(s => io.observe(s));
  }

  /* ──────────────────────────────────────────────────────────
     11. MOBILE FAB – hide when CTA visible
     ────────────────────────────────────────────────────────── */
  function initMobileFab() {
    const fab = document.getElementById('mobileFab');
    const cta = document.getElementById('cta');
    if (!fab || !cta) return;

    const io = new IntersectionObserver(([entry]) => {
      fab.style.opacity = entry.isIntersecting ? '0' : '1';
      fab.style.pointerEvents = entry.isIntersecting ? 'none' : 'auto';
    }, { threshold: 0.2 });

    io.observe(cta);

    // Show FAB only after scrolling past hero
    fab.style.opacity = '0';
    fab.style.transition = 'opacity .4s';
    const heroSection = document.getElementById('hero');

    const heroIo = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) fab.style.opacity = '1';
      else fab.style.opacity = '0';
    }, { threshold: 0.1 });

    if (heroSection) heroIo.observe(heroSection);
  }

  /* ──────────────────────────────────────────────────────────
     12. SMOOTH SCROLL for anchors
     ────────────────────────────────────────────────────────── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const offset = 80;
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - offset,
          behavior: 'smooth',
        });
      });
    });
  }

})();
