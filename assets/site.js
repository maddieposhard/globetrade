// GlobeTrade home page concepts — shared behaviour (static demo, no backend).
(function () {
  'use strict';

  // Footer copyright year: always the current year.
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // Mobile menu
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');

  // Sticky header shrinks once the page is scrolled (two thresholds so it never flickers).
  if (header) {
    var onScroll = function () {
      var y = window.scrollY;
      if (y > 48) header.classList.add('is-stuck');
      else if (y < 12) header.classList.remove('is-stuck');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Demo forms: nothing is sent anywhere.
  document.querySelectorAll('form[data-demo]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = form.querySelector('.form-note');
      if (note) note.textContent = 'Thanks! (Demo only. The live site will connect to Mailchimp.)';
      form.reset();
    });
  });

  // Borderbuster pop-up: once per page per browser tab, reopenable from any [data-open-modal].
  var modal = document.querySelector('.modal');
  if (modal) {
    var key = 'gt-popup-' + location.pathname;
    var lastFocus = null;
    var seen = function () {
      try { return sessionStorage.getItem(key) === '1'; } catch (e) { return false; }
    };
    var openModal = function () {
      lastFocus = document.activeElement;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      var input = modal.querySelector('input');
      if (input) input.focus({ preventScroll: true });
    };
    var closeModal = function () {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      try { sessionStorage.setItem(key, '1'); } catch (e) { /* storage unavailable */ }
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('[data-close-modal]')) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
    document.querySelectorAll('[data-open-modal]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); openModal(); });
    });
    if (!seen() && !/[?&]nopopup\b/.test(location.search)) setTimeout(openModal, 1400);
  }

  // Map comparison slider
  document.querySelectorAll('.compare').forEach(function (el) {
    var range = el.querySelector('.compare-range');
    var touched = false;
    var set = function (pct) {
      pct = Math.max(0, Math.min(100, pct));
      el.style.setProperty('--pos', pct + '%');
      if (range) range.value = String(Math.round(pct));
    };
    var fromEvent = function (e) {
      var r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    el.addEventListener('pointerdown', function (e) {
      touched = true;
      el.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    el.addEventListener('pointermove', function (e) {
      if (el.hasPointerCapture(e.pointerId)) fromEvent(e);
    });
    if (range) {
      range.addEventListener('input', function () { touched = true; set(Number(range.value)); });
    }

    // Short intro sweep so people see it can move.
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { set(40); return; }
    var from = 6, to = 40, dur = 1400, start = null;
    set(from);
    var step = function (t) {
      if (touched) return;
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      set(from + (to - from) * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    setTimeout(function () { requestAnimationFrame(step); }, 500);
  });
})();
