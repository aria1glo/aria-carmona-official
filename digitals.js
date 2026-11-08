/* digitals.js — click any digital to open it full screen (arrows / Esc / swipe-free). */
(function () {
  const imgs = [...document.querySelectorAll('.dg-gallery img')];
  if (!imgs.length) return;
  let cur = 0;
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
  const big = lb.querySelector('img'), count = lb.querySelector('.lb-count');
  const show = (i) => { cur = (i + imgs.length) % imgs.length; big.src = imgs[cur].src; big.alt = imgs[cur].alt; count.textContent = (cur + 1) + ' / ' + imgs.length; };
  const open = (i) => { show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
  imgs.forEach((im, i) => im.closest('button').addEventListener('click', () => open(i)));
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', (e) => { e.stopPropagation(); show(cur - 1); });
  lb.querySelector('.lb-next').addEventListener('click', (e) => { e.stopPropagation(); show(cur + 1); });
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
})();
