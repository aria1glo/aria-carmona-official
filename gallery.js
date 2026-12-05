/* gallery.js — shared behaviour for every gallery page:
   arrows, slide counter, gentle auto-advance, and a keyboard-friendly lightbox. */
(function () {
  const slider = document.querySelector('.g-slider');
  if (!slider) return;
  const slides = [...slider.querySelectorAll('.g-slide')];
  const imgs = slides.map(s => s.querySelector('img'));
  const countEl = document.querySelector('.g-count');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- arrows ----- */
  const move = dir => {
    const x = slider.scrollLeft;
    const atEnd = x + slider.clientWidth >= slider.scrollWidth - 8;
    const atStart = x <= 8;
    if (dir > 0 && atEnd) slider.scrollTo({ left: 0 });
    else if (dir < 0 && atStart) slider.scrollTo({ left: slider.scrollWidth });
    else if (dir > 0) {
      const n = slides.find(s => s.offsetLeft > x + 8);
      slider.scrollTo({ left: n ? n.offsetLeft : slider.scrollWidth });
    } else {
      const p = [...slides].reverse().find(s => s.offsetLeft < x - 8);
      slider.scrollTo({ left: p ? p.offsetLeft : 0 });
    }
  };
  document.querySelector('.g-prev')?.addEventListener('click', () => move(-1));
  document.querySelector('.g-next')?.addEventListener('click', () => move(1));

  /* ----- counter + progress line ----- */
  const pad = n => String(n).padStart(2, '0');
  let bar = null;
  if (countEl) {
    const prog = document.createElement('div');
    prog.className = 'g-progress';
    prog.innerHTML = '<span></span>';
    countEl.after(prog);
    bar = prog.firstChild;
  }
  function updateCount() {
    if (!countEl) return;
    const x = slider.scrollLeft;
    const max = slider.scrollWidth - slider.clientWidth;
    let best = 0;
    slides.forEach((s, i) => { if (s.offsetLeft <= x + 8) best = i; });
    if (max > 0 && x >= max - 8) best = slides.length - 1;
    countEl.textContent = pad(best + 1) + ' / ' + pad(slides.length);
    if (bar) {
      const w = Math.min(100, Math.max(8, 100 * slider.clientWidth / slider.scrollWidth));
      bar.style.width = w + '%';
      bar.style.marginLeft = (max > 0 ? (100 - w) * x / max : 0) + '%';
    }
  }
  window.addEventListener('resize', updateCount);
  window.addEventListener('load', updateCount);
  slider.addEventListener('scroll', () => requestAnimationFrame(updateCount), { passive: true });
  updateCount();

  /* ----- auto-advance (pauses while you interact; off for reduced motion) ----- */
  let paused = reduce;
  ['mouseenter', 'touchstart', 'focusin'].forEach(e => slider.addEventListener(e, () => (paused = true), { passive: true }));
  if (!reduce) setInterval(() => { if (!paused && !lb.classList.contains('open')) move(1); }, 5000);

  /* ----- lightbox ----- */
  const lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML =
    '<button class="lb-close" aria-label="Close">&times;</button>' +
    '<button class="lb-prev" aria-label="Previous photo">&#10094;</button>' +
    '<img alt="">' +
    '<button class="lb-next" aria-label="Next photo">&#10095;</button>' +
    '<div class="lb-count"></div>';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('img'), lbCount = lb.querySelector('.lb-count');
  let cur = 0;

  function show(i) {
    cur = (i + imgs.length) % imgs.length;
    lbImg.src = imgs[cur].src;
    lbImg.alt = imgs[cur].alt;
    lbCount.textContent = pad(cur + 1) + ' / ' + pad(imgs.length);
  }
  const open = i => { show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };

  slides.forEach((s, i) => {
    s.tabIndex = 0;
    s.setAttribute('role', 'button');
    s.setAttribute('aria-label', 'Open photo ' + (i + 1));
    s.addEventListener('click', () => open(i));
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); show(cur - 1); });
  lb.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); show(cur + 1); });
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
})();
