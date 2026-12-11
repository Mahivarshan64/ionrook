/* ========================================
   IONROOK - COMBINED JAVASCRIPT
   All scripts from: index, services, about,
   contact, 404, and thank-you pages
   ======================================== */

// ========================================
// 2. DOM CONTENT LOADED - MAIN INIT
// ========================================
document.addEventListener('DOMContentLoaded', () => {

  // Each component initializes independently — one failing must
  // never prevent the rest of the page from becoming visible.
  [
    initPreloader,
    initHeaderScrollState,
    initFooterYear,
    initSideDrawerMenu,
    initCursorFollower,
    initMouseParallax,
    initServicesTabs,
    initProcessTabs,
    initInteractiveProcessPanels,
    initFAQAccordion,
    initCursorSpotlight,
    initGSAPPackages,
    initWorkMedia,
    initAtomSystem,
    initServicePath,
    initSectionReveals,
    initParallaxLayers,
    initProcessTakeover,
    initRookGrid,
    initScrollRail,
    // initContactForm — disabled: contact.html now wires the form directly to
    // the Google Apps Script endpoint via its own inline script. Keeping both
    // would double-bind the submit handler (and the old one reads form.details,
    // which was renamed to "message").
    initAboutPortrait,
    initFooterReveal,
    initPageTransitions,
    initFullscreenMenu,
    initHeadlineRotator,
    initAboutDash,
    initReveals,
    initThankYouCountdown,
    initScrollAnimations,
    initProcessReveal,
    initCTAScrollAnimation,
    initStatsCountUp
  ].forEach(function(init) {
    try {
      init();
    } catch (e) {
      // isolated: remaining components still run
    }
  });
});

// ========================================
// 4. PRELOADER — LETTER MERGE + 0→100% COUNTER
//    Spread letters converge into IONROOK over 4s while
//    the percentage counts up bottom-right, then dismiss.
// ========================================
function initPreloader() {
  var preloader = document.getElementById('preloader');
  if (!preloader) {
    document.body.classList.add('loaded');
    return;
  }

  var dismissed = false;

  function dismissPreloader() {
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add('phase-done');
    document.body.classList.add('loaded'); // triggers hero staggered reveal
    setTimeout(function() {
      preloader.style.display = 'none';
    }, 500);
  }

  // Only show preloader on first visit in this browser session
  if (sessionStorage.getItem('preloaderShown')) {
    preloader.style.display = 'none';
    document.body.classList.add('loaded');
    return;
  }
  sessionStorage.setItem('preloaderShown', '1');

  // Reduced motion: no ceremony, straight to content
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setTimeout(dismissPreloader, 150);
    return;
  }

  // Giant wordmark fades in via CSS; total ceremony ~2.5s
  var DURATION = 2500;

  // Counter flips upside-down three times: 0% → 35% → 70% → 100%
  var flipInner = preloader.querySelector('.pl-flip-inner');
  if (flipInner) {
    var steps = ['35%', '70%', '100%'];
    steps.forEach(function(value, i) {
      setTimeout(function() {
        if (dismissed) return;
        flipInner.classList.remove('flip');
        void flipInner.offsetWidth; // restart the flip animation
        flipInner.classList.add('flip');
        // swap the value mid-flip so it lands showing the new number
        setTimeout(function() { flipInner.textContent = value; }, 240);
      }, 550 + i * 600);
    });
  }

  setTimeout(dismissPreloader, DURATION);

  // Absolute safety net — never trap the user on the preloader
  setTimeout(dismissPreloader, 8000);
}

// ========================================
// 5. FOOTER YEAR
// ========================================
function initFooterYear() {
  const footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }
}

// ========================================
// 6. SIDE-DRAWER MENU TOGGLE
// ========================================
function initSideDrawerMenu() {
  const menuToggle = document.querySelector('.ux-menu-toggle');
  const drawerBackdrop = document.querySelector('.ux-drawer-backdrop');
  const drawerLinks = document.querySelectorAll('.ux-drawer-link');

  function toggleDrawer() {
    document.body.classList.toggle('menu-is-active');
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', toggleDrawer);
  }

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', toggleDrawer);
  }

  // Close drawer when a link is clicked.
  // On touch devices the fullscreen-menu handler orchestrates this instead
  // (letter flip plays first, then the wipe + navigation).
  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      if (isTouch) return;
      if (document.body.classList.contains('menu-is-active')) {
        toggleDrawer();
      }
    });
  });
}

// ========================================
// 8. CURSOR FOLLOWER
// ========================================
function initCursorFollower() {
  // Touch devices and reduced-motion users get no follower
  const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isMobile) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const follower = document.createElement('div');
  follower.className = 'cursor-follower';
  document.body.appendChild(follower);

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;
  const speed = 0.14; // damped lerp

  function animate() {
    followerX += (mouseX - followerX) * speed;
    followerY += (mouseY - followerY) * speed;
    follower.style.transform =
      'translate(' + followerX + 'px,' + followerY + 'px) translate(-50%, -50%)';
    requestAnimationFrame(animate);
  }

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    follower.style.opacity = '1';
  });

  document.documentElement.addEventListener('mouseleave', () => {
    follower.style.opacity = '0';
  });

  // Event delegation so dynamically-revealed elements work too
  const interactiveSelector =
    'a, button, .btn-solid, .btn-ghost, .ux-nav-cta, .work-item, .abt-value-card, .faq-question, .proc-tab, .svc-tab';
  document.addEventListener('mouseover', (e) => {
    follower.classList.toggle('interactive', !!e.target.closest(interactiveSelector));
  });

  animate();
}

// ========================================
// 8B. HEADER — TRANSPARENT OVER HERO, SOLID ON SCROLL,
//     HIDES ON SCROLL-DOWN / REVEALS ON SCROLL-UP
// ========================================
function initHeaderScrollState() {
  const header = document.querySelector('.ux-header');
  if (!header) return;

  let ticking = false;
  let lastY = window.scrollY;

  function updateHeader() {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);

    // Direction-aware hide/reveal (never hide near the top or with the drawer open)
    const menuOpen = document.body.classList.contains('menu-is-active');
    if (!menuOpen) {
      if (y > lastY && y > 160) {
        header.classList.add('nav-hidden');
      } else if (y < lastY) {
        header.classList.remove('nav-hidden');
      }
    }

    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }, { passive: true });

  updateHeader();
}

// ========================================
// 8C. SERVICES TABBED ACCORDION
// ========================================
function initServicesTabs() {
  const tabs = document.querySelectorAll('.svc-tab');
  if (tabs.length === 0) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Skip if already active
      if (tab.classList.contains('active')) return;

      // Remove active from all tabs
      tabs.forEach(t => t.classList.remove('active'));

      // Add active to clicked tab
      tab.classList.add('active');
    });
  });
}

// ========================================
// 8D. PROCESS TABBED ACCORDION
// ========================================
function initProcessTabs() {
  const tabs = document.querySelectorAll('.proc-tab');
  if (tabs.length === 0) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      if (tab.classList.contains('active')) return;
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });
}

// ========================================
// 9. INTERACTIVE PROCESS PANELS
// ========================================
function initInteractiveProcessPanels() {
  const panels = document.querySelectorAll('.process-panel');

  if (panels.length === 0) return;

  panels.forEach(panel => {
    panel.addEventListener('click', () => {
      // Remove active from all panels
      panels.forEach(p => p.classList.remove('active'));
      // Add active to the clicked panel
      panel.classList.add('active');
    });
  });
}

// ========================================
// 10. FAQ ACCORDION
// ========================================
function initFAQAccordion() {
  const faqQuestions = document.querySelectorAll('.faq-question');

  if (faqQuestions.length === 0) return;

  faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
      const answer = question.nextElementSibling;

      // Close other open answers
      faqQuestions.forEach(q => {
        if (q !== question && q.classList.contains('active')) {
          q.classList.remove('active');
          q.nextElementSibling.style.maxHeight = null;
        }
      });

      // Toggle current answer
      question.classList.toggle('active');
      if (answer.style.maxHeight) {
        answer.style.maxHeight = null;
      } else {
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}

// ========================================
// 11. CURSOR SPOTLIGHT EFFECT
// ========================================
function initCursorSpotlight() {
  const body = document.querySelector('body');
  if (!body) return;

  body.addEventListener('mousemove', e => {
    body.style.setProperty('--x', e.clientX + 'px');
    body.style.setProperty('--y', e.clientY + 'px');
  });
}

// ========================================
// 12. GSAP PACKAGES ANIMATION
// ========================================
function initGSAPPackages() {
  // Check if GSAP and ScrollTrigger are loaded
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    return;
  }

  // Check if packages container exists
  const packagesContainer = document.getElementById('packages-container');
  if (!packagesContainer) return;

  gsap.registerPlugin(ScrollTrigger);

  let tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#packages-container",
      start: "top top",
      end: "bottom bottom",
      pin: "#packages-sticky-title",
      scrub: 1,
      anticipatePin: 1
    }
  });

  // 1. Title scales up
  tl.to("#packages-sticky-title h2", {
    scale: 1.5,
    ease: "power1.inOut"
  }, 0);

  // 2. Panel 1 (Audit)
  tl.fromTo(".panel-1",
    { opacity: 0, x: "100vw", y: "-50vh" },
    { opacity: 1, x: "0", y: "0", scale: 1, ease: "power2.in" },
    "<"
  );
  tl.to(".panel-1", { opacity: 0, scale: 0.8, ease: "power2.out" }, "+=0.5");

  // 3. Panel 2 (Starter)
  tl.fromTo(".panel-2",
    { opacity: 0, x: "-100vw", y: "50vh" },
    { opacity: 1, x: "0", y: "0", scale: 1, ease: "power2.in" }
  );
  tl.to(".panel-2", { opacity: 0, scale: 0.8, ease: "power2.out" }, "+=0.5");

  // 4. Panel 3 (Local Pro)
  tl.fromTo(".panel-3",
    { opacity: 0, x: "100vw", y: "50vh" },
    { opacity: 1, x: "0", y: "0", scale: 1, ease: "power2.in" }
  );
  tl.to(".panel-3", { opacity: 0, scale: 0.8, ease: "power2.out" }, "+=0.5");

  // 5. Panel 4 (Business Core)
  tl.fromTo(".panel-4",
    { opacity: 0, x: "-100vw", y: "-50vh" },
    { opacity: 1, x: "0", y: "0", scale: 1, ease: "power2.in" }
  );
  tl.to(".panel-4", { opacity: 0, scale: 0.8, ease: "power2.out" }, "+=0.5");

  // 6. Panel 5 (Elite)
  tl.fromTo(".panel-5",
    { opacity: 0, scale: 0.5 },
    { opacity: 1, scale: 1.1, ease: "power2.in" }
  );

  // 7. Final title color change
  tl.to("#packages-sticky-title h2", {
    color: getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim(),
    ease: "power1.in"
  }, "<");
}

// (Work carousel replaced by initWorkMedia — staggered editorial layout)

// ========================================
// 15. ATOM SYSTEM — SCROLL-DRIVEN ORBITAL RINGS
// One persistent element: rings draw once per major
// section and stay drawn; fully formed by the last one.
// ========================================
function initAtomSystem() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  const atom = document.querySelector('.atom-system');
  if (!atom) return;

  gsap.registerPlugin(ScrollTrigger);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The atom lives in the hero only. All three rings stroke-draw in
  // right after load (staggered) — no per-section triggers.
  ['.ring-wrap-1 circle', '.ring-wrap-2 circle', '.ring-wrap-3 circle'].forEach(function(sel, i) {
    const el = document.querySelector(sel);
    if (!el || reduceMotion) return;

    const len = el.getTotalLength();
    gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(el, {
      strokeDashoffset: 0,
      duration: 1.6,
      ease: 'power2.out',
      delay: 0.35 + i * 0.3
    });
  });

  // (Damped mouse parallax lives in initMouseParallax — .atom-anchor layer)
}

// ========================================
// 15B. SERVICES — CURVED PATH + MOTIONPATH BALL
// A dotted S-curve is generated through the stops in
// pixel space; the ball follows it scrubbed to scroll.
// ========================================
function initServicePath() {
  const path = document.querySelector('.svc-path');
  if (!path) return;

  const ball = path.querySelector('.svc-path-ball');
  const curveSvg = path.querySelector('.svc-curve');
  const curvePath = path.querySelector('.svc-curve-path');
  const stops = Array.prototype.slice.call(path.querySelectorAll('.svc-stop'));
  if (!stops.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const hasMotionPath = typeof MotionPathPlugin !== 'undefined';

  // Generate the dotted S-curve through the stops
  function buildCurve() {
    if (!curveSvg || !curvePath) return;
    const w = path.clientWidth;
    const h = path.clientHeight;
    curveSvg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);

    const isMobile = window.innerWidth <= 768;
    const cx = isMobile ? 16 : w / 2;
    const amp = isMobile ? 0 : Math.min(w * 0.14, 190);

    const pts = stops.map(function(stop, i) {
      const side = (i % 2 === 0) ? -1 : 1; // curve bulges opposite the content
      return { x: cx + side * amp, y: stop.offsetTop + 44 };
    });

    let d = 'M ' + cx + ' 0';
    let prev = { x: cx, y: 0 };
    pts.forEach(function(p) {
      const midY = (prev.y + p.y) / 2;
      d += ' C ' + prev.x + ' ' + midY + ' ' + p.x + ' ' + midY + ' ' + p.x + ' ' + p.y;
      prev = p;
    });
    const endY = h - 8;
    const endMidY = (prev.y + endY) / 2;
    d += ' C ' + prev.x + ' ' + endMidY + ' ' + cx + ' ' + endMidY + ' ' + cx + ' ' + endY;

    curvePath.setAttribute('d', d);
  }

  // Content must never depend on the animation layer to be visible
  if (reduceMotion || !hasGsap) {
    stops.forEach(function(stop) { stop.classList.add('revealed'); });
    if (ball) ball.style.display = 'none';
    buildCurve();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  if (hasMotionPath) gsap.registerPlugin(MotionPathPlugin);

  // Each stop reveals as the ball reaches it (reveal persists);
  // focus — full opacity — follows the ball, others sit dimmed
  function setActive(stop) {
    stops.forEach(function(s) { s.classList.toggle('active', s === stop); });
  }

  stops.forEach(function(stop, i) {
    ScrollTrigger.create({
      trigger: stop,
      start: 'top 62%',
      onEnter: function() {
        stop.classList.add('revealed');
        setActive(stop);
      },
      onEnterBack: function() { setActive(stop); },
      onLeaveBack: function() {
        if (i > 0) setActive(stops[i - 1]);
      }
    });
  });

  if (!ball) return;

  let tween = null;

  function buildBallMotion() {
    buildCurve();
    if (tween) {
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
      tween = null;
    }
    gsap.set(ball, { x: 0, y: 0 });

    const trigger = {
      trigger: path,
      start: 'top 62%',
      end: 'bottom 62%',
      scrub: 1
    };

    if (hasMotionPath && curvePath) {
      tween = gsap.to(ball, {
        motionPath: {
          path: curvePath,
          align: curvePath,
          alignOrigin: [0.5, 0.5]
        },
        ease: 'none',
        scrollTrigger: trigger
      });
    } else {
      // Fallback: straight travel down the section
      tween = gsap.to(ball, {
        y: path.clientHeight - 16,
        ease: 'none',
        scrollTrigger: trigger
      });
    }
  }

  buildBallMotion();
  window.addEventListener('load', buildBallMotion);

  let resizeTimer = null;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildBallMotion, 250);
  });
}

// ========================================
// 15C. MOUSE PARALLAX — atom layer drifts a few px
// opposite the cursor, heavily damped. Desktop only.
// ========================================
function initMouseParallax() {
  if (typeof gsap === 'undefined') return;
  const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isMobile) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const target = document.querySelector('.atom-anchor');
  if (!target) return;

  const xTo = gsap.quickTo(target, 'x', { duration: 1.4, ease: 'power2.out' });
  const yTo = gsap.quickTo(target, 'y', { duration: 1.4, ease: 'power2.out' });

  window.addEventListener('mousemove', function(e) {
    const nx = (e.clientX / window.innerWidth) - 0.5;
    const ny = (e.clientY / window.innerHeight) - 0.5;
    xTo(nx * -18);
    yTo(ny * -14);
  }, { passive: true });
}

// ========================================
// 15D. SECTION REVEALS — word-by-word headings,
// body copy fades in after. Once, no replay.
// ========================================
function initSectionReveals() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.registerPlugin(ScrollTrigger);

  const headings = document.querySelectorAll(
    '.section-headline, .work-headline, .abt-headline, .abt-section-headline, .abt-founder-name'
  );
  headings.forEach(function(el) {
    if (el.hasAttribute('data-word-reveal') || el.hasAttribute('data-cta-reveal')) return;
    if (el.dataset.revealBound) return;
    el.dataset.revealBound = '1';

    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function(w) {
      return '<span class="rw-mask"><span class="rw-word">' + w + '</span></span>';
    }).join(' ');

    gsap.fromTo(el.querySelectorAll('.rw-word'),
      { yPercent: 110 },
      {
        yPercent: 0,
        duration: 0.7,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 82%', once: true }
      }
    );
  });

  const fades = document.querySelectorAll(
    '.section-label, .work-label, .abt-label, .section-subline, .work-subline, .abt-subline, .abt-paragraph, .faq-item'
  );
  fades.forEach(function(el) {
    if (el.dataset.revealBound) return;
    el.dataset.revealBound = '1';
    gsap.fromTo(el,
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        delay: 0.15,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      }
    );
  });
}

// ========================================
// 15E. PARALLAX LAYERS — [data-parallax] imagery moves
// at a slower rate than content. Subtle, desktop only.
// ========================================
function initParallaxLayers() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isMobile) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll('[data-parallax]').forEach(function(el) {
    const strength = parseFloat(el.getAttribute('data-parallax')) || 0;
    if (!strength) return;
    gsap.fromTo(el,
      { yPercent: -strength },
      {
        yPercent: strength,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1
        }
      }
    );
  });
}

// ========================================
// 15F. WORK — reveal once + lazy play/pause videos
// only while they're in the viewport
// ========================================
function initWorkMedia() {
  const items = Array.prototype.slice.call(document.querySelectorAll('.work-item'));
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(function(item) {
      item.classList.add('revealed');
      const v = item.querySelector('video');
      if (v) {
        const p = v.play();
        if (p && p.catch) p.catch(function() {});
      }
    });
    return;
  }

  const revealObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  const playObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      const v = entry.target.querySelector('video');
      if (!v) return;
      if (entry.isIntersecting) {
        const p = v.play();
        if (p && p.catch) p.catch(function() {});
      } else {
        v.pause();
      }
    });
  }, { threshold: 0.15, rootMargin: '120px 0px' });

  items.forEach(function(item) {
    revealObserver.observe(item);
    playObserver.observe(item);
  });
}

// ========================================
// 16. THANK YOU PAGE COUNTDOWN
// ========================================
function initThankYouCountdown() {
  const countdownText = document.getElementById('countdown-text');
  if (!countdownText) return;

  const urlParams = new URLSearchParams(window.location.search);

  if (urlParams.get('from_payment') === 'true') {
    let seconds = 6;
    countdownText.textContent = `Redirecting to home in ${seconds}s…`;

    const timer = setInterval(() => {
      seconds--;
      if (seconds > 0) {
        countdownText.textContent = `Redirecting to home in ${seconds}s…`;
      } else {
        countdownText.textContent = "Redirecting…";
        clearInterval(timer);
        window.location.href = "index.html";
      }
    }, 1000);
  } else {
    countdownText.style.display = 'none';
  }
}

// ========================================
// 17. SCROLL-BASED ANIMATIONS (Homepage)
// ========================================
function initScrollAnimations() {
  const wrapper = document.querySelector('.founder-scroll-wrapper');
  const founderSection = document.querySelector('.ux-founder');
  if (!wrapper || !founderSection) return;

  // --- Word-by-word reveal for label + headline ---
  const wordRevealEls = document.querySelectorAll('[data-word-reveal]');
  wordRevealEls.forEach(el => {
    const text = el.textContent.trim();
    el.innerHTML = text.split(/\s+/).map(word =>
      `<span class="word-reveal-span">${word}</span>`
    ).join(' ');
  });

  // --- Line-by-line reveal for body paragraph ---
  const lineRevealEls = document.querySelectorAll('[data-line-reveal]');
  lineRevealEls.forEach(el => {
    const html = el.innerHTML.trim();
    const lines = html.split(/\n/).map(l => l.trim()).filter(l => l.length > 0);
    el.innerHTML = lines.map(line =>
      `<span class="line-reveal-item">${line}</span>`
    ).join('');
  });

  // Gather elements
  const founderContent = document.querySelector('.ux-founder-content');
  const wordSpans = founderContent ? Array.from(founderContent.querySelectorAll('.word-reveal-span')) : [];
  const lineItems = founderContent ? Array.from(founderContent.querySelectorAll('.line-reveal-item')) : [];
  const founderImage = document.querySelector('.anim-founder-image');
  const img = founderImage ? founderImage.querySelector('img') : null;
  const buildings = document.querySelectorAll('.skyline .building');
  const btnEl = founderContent ? founderContent.querySelector('.btn-ghost, .ux-btn-hover') : null;

  // Sort buildings by data-delay for staggered animation
  const buildingArr = Array.from(buildings);
  const maxDelay = Math.max(...buildingArr.map(b => parseInt(b.dataset.delay || 0, 10)), 1);

  let ticking = false;

  function onScroll() {
    const wrapperRect = wrapper.getBoundingClientRect();
    const wrapperHeight = wrapper.offsetHeight;
    const viewH = window.innerHeight;

    // scrolled = how far we've scrolled INTO the wrapper
    // The sticky section stays visible for (wrapperHeight - viewH) pixels of scroll
    const stickyRange = wrapperHeight - viewH;
    const scrolled = -wrapperRect.top; // 0 when wrapper top is at viewport top
    const progress = Math.min(Math.max(scrolled / stickyRange, 0), 1);

    // =============================================
    // PHASE 1: 0% – 40% → Image zooms from huge to normal
    // =============================================
    const imageProgress = Math.min(progress / 0.4, 1);
    const imageEased = imageProgress * imageProgress * (3 - 2 * imageProgress);

    if (img) {
      const startScale = window.innerWidth <= 480 ? 2.0 : (window.innerWidth <= 768 ? 2.2 : 2.5);
      const scale = startScale - ((startScale - 1) * imageEased);
      // Push image down when zoomed so head stays in viewport
      const startShift = window.innerWidth <= 480 ? 0 : (window.innerWidth <= 768 ? 0 : 0);
      const shiftY = startShift * (1 - imageEased);
      img.style.transform = 'scale(' + scale + ') translateY(' + shiftY + 'px)';
    }

    // =============================================
    // PHASE 2: 15% – 55% → Buildings grow up individually (staggered)
    // =============================================
    buildingArr.forEach(b => {
      const delay = parseInt(b.dataset.delay || 0, 10);
      // Each building starts at a slightly different point
      const bStart = 0.15 + (delay / maxDelay) * 0.15; // 0.15 to 0.30
      const bEnd = bStart + 0.25; // each takes 25% of scroll range
      const bProgress = Math.min(Math.max((progress - bStart) / (bEnd - bStart), 0), 1);
      const bEased = bProgress * bProgress * (3 - 2 * bProgress);

      b.style.transform = 'scaleY(' + bEased + ')';
      b.style.opacity = bEased;
    });

    // =============================================
    // PHASE 3: 50% – 75% → "BUILT BY" + "The Person Behind the System" word reveal
    // =============================================
    const wordStart = 0.45;
    const wordEnd = 0.65;
    const wordRange = wordEnd - wordStart;
    const wordProgress = Math.min(Math.max((progress - wordStart) / wordRange, 0), 1);

    // =============================================
    // Content visibility: hide until image is fully scaled down
    // =============================================
    if (founderContent) {
      if (progress >= 0.42) {
        founderContent.style.opacity = '1';
        founderContent.style.zIndex = '5';
      } else {
        founderContent.style.opacity = '0';
        founderContent.style.zIndex = '';
      }
    }

    wordSpans.forEach((span, i) => {
      const threshold = i / wordSpans.length;
      if (wordProgress >= threshold) {
        span.classList.add('revealed');
      } else {
        span.classList.remove('revealed');
      }
    });

    // =============================================
    // PHASE 4: 72% – 95% → Body text line-by-line fade up (after "System" is fully visible)
    // =============================================
    const lineStart = 0.72;
    const lineEnd = 0.95;
    const lineRange = lineEnd - lineStart;
    const lineProgress = Math.min(Math.max((progress - lineStart) / lineRange, 0), 1);

    lineItems.forEach((item, i) => {
      const threshold = (i + 1) / (lineItems.length + 1);
      if (lineProgress > 0 && lineProgress >= threshold) {
        item.classList.add('revealed');
      } else {
        item.classList.remove('revealed');
      }
    });

    // Show the CTA button at the very end
    if (btnEl) {
      if (progress > 0.95) {
        btnEl.style.opacity = '1';
        btnEl.style.transform = 'translateY(0)';
      } else {
        btnEl.style.opacity = '0';
        btnEl.style.transform = 'translateY(20px)';
      }
    }

    ticking = false;
  }

  // Set initial state for founder content (hidden until image scales down)
  if (founderContent) {
    founderContent.style.opacity = '0';
  }

  // Set initial state for CTA button
  if (btnEl) {
    btnEl.style.opacity = '0';
    btnEl.style.transform = 'translateY(20px)';
    btnEl.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
  }

  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll(); // initial
}

// (Work section reveal handled by initSectionReveals + initWorkMedia)

// ========================================
// 19. PROCESS SECTION STAGGERED REVEAL
// ========================================
function initProcessReveal() {
  const tabs = document.querySelectorAll('.proc-tab');
  if (tabs.length === 0) return;

  const section = document.querySelector('.ux-process');
  if (!section) return;

  // No observer support → content must still be visible
  if (!('IntersectionObserver' in window)) {
    tabs.forEach(function(tab) { tab.classList.add('scroll-revealed'); });
    return;
  }

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        tabs.forEach(function(tab, i) {
          setTimeout(function() {
            tab.classList.add('scroll-revealed');
          }, i * 120);
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.1 });

  observer.observe(section);
}

// ========================================
// 20. CTA SECTION SCROLL WORD REVEAL
// ========================================
function initCTAScrollAnimation() {
  var wrapper = document.querySelector('.cta-scroll-wrapper');
  var ctaSection = document.querySelector('.ux-big-cta');
  if (!wrapper || !ctaSection) return;

  // Split CTA title into word spans
  var titleEl = ctaSection.querySelector('[data-cta-reveal]');
  if (titleEl) {
    var text = titleEl.textContent.trim();
    titleEl.innerHTML = text.split(/\s+/).map(function(word) {
      return '<span class="cta-word-span">' + word + '</span>';
    }).join(' ');
  }

  var wordSpans = titleEl ? Array.from(titleEl.querySelectorAll('.cta-word-span')) : [];
  var smallText = ctaSection.querySelector('.cta-small-text');
  var ctaBtn = ctaSection.querySelector('.big-cta-btn');

  // Background image (hands) fades up on the same scroll progress as the words
  var ctaBg = ctaSection.querySelector('.cta-bg img');
  var CTA_BG_MAX = 0.22;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ctaBg && !reduceMotion) ctaBg.style.opacity = '0'; // start hidden, ramp on scroll

  // Add animation classes
  if (smallText) smallText.classList.add('anim-cta');
  if (ctaBtn) ctaBtn.classList.add('anim-cta');

  var ticking = false;

  function onScroll() {
    var wrapperRect = wrapper.getBoundingClientRect();
    var wrapperHeight = wrapper.offsetHeight;
    var viewH = window.innerHeight;

    var stickyRange = wrapperHeight - viewH;

    // If wrapper is not tall enough for sticky scroll (mobile), reveal everything immediately
    if (stickyRange <= 0) {
      if (smallText) smallText.classList.add('revealed');
      wordSpans.forEach(function(span) { span.classList.add('revealed'); });
      if (ctaBtn) ctaBtn.classList.add('revealed');
      if (ctaBg) ctaBg.style.opacity = CTA_BG_MAX; // no sticky range → show image
      ticking = false;
      return;
    }

    var scrolled = -wrapperRect.top;
    var progress = Math.min(Math.max(scrolled / stickyRange, 0), 1);

    // Background image: opacity 0 → CTA_BG_MAX across the first 60% of scroll
    if (ctaBg && !reduceMotion) {
      var imgProgress = Math.min(progress / 0.6, 1);
      ctaBg.style.opacity = (imgProgress * CTA_BG_MAX).toFixed(3);
    }

    // Phase 1: 0% – 20% → "Stop Wandering?" fades in
    if (smallText) {
      if (progress > 0.05) {
        smallText.classList.add('revealed');
      }
    }

    // Phase 2: 15% – 75% → Word-by-word blur reveal for title
    var wordStart = 0.15;
    var wordEnd = 0.75;
    var wordRange = wordEnd - wordStart;
    var wordProgress = Math.min(Math.max((progress - wordStart) / wordRange, 0), 1);

    wordSpans.forEach(function(span, i) {
      var threshold = i / wordSpans.length;
      if (wordProgress >= threshold) {
        span.classList.add('revealed');
      }
    });

    // Phase 3: 80%+ → Button fades in
    if (ctaBtn) {
      if (progress > 0.80) {
        ctaBtn.classList.add('revealed');
      }
    }

    ticking = false;
  }

  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();
}

// ========================================
// 21. STATS BAR COUNT-UP ANIMATION
// ========================================
function initStatsCountUp() {
  var numbers = document.querySelectorAll('.stats-bar-number[data-count]');
  if (!numbers.length) return;

  var animated = false;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !animated) {
        animated = true;
        numbers.forEach(function(el) {
          var target = parseInt(el.getAttribute('data-count'), 10);
          var suffix = el.getAttribute('data-suffix') || '';
          var duration = 1800;
          var start = 0;
          var startTime = null;

          function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            // Ease-out cubic
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = Math.floor(eased * target);
            el.textContent = current + suffix;
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = target + suffix;
            }
          }
          requestAnimationFrame(step);
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });

  var statsSection = document.querySelector('.ux-stats-bar');
  if (statsSection) observer.observe(statsSection);
}
// ========================================
// 22. PROCESS — FULL-SCREEN SEQUENTIAL TAKEOVER
// Pinned, scroll-scrubbed. Each step owns the viewport,
// holds, fades out; the next arrives. One at a time.
// ========================================
function initProcessTakeover() {
  var stage = document.querySelector('.proc-stage');
  if (!stage) return;

  var steps = Array.prototype.slice.call(stage.querySelectorAll('.proc-step'));
  if (steps.length < 2) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

  // Fallback: readable stacked steps with drawn art
  if (reduceMotion || !hasGsap) {
    steps.forEach(function(step) {
      step.querySelectorAll('.proc-art *').forEach(function(el) {
        el.style.strokeDasharray = 'none';
        el.style.strokeDashoffset = '0';
      });
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  stage.classList.add('proc-pinned');

  // Prepare art strokes for draw-in
  steps.forEach(function(step) {
    step.querySelectorAll('.proc-art *').forEach(function(el) {
      gsap.set(el, { strokeDasharray: 100, strokeDashoffset: 100 });
    });
  });

  var tl = gsap.timeline({
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: '+=' + (steps.length * 90) + '%',
      pin: true,
      scrub: 1,
      anticipatePin: 1
    }
  });

  steps.forEach(function(step, i) {
    var art = step.querySelectorAll('.proc-art *');
    var content = step.querySelectorAll('.proc-step-num, .proc-step-title, .proc-step-desc');

    // arrive
    tl.set(step, { visibility: 'visible' }, i * 3);
    tl.fromTo(step, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, i * 3);
    tl.fromTo(content, { y: 44 }, { y: 0, duration: 0.9, ease: 'power2.out', stagger: 0.08 }, i * 3);
    tl.to(art, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out', stagger: 0.05 }, i * 3 + 0.15);

    // hold happens implicitly between arrive and leave

    // leave (except the final step)
    if (i < steps.length - 1) {
      tl.to(step, { opacity: 0, duration: 0.55, ease: 'none' }, i * 3 + 2.3);
      tl.set(step, { visibility: 'hidden' }, i * 3 + 2.9);
    }
  });
}

// ========================================
// 23. ROOK GRID — chessboard texture, mouse-reactive
// Canvas layer: faint orthogonal grid; the cell under
// the cursor glows terracotta and decays over ~0.6s.
// ========================================
function initRookGrid() {
  var isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isTouch) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas');
  canvas.id = 'rook-grid';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);

  var ctx = canvas.getContext('2d');
  var CELL = 72;
  var cells = {}; // "cx,cy" -> alpha
  var raf = null;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = 0.5; x < window.innerWidth; x += CELL) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, window.innerHeight);
    }
    for (var y = 0.5; y < window.innerHeight; y += CELL) {
      ctx.moveTo(0, y);
      ctx.lineTo(window.innerWidth, y);
    }
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    drawGrid();
    var active = false;
    for (var key in cells) {
      var a = cells[key];
      if (a <= 0.004) { delete cells[key]; continue; }
      active = true;
      var parts = key.split(',');
      ctx.fillStyle = 'rgba(156, 74, 45, ' + a.toFixed(3) + ')';
      ctx.fillRect(parts[0] * CELL + 1, parts[1] * CELL + 1, CELL - 2, CELL - 2);
      cells[key] = a * 0.92; // ~0.6s decay at 60fps
    }
    if (active) {
      raf = requestAnimationFrame(draw);
    } else {
      raf = null;
    }
  }

  window.addEventListener('mousemove', function(e) {
    var key = Math.floor(e.clientX / CELL) + ',' + Math.floor(e.clientY / CELL);
    cells[key] = 0.12;
    if (!raf) raf = requestAnimationFrame(draw);
  }, { passive: true });

  // Grid appears once the user is below the hero
  function gateGrid() {
    canvas.classList.toggle('grid-on', window.scrollY > window.innerHeight * 0.7);
  }
  window.addEventListener('scroll', gateGrid, { passive: true });
  window.addEventListener('resize', resize);
  resize();
  gateGrid();
}

// ========================================
// 24. SCROLL RAIL — thin progress line, right edge
// ========================================
function initScrollRail() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var rail = document.createElement('div');
  rail.className = 'scroll-rail';
  rail.setAttribute('aria-hidden', 'true');
  rail.innerHTML = '<div class="scroll-rail-fill"></div>';
  document.body.appendChild(rail);

  var fill = rail.firstChild;
  var ticking = false;

  function update() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    fill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    ticking = false;
  }

  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  update();
}

// ========================================
// 25. CONTACT FORM — posts JSON to Google Apps Script.
// Until the webhook URL is set, falls back to a prefilled
// WhatsApp message so no lead is ever lost.
// ========================================
var CONTACT_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbyCCR_353fQH0QjBwjtaRSqu3mWPdJ39GsMbpRg4vXDkm1nSJMXZQQV18Zk3vB5pE6CJA/exec'; // paste the Apps Script Web App URL here

function initContactForm() {
  var form = document.getElementById('contact-form');
  if (!form) return;

  var success = document.getElementById('contact-success');

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    var data = {
      name: (form.name.value || '').trim(),
      email: (form.email.value || '').trim(),
      phone: (form.phone.value || '').trim(),
      website: (form.website.value || '').trim(),
      budget: form.budget.value || '',
      details: (form.details.value || '').trim(),
      page: location.href,
      submittedAt: new Date().toISOString()
    };

    if (!data.name || !data.email) {
      [form.name, form.email].forEach(function(field) {
        field.style.borderColor = field.value.trim() ? '' : 'var(--color-primary)';
      });
      return;
    }

    function showSuccess() {
      form.style.display = 'none';
      if (success) success.classList.add('visible');
    }

    if (CONTACT_WEBHOOK_URL) {
      fetch(CONTACT_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data)
      }).then(showSuccess).catch(showSuccess); // optimistic
    } else {
      // No webhook configured yet — route the lead through WhatsApp
      var msg = 'New project enquiry — IONROOK\n'
        + 'Name: ' + data.name + '\n'
        + 'Email: ' + data.email + '\n'
        + (data.phone ? 'Phone: ' + data.phone + '\n' : '')
        + (data.website ? 'Site: ' + data.website + '\n' : '')
        + (data.budget ? 'Budget: ' + data.budget + '\n' : '')
        + (data.details ? 'Details: ' + data.details : '');
      window.open('https://wa.me/917200828977?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      showSuccess();
    }
  });
}

// ========================================
// 26. ABOUT PORTRAIT — scales down slightly on scroll
// ========================================
function initAboutPortrait() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var portrait = document.querySelector('.abt-portrait img');
  if (!portrait) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.fromTo(portrait, { scale: 1.06 }, {
    scale: 0.97,
    ease: 'none',
    scrollTrigger: {
      trigger: '.abt-founder',
      start: 'top 80%',
      end: 'bottom 20%',
      scrub: 1
    }
  });
}

// ========================================
// 27. FOOTER REVEAL — content unfolds from its box
// only once the user reaches the end of the page
// ========================================
function initFooterReveal() {
  var footer = document.querySelector('.rk-footer');
  if (!footer) return;

  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    footer.classList.add('footer-revealed');
    return;
  }

  var obs = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        footer.classList.add('footer-revealed');
        obs.disconnect();
      }
    });
  }, { threshold: 0.35 });

  obs.observe(footer);
}

// ========================================
// 28. PAGE TRANSITIONS — the grid fills terracotta on the
// way out, then retracts to reveal the next page
// ========================================
function initPageTransitions() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var COLS = 10, ROWS = 6;
  var overlay = document.createElement('div');
  overlay.className = 'page-wipe';
  overlay.setAttribute('aria-hidden', 'true');
  for (var r = 0; r < ROWS; r++) {
    for (var c = 0; c < COLS; c++) {
      var cell = document.createElement('span');
      cell.style.transitionDelay = ((c + r) * 24) + 'ms';
      overlay.appendChild(cell);
    }
  }
  document.body.appendChild(overlay);

  var EXIT_TOTAL = (COLS + ROWS) * 24 + 380;

  // Programmatic navigation through the wipe — used by the mobile
  // menu so the letter-flip can play before the transition starts.
  window.rkNavigate = function(href) {
    var url;
    try { url = new URL(href, location.href); } catch (err) { location.href = href; return; }
    if (url.pathname === location.pathname) { location.href = url.href; return; }
    sessionStorage.setItem('rkWipe', '1');
    overlay.classList.add('cover');
    setTimeout(function() { location.href = url.href; }, EXIT_TOTAL);
  };

  // Arriving via a wipe: start covered, then retract cell by cell
  if (sessionStorage.getItem('rkWipe')) {
    sessionStorage.removeItem('rkWipe');
    overlay.classList.add('instant', 'cover');
    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        overlay.classList.remove('instant');
        overlay.classList.remove('cover');
      });
    });
  }

  // Leaving: intercept internal page links and fill the grid first
  document.addEventListener('click', function(e) {
    var a = e.target.closest('a');
    if (!a || a.target === '_blank' || e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    var href = a.getAttribute('href') || '';
    if (!href || /^(mailto:|tel:|javascript:)/i.test(href)) return;

    var url;
    try { url = new URL(href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) return; // same-page anchor

    e.preventDefault();
    sessionStorage.setItem('rkWipe', '1');
    overlay.classList.add('cover');
    setTimeout(function() { location.href = url.href; }, EXIT_TOTAL);
  });
}

// ========================================
// 29. FULLSCREEN MENU — close button + letter-flip links
// ========================================
function initFullscreenMenu() {
  var drawer = document.querySelector('.ux-side-drawer');
  if (!drawer) return;

  // Close button (top-right), created once
  if (!drawer.querySelector('.ux-drawer-close')) {
    var close = document.createElement('button');
    close.className = 'ux-drawer-close';
    close.setAttribute('aria-label', 'Close Menu');
    close.innerHTML = '<span></span><span></span>';
    close.addEventListener('click', function() {
      document.body.classList.remove('menu-is-active');
    });
    drawer.appendChild(close);
  }

  // Split each link into letters for the staggered flip hover
  drawer.querySelectorAll('.ux-drawer-link').forEach(function(link) {
    if (link.querySelector('.lt')) return;
    var text = link.textContent.trim();
    link.textContent = '';
    text.split('').forEach(function(ch, i) {
      var s = document.createElement('span');
      s.className = 'lt';
      s.style.setProperty('--i', i);
      s.textContent = ch;
      link.appendChild(s);
    });
  });

  // Touch devices have no hover: a tap plays the letter flip first,
  // then hands off to the page wipe so the transition feels seamless.
  var isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isTouch) {
    var navigating = false;
    drawer.querySelectorAll('.ux-drawer-link').forEach(function(link) {
      link.addEventListener('click', function(e) {
        e.preventDefault(); // also stops the generic wipe handler (defaultPrevented)
        if (navigating) return;

        var href = link.getAttribute('href') || '';
        var url;
        try { url = new URL(href, location.href); } catch (err) { url = null; }

        // flip time: last letter delay + flip duration
        var letters = link.querySelectorAll('.lt').length;
        var flipMs = (letters - 1) * 45 + 550;

        link.classList.add('lt-play');

        // Same page (e.g. tapping "Home" on the homepage): flip, then just close
        if (url && url.pathname === location.pathname) {
          setTimeout(function() {
            document.body.classList.remove('menu-is-active');
            setTimeout(function() { link.classList.remove('lt-play'); }, 600);
          }, flipMs);
          return;
        }

        navigating = true;
        setTimeout(function() {
          if (typeof window.rkNavigate === 'function') {
            window.rkNavigate(href);
          } else {
            location.href = href;
          }
        }, flipMs + 60);
      });
    });
  }
}

// ========================================
// 30. HERO HEADLINE ROTATOR — phrases flip through on rotateX
// ========================================
function initHeadlineRotator() {
  var rotator = document.querySelector('.hero-rotator');
  if (!rotator) return;

  // Reduced motion: keep the single static phrase
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var phrases = [
    'systems that sell.',
    'websites that convert.',
    'funnels that close.',
    'automations that work.',
    'brands that stick.'
  ];

  rotator.innerHTML = '';
  var els = phrases.map(function(text, i) {
    var em = document.createElement('em');
    em.className = 'accent rot-phrase' + (i === 0 ? ' is-active' : '');
    em.textContent = text;
    rotator.appendChild(em);
    return em;
  });

  var idx = 0;
  setInterval(function() {
    var current = els[idx];
    idx = (idx + 1) % els.length;
    var next = els[idx];

    current.classList.remove('is-active');
    current.classList.add('is-out');
    next.classList.add('is-active');

    setTimeout(function() { current.classList.remove('is-out'); }, 600);
  }, 3000);
}

// ========================================
// 31. ABOUT DASHBOARD — charts/bars/meter animate in
// once the dashboard scrolls into view
// ========================================
function initAboutDash() {
  var dash = document.querySelector('.abt-dash');
  if (!dash) return;

  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dash.classList.add('dash-in');
    return;
  }

  var obs = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        dash.classList.add('dash-in');
        obs.disconnect();
      }
    });
  }, { threshold: 0.2 });

  obs.observe(dash);
}

// ========================================
// 32. GLOBAL REVEAL — any .reveal element fades/rises in
// once on scroll. Works on every page (about had its own
// inline handler; this makes services/others work too).
// ========================================
function initReveals() {
  var els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!els.length) return;

  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(function(el) { el.classList.add('visible'); });
    return;
  }

  var obs = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(function(el) { obs.observe(el); });
}
