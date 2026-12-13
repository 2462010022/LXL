(function () {
  'use strict';

  /* ---------- scroll progress + nav shadow ---------- */
  var bar = document.getElementById('progressBar');
  var nav = document.getElementById('nav');

  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (h.scrollTop || document.body.scrollTop) / max * 100 : 0;
    if (bar) bar.style.width = pct.toFixed(2) + '%';
    if (nav) nav.classList.toggle('scrolled', (h.scrollTop || document.body.scrollTop) > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll(
    '.sec-head, .step, .card, .callout, .shot, .check-row, .notes li, .check-progress'
  );
  revealTargets.forEach(function (el) { el.classList.add('reveal'); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    revealTargets.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 4, 3) * 60 + 'ms';
      io.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbClose = lb ? lb.querySelector('.lb-close') : null;

  function openLightbox(src, cap) {
    if (!lb) return;
    lbImg.src = src;
    lbImg.alt = cap || '';
    lbCap.textContent = cap || '';
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.shot-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openLightbox(btn.getAttribute('data-src'), btn.getAttribute('data-cap'));
    });
  });

  if (lb) {
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target === lbClose) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });
  if (lbClose) lbClose.addEventListener('click', closeLightbox);

  /* ---------- checklist persistence ---------- */
  var STORE_KEY = 'activity-prep-checklist-v1';
  var boxes = Array.prototype.slice.call(document.querySelectorAll('#checklist input[type="checkbox"]'));
  var requiredBoxes = boxes.filter(function (b) { return b.getAttribute('data-required') === '1'; });
  var fill = document.getElementById('cpFill');
  var text = document.getElementById('cpText');

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (err) { saved = {}; }

  function updateProgress() {
    var total = requiredBoxes.length || boxes.length;
    var done = (requiredBoxes.length ? requiredBoxes : boxes).filter(function (b) { return b.checked; }).length;
    if (fill) fill.style.width = (total ? done / total * 100 : 0) + '%';
    if (text) text.textContent = '必装项已完成 ' + done + ' / ' + total;
  }

  boxes.forEach(function (b) {
    var key = b.getAttribute('data-key');
    if (key && saved[key]) b.checked = true;
    b.addEventListener('change', function () {
      saved[key] = b.checked;
      try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); } catch (err) { /* ignore */ }
      updateProgress();
    });
  });
  updateProgress();
})();
