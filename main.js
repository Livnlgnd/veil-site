/* VEIL showcase — tiny dependency-free interactions */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Year ---------- */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Sticky nav state ---------- */
  const nav = $('#nav');
  const onScroll = () => { if (nav) nav.classList.toggle('scrolled', window.scrollY > 12); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('#menu-btn');
  const links = $('#nav-links');
  const setMenu = (open) => {
    if (!menuBtn || !links) return;
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  if (menuBtn && links) {
    menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!links.classList.contains('open')); });
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', (e) => { if (links.classList.contains('open') && !e.target.closest('#nav-links') && !e.target.closest('#menu-btn')) setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 1040) setMenu(false); });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el, i) => {
      // small stagger for siblings in grids
      const siblings = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal')) : [];
      const idx = siblings.indexOf(el);
      if (idx > 0) el.style.transitionDelay = Math.min(idx, 5) * 60 + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Code tabs ---------- */
  const codeTabs = $$('.code-tab');
  const codePanes = $$('.code-pane');
  codeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.codeTab;
      codeTabs.forEach((t) => { const on = t === tab; t.classList.toggle('active', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
      codePanes.forEach((p) => p.classList.toggle('active', p.dataset.codePane === key));
    });
  });

  /* ---------- Copy buttons ---------- */
  $$('.copy[data-copy]').forEach((btn) => {
    const original = btn.textContent;
    let timer = null;
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); ok = true; }
      } catch (err) { ok = false; }
      if (!ok) {
        try {
          const ta = document.createElement('textarea');
          ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          ok = document.execCommand('copy');
          ta.remove();
        } catch (err) { ok = false; }
      }
      btn.textContent = ok ? 'Copied ✓' : 'Select & copy';
      btn.classList.toggle('copied', ok);
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = original; btn.classList.remove('copied'); }, 1800);
    });
  });

  /* ---------- Lightbox gallery ---------- */
  const triggers = $$('.shot-btn[data-full]');
  const lightbox = $('#lightbox');
  const lbImg = $('#lb-img');
  const lbCap = $('#lb-cap');
  let current = 0;
  let lastFocus = null;

  const renderLb = () => {
    const t = triggers[current];
    if (!t) return;
    lbImg.src = t.dataset.full;
    lbImg.alt = t.dataset.caption || 'VEIL demo screenshot';
    lbCap.textContent = t.dataset.caption || '';
  };
  const openLb = (index) => {
    current = index;
    lastFocus = document.activeElement;
    renderLb();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    $('#lb-close').focus();
  };
  const closeLb = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  const stepLb = (dir) => { current = (current + dir + triggers.length) % triggers.length; renderLb(); };

  triggers.forEach((t, i) => t.addEventListener('click', () => openLb(i)));
  if (lightbox) {
    $('#lb-close').addEventListener('click', closeLb);
    $('#lb-prev').addEventListener('click', () => stepLb(-1));
    $('#lb-next').addEventListener('click', () => stepLb(1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') stepLb(1);
      if (e.key === 'ArrowLeft') stepLb(-1);
    });
  }
})();
