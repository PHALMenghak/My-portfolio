/**
 * PHAL MENGHAK — PORTFOLIO SCRIPT
 * Pure JavaScript · No dependencies
 * Features: loader, dark/light mode, navbar, typing effect,
 *           scroll reveal, animated counters, skill bars,
 *           back-to-top, mobile menu, contact form validation
 */

'use strict';

/* ============================================================
   UTILITIES
   ============================================================ */

/**
 * Query shorthand
 * @param {string} sel - CSS selector
 * @param {ParentNode} [ctx=document] - context node
 * @returns {Element|null}
 */
const $ = (sel, ctx = document) => ctx.querySelector(sel);

/**
 * QueryAll shorthand
 * @param {string} sel
 * @param {ParentNode} [ctx=document]
 * @returns {NodeList}
 */
const $$ = (sel, ctx = document) => ctx.querySelectorAll(sel);

/**
 * Throttle a function to at most once per `delay` ms.
 */
function throttle(fn, delay) {
  let lastTime = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastTime >= delay) {
      lastTime = now;
      fn.apply(this, args);
    }
  };
}

/* ============================================================
   1. LOADING SCREEN
   ============================================================ */
(function initLoader() {
  const loader = $('#loader');
  if (!loader) return;

  // Hide loader after CSS animation (1.8 s fill + 0.4 s buffer)
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      // Remove from DOM after transition completes
      loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    }, 2000);
  });
})();

/* ============================================================
   2. DARK / LIGHT MODE TOGGLE
   ============================================================ */
(function initTheme() {
  const btn   = $('#theme-toggle');
  const body  = document.body;
  const KEY   = 'pm-theme';

  // Restore saved preference
  const saved = localStorage.getItem(KEY);
  if (saved === 'light') {
    body.classList.replace('dark-mode', 'light-mode');
  }

  btn?.addEventListener('click', () => {
    const isLight = body.classList.contains('light-mode');
    if (isLight) {
      body.classList.replace('light-mode', 'dark-mode');
      localStorage.setItem(KEY, 'dark');
    } else {
      body.classList.replace('dark-mode', 'light-mode');
      localStorage.setItem(KEY, 'light');
    }
  });
})();

/* ============================================================
   3. STICKY NAVBAR & ACTIVE LINK
   ============================================================ */
(function initNavbar() {
  const navbar    = $('#navbar');
  const navLinks  = $$('.nav-links a');
  const sections  = $$('section[id]');

  if (!navbar) return;

  function onScroll() {
    // Add scrolled class for glassmorphism effect
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    // Highlight active section link
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 100;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });

    navLinks.forEach(a => {
      a.classList.remove('active');
      if (a.getAttribute('href') === `#${current}`) {
        a.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', throttle(onScroll, 80));
  onScroll(); // run once on load
})();

/* ============================================================
   4. HAMBURGER MENU
   ============================================================ */
(function initHamburger() {
  const hamburger = $('#hamburger');
  const navLinks  = $('#nav-links');
  if (!hamburger || !navLinks) return;

  function toggleMenu(open) {
    hamburger.classList.toggle('open', open);
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    // Prevent body scroll when menu is open
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('open');
    toggleMenu(!isOpen);
  });

  // Close menu on nav link click
  navLinks.addEventListener('click', e => {
    if (e.target.tagName === 'A') toggleMenu(false);
  });

  // Close menu on outside click
  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      toggleMenu(false);
    }
  });

  // Close menu on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') toggleMenu(false);
  });
})();

/* ============================================================
   5. TYPING EFFECT
   ============================================================ */
(function initTyping() {
  const el = $('#typed-text');
  if (!el) return;

  const phrases  = ['Financial Engineering Student', 'Data Engineer', 'Data Analyst', 'AI Enthusiast', 'Python Developer'];
  let phraseIdx  = 0;
  let charIdx    = 0;
  let isDeleting = false;
  let paused     = false;

  const TYPING_SPEED   = 80;   // ms per character typed
  const DELETING_SPEED = 45;   // ms per character deleted
  const PAUSE_END      = 2000; // ms pause at end of phrase
  const PAUSE_START    = 400;  // ms pause before typing next

  function type() {
    if (paused) return;

    const phrase = phrases[phraseIdx];

    if (!isDeleting) {
      el.textContent = phrase.substring(0, charIdx + 1);
      charIdx++;
      if (charIdx === phrase.length) {
        paused = true;
        setTimeout(() => { isDeleting = true; paused = false; type(); }, PAUSE_END);
        return;
      }
      setTimeout(type, TYPING_SPEED);
    } else {
      el.textContent = phrase.substring(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        isDeleting = false;
        phraseIdx  = (phraseIdx + 1) % phrases.length;
        paused     = true;
        setTimeout(() => { paused = false; type(); }, PAUSE_START);
        return;
      }
      setTimeout(type, DELETING_SPEED);
    }
  }

  setTimeout(type, 800); // initial delay
})();

/* ============================================================
   6. SCROLL REVEAL ANIMATIONS
   ============================================================ */
(function initScrollReveal() {
  const elements = $$('[data-reveal]');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target); // fire once
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
})();

/* ============================================================
   7. ANIMATED COUNTERS
   ============================================================ */
(function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  /**
   * Ease-out quad easing
   */
  function easeOutQuad(t) {
    return t * (2 - t);
  }

  /**
   * Animate a single counter element
   */
  function animateCounter(el) {
    const target   = parseInt(el.dataset.count, 10);
    const duration = 1800; // ms
    const startTime = performance.now();

    function step(now) {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.floor(easeOutQuad(progress) * target);
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target; // ensure exact final value
    }

    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(el => observer.observe(el));
})();

/* ============================================================
   8. SKILL BAR ANIMATIONS
   ============================================================ */
(function initSkillBars() {
  const bars = $$('.skill-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          bar.style.width = `${bar.dataset.width}%`;
          observer.unobserve(bar);
        }
      });
    },
    { threshold: 0.3 }
  );

  bars.forEach(bar => observer.observe(bar));
})();

/* ============================================================
   9. BACK TO TOP BUTTON
   ============================================================ */
(function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', throttle(() => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, 100));

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ============================================================
   10. SMOOTH SCROLL (fallback for older browsers)
   ============================================================ */
(function initSmoothScroll() {
  // CSS `scroll-behavior: smooth` handles this in modern browsers.
  // This is a JS fallback for cases where CSS smooth scroll is blocked
  // (e.g. a reduced-motion query override).
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').slice(1);
      const target   = document.getElementById(targetId);
      if (!target) return;

      // Let CSS handle if preferred
      if (getComputedStyle(document.documentElement).scrollBehavior === 'smooth') return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

/* ============================================================
   11. CONTACT FORM VALIDATION
   ============================================================ */
(function initContactForm() {
  const form    = $('#contact-form');
  if (!form) return;

  const submitBtn     = form.querySelector('[type="submit"]');
  const submitText    = $('#submit-text');
  const submitSpinner = $('#submit-spinner');
  const successMsg    = $('#form-success');

  /**
   * Validate a single field and display error if needed.
   * @returns {boolean} valid?
   */
  function validateField(id, errorId, validFn, errorMsg) {
    const input = $(`#${id}`, form);
    const error = $(`#${errorId}`, form);
    if (!input || !error) return true;

    if (!validFn(input.value.trim())) {
      input.classList.add('error');
      error.textContent = errorMsg;
      return false;
    }
    input.classList.remove('error');
    error.textContent = '';
    return true;
  }

  /**
   * Run all validations and return overall result.
   */
  function validateAll() {
    const nameOk    = validateField('name', 'name-error',
      v => v.length >= 2,
      'Please enter your full name (at least 2 characters).');
    const emailOk   = validateField('email', 'email-error',
      v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      'Please enter a valid email address.');
    const subjectOk = validateField('subject', 'subject-error',
      v => v.length >= 3,
      'Subject must be at least 3 characters.');
    const msgOk     = validateField('message', 'message-error',
      v => v.length >= 10,
      'Message must be at least 10 characters.');
    return nameOk && emailOk && subjectOk && msgOk;
  }

  // Live validation on blur
  $$('input, textarea', form).forEach(field => {
    field.addEventListener('blur', () => {
      // Revalidate only this field
      validateField(field.id, `${field.id}-error`,
        v => v.trim().length >= 2,
        'This field is required.');
    });
    // Remove error on focus
    field.addEventListener('focus', () => {
      field.classList.remove('error');
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateAll()) return;

    // Show loading state
    submitText?.classList.add('hidden');
    submitSpinner?.classList.remove('hidden');
    if (submitBtn) submitBtn.disabled = true;

    // Simulate async send (replace with your real API call)
    await new Promise(res => setTimeout(res, 1500));

    // Show success
    submitText?.classList.remove('hidden');
    submitSpinner?.classList.add('hidden');
    if (submitBtn) submitBtn.disabled = false;

    successMsg?.classList.remove('hidden');
    form.reset();

    // Hide success message after 5 seconds
    setTimeout(() => successMsg?.classList.add('hidden'), 5000);
  });
})();

/* ============================================================
   12. ACTIVE NAV HIGHLIGHT ON SCROLL (precise)
   ============================================================ */
(function initActiveSection() {
  // Using IntersectionObserver for precision (supplements the scroll handler)
  const sections  = $$('section[id]');
  const navLinks  = $$('.nav-links a');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      });
    },
    { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
  );

  sections.forEach(sec => observer.observe(sec));
})();

/* ============================================================
   13. PROJECT CARD — HOVER TILT EFFECT (subtle)
   ============================================================ */
(function initProjectTilt() {
  const cards = $$('.project-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect     = card.getBoundingClientRect();
      const x        = e.clientX - rect.left;
      const y        = e.clientY - rect.top;
      const cx       = rect.width  / 2;
      const cy       = rect.height / 2;
      const rotateX  = ((y - cy) / cy) * -3;  // max ±3deg
      const rotateY  = ((x - cx) / cx) *  3;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ============================================================
   14. SECTION BACKGROUND GRADIENTS (scroll-driven accent)
   ============================================================ */
(function initScrollAccent() {
  // Subtle colour shift on background orbs as user scrolls
  const orb1 = $('.orb-1');
  const orb2 = $('.orb-2');
  if (!orb1 || !orb2) return;

  window.addEventListener('scroll', throttle(() => {
    const progress = window.scrollY / (document.body.scrollHeight - window.innerHeight);
    // Shift hue very slightly so the page feels alive
    const hue1 = Math.round(220 + progress * 30); // blue → purple range
    const hue2 = Math.round(200 - progress * 20); // sky → teal range
    orb1.style.filter = `blur(80px) hue-rotate(${hue1 - 220}deg)`;
    orb2.style.filter = `blur(80px) hue-rotate(${hue2 - 200}deg)`;
  }, 60));
})();

/* ============================================================
   15. CONSOLE SIGNATURE
   ============================================================ */
(function signature() {
  const styles = [
    'color:#2563EB;font-size:18px;font-weight:700;font-family:monospace',
    'color:#38BDF8;font-size:12px;font-family:monospace',
  ];
  console.log('%c<Phal Menghak />', styles[0]);
  console.log('%cFinancial Engineering · Data Analytics · AI', styles[1]);
})();
