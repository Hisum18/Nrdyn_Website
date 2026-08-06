// boot.js — shared boot logic for all Nrdyn pages
(function () {
  // Course filters (Training). Deliberately outside boot(): that function waits
  // on Three.js, so filtering used to stop working entirely if the 3D scene was
  // slow, blocked or absent. Filtering a catalogue has nothing to do with a
  // canvas.
  (function initCourseFilters() {
    const pills = document.querySelectorAll('.train-filter-pill');
    if (!pills.length) return;
    const cards = document.querySelectorAll('.course-card[data-cat]');
    const count = document.querySelector('.train-filter-count');
    if (!cards.length) return;

    function apply(filter) {
      let shown = 0;
      cards.forEach(function (c) {
        const match = filter === 'all' || c.dataset.cat === filter;
        c.hidden = !match;
        if (match) shown++;
      });
      if (count) {
        count.textContent = shown === cards.length
          ? 'Showing all ' + cards.length + ' certifications'
          : 'Showing ' + shown + ' of ' + cards.length + ' certifications';
      }
    }

    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        pills.forEach(function (x) {
          const on = x === p;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        apply(p.dataset.filter);
      });
    });

    apply('all');
  })();

  // Nav state runs before the canvas guard below and is independent of the 3D
  // scene, so the header still behaves if Three.js is slow, blocked, or absent.
  (function initNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    let ticking = false;
    let sceneActive = true;
    function update() {
      nav.classList.toggle('is-scrolled', window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      nav.style.setProperty('--scroll-progress', max > 0 ? (window.scrollY / max).toFixed(4) : '0');

      // The scene belongs to the hero and nowhere else. It used to settle at a
      // third of strength and carry on behind every section, which meant card
      // surfaces were tinted by whatever particles happened to be behind them
      // and body copy sat on moving specks. It now goes to zero by the end of
      // the first viewport, and the renderer is stopped once it is invisible
      // so the rest of the page costs nothing.
      const past = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.8)));
      const fade = 1 - past;
      document.documentElement.style.setProperty('--scene-fade', fade.toFixed(3));

      const wantScene = fade > 0.01;
      if (wantScene !== sceneActive) {
        sceneActive = wantScene;
        if (window.nrdynScene && window.nrdynScene.setActive) {
          window.nrdynScene.setActive(wantScene);
        }
      }

      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();

    // Mark the current page so the nav shows where you are.
    const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    nav.querySelectorAll('.nav-links a').forEach(function (a) {
      if ((a.getAttribute('href') || '').toLowerCase() === here) {
        a.setAttribute('aria-current', 'page');
      }
    });

    // Build the mobile menu from the links already in the nav, so the two
    // navigations can never drift apart.
    const links = nav.querySelector('.nav-links');
    const cta = nav.querySelector('.nav-cta');
    if (!links) return;

    const toggle = document.createElement('button');
    toggle.className = 'nav-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Open menu');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span></span><span></span><span></span>';

    const panel = document.createElement('div');
    panel.className = 'nav-panel';
    panel.id = 'nav-panel';
    links.querySelectorAll('a').forEach(function (a) {
      const copy = a.cloneNode(true);
      copy.removeAttribute('style');
      panel.appendChild(copy);
    });
    if (cta) {
      const ctaCopy = cta.cloneNode(true);
      ctaCopy.classList.add('nav-cta');
      panel.appendChild(ctaCopy);
    }

    toggle.setAttribute('aria-controls', panel.id);
    // The toggle belongs inside the centred container, not the full-bleed bar,
    // so it tracks the capsule's edge rather than the viewport's.
    (nav.querySelector('.nav-inner') || nav).appendChild(toggle);
    document.body.appendChild(panel);

    let open = false;
    function setOpen(next) {
      open = next;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      panel.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
    }

    toggle.addEventListener('click', function () { setOpen(!open); });

    // Any navigation closes the panel, including same-page anchors.
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open) { setOpen(false); toggle.focus(); }
    });

    document.addEventListener('click', function (e) {
      if (open && !panel.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });

    // Leaving mobile width with the panel open would strand a hidden overlay
    // and a locked body.
    window.addEventListener('resize', function () {
      if (open && window.innerWidth > 800) setOpen(false);
    }, { passive: true });
  })();

  // Entrance animations also run ahead of the canvas guard. They used to live
  // inside the Three.js boot, which meant a slow or blocked CDN left every
  // .reveal element stuck at opacity 0 — the page looked empty rather than
  // un-animated. Nothing here depends on the scene.
  (function initReveal() {
    const targets = document.querySelectorAll('.reveal, .rise');
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('in'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    targets.forEach(el => io.observe(el));

    // Reloading part-way down the page restores the scroll position before the
    // canvas and webfonts have settled the layout, and elements that end up on
    // screen after that reflow can miss their intersection entirely — the
    // section stays at opacity 0 and the visitor gets a blank screen until they
    // happen to scroll. Sweeping once everything has loaded closes that gap.
    // The threshold is deliberately ignored here: if any part of the element is
    // on screen it has already been seen, so there is nothing left to animate.
    function sweep() {
      targets.forEach(el => {
        if (el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    }
    window.addEventListener('load', sweep);
  })();

  // Sweeps the gradient band across [data-shimmer] text. The band itself is CSS
  // (see .hero h1 .accent); this measures it and drives the travel.
  //
  // The band is sized in px rather than percentages so it stays the same
  // physical width whatever the text says, and the layer is wider than the text
  // by a spread on each side so the highlight starts and finishes off the
  // glyphs instead of popping in at the first letter.
  (function initShimmer() {
    const targets = document.querySelectorAll('[data-shimmer]');
    if (!targets.length) return;

    const SPREAD_PER_CHAR = 3;      // px per character, at the reference size
    const MAX_SPREAD = 48;          // before font scaling
    const SPREAD_MID_RATIO = 0.72;  // soft edge as a fraction of the full spread
    const BASE_FONT = 14;           // size SPREAD_PER_CHAR is tuned against
    const SWEEP_MS = 1450;
    const PAUSE_MS = 1000;
    const EASING = 'cubic-bezier(0.45, 0, 0.55, 1)';
    const FALLBACK_WIDTH = 96;
    const ROOT_MARGIN = '160px';
    const SCROLL_IDLE_MS = 120;

    // A transparent text fill with nothing clipping the gradient to the glyphs
    // would erase the word outright, so bail loudly via a class the CSS undoes.
    const clipOK = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' &&
      (CSS.supports('background-clip', 'text') || CSS.supports('-webkit-background-clip', 'text'));
    if (!clipOK) { document.documentElement.classList.add('no-bg-clip-text'); return; }

    const reduced = typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    targets.forEach(function (el) {
      function measure() {
        const textWidth = el.getBoundingClientRect().width || FALLBACK_WIDTH;
        const fontSize = parseFloat(getComputedStyle(el).fontSize) || BASE_FONT;
        const scale = fontSize / BASE_FONT;
        const chars = (el.textContent || '').length;
        const spread = Math.min(chars * SPREAD_PER_CHAR * scale, MAX_SPREAD * scale);
        const layer = Math.max(1, textWidth + spread * 2);
        el.style.setProperty('--gs-spread', spread + 'px');
        el.style.setProperty('--gs-spread-mid', (spread * SPREAD_MID_RATIO) + 'px');
        el.style.backgroundSize = layer + 'px 100%';
        return { start: -spread - layer / 2, end: textWidth + spread - layer / 2 };
      }

      measure();
      // Reduced motion keeps the band, centred and still.
      if (reduced || typeof el.animate !== 'function') return;

      let anim = null, pauseTimer, active = true, stopped = false;

      function sweep() {
        if (stopped) return;
        const { start, end } = measure();
        const next = el.animate(
          [{ backgroundPosition: start + 'px center' },
           { backgroundPosition: end + 'px center' }],
          { duration: SWEEP_MS, easing: EASING, fill: 'forwards' }
        );
        if (!active) next.pause();
        // Cancel the outgoing sweep only once its replacement holds the
        // property, or finished fill:forwards animations stack up every cycle.
        if (anim) anim.cancel();
        anim = next;
        next.onfinish = function () { pauseTimer = setTimeout(sweep, PAUSE_MS); };
      }

      // Idle off-screen, while the page is hidden, and mid-scroll.
      let onScreen = true, pageVisible = !document.hidden, still = true;
      function settle() {
        const next = onScreen && pageVisible && still;
        if (next === active) return;
        active = next;
        if (anim) { active ? anim.play() : anim.pause(); }
      }

      if (typeof IntersectionObserver !== 'undefined') {
        const io = new IntersectionObserver(function (entries) {
          const last = entries[entries.length - 1];
          if (!last) return;
          onScreen = last.isIntersecting;
          settle();
        }, { rootMargin: ROOT_MARGIN });
        io.observe(el);
      }

      document.addEventListener('visibilitychange', function () {
        pageVisible = !document.hidden;
        settle();
      });

      let scrollTimer;
      window.addEventListener('scroll', function () {
        still = false;
        settle();
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(function () { still = true; settle(); }, SCROLL_IDLE_MS);
      }, { passive: true });

      window.addEventListener('resize', measure, { passive: true });
      sweep();
    });
  })();

  // Palette tokens are page identity, not scene configuration. They used to be
  // set inside applyTweaks, which sat behind the canvas guard AND returned
  // early without window.nrdynScene — so a page with no 3D scene silently kept
  // the global default accent instead of its own. Set them first, always.
  // Each division's accent has a fixed counterweight: warm accents pair with a
  // cool support and vice versa, so no page ends up gradient-ing warm into warm.
  const SUPPORT = {
    '#c98a5e': '#8FA8C4',  // terracotta  -> slate blue   (brand, custom AI)
    '#9aa86a': '#D9C9A3',  // olive       -> warm sand    (training)
    '#c4646b': '#E8B79A',  // clay rose   -> soft apricot (marketing)
    '#6e8fa8': '#C9B8A0',  // slate blue  -> warm stone   (aldyn)
    '#7fa9d9': '#A9C4DE',  // sky blue    -> pale blue    (marketing, cool)
  };

  function applyTheme(t) {
    const root = document.documentElement;
    root.classList.toggle('theme-light', t.theme === 'light');
    root.classList.toggle('theme-dark', t.theme !== 'light');
    root.style.setProperty('--accent', t.accent);
    root.style.setProperty('--accent-2', SUPPORT[t.accent.toLowerCase()] || '#C9B8A0');
  }

  const DEFAULTS = { variant: 'agent', theme: 'dark', accent: '#C98A5E', speed: 0.9, intensity: 0.9 };
  applyTheme(window.TWEAK_DEFAULTS || DEFAULTS);

  function applyTweaks(t) {
    applyTheme(t);
    if (!window.nrdynScene) return;
    window.nrdynScene.setVariant(t.variant);
    window.nrdynScene.setAccent(t.accent);
    window.nrdynScene.setTheme(t.theme);
    window.nrdynScene.setSpeed(t.speed);
    window.nrdynScene.setIntensity(t.intensity);
  }
  window.__applyNrdynTweaks = applyTweaks;

  const canvas = document.getElementById('scene');
  if (!canvas) return;

  // Three.js and scene.js are both deferred, so boot() may run before either has
  // parsed. Poll — but give up rather than spin forever if the script never
  // arrives at all (blocked by CSP, offline, adblocker). ~4s at 30ms.
  let bootTries = 0;
  function boot() {
    if (!window.THREE || !window.nrdynScene) {
      if (++bootTries > 130) { canvas.remove(); return; }
      setTimeout(boot, 30);
      return;
    }
    window.nrdynScene.init(canvas);
    applyTweaks(window.TWEAK_DEFAULTS || DEFAULTS);

    function onScroll() {
      const max = document.body.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      window.nrdynScene.setProgress(p);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

  }
  boot();
})();
