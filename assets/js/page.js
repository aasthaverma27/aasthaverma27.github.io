// Shared behaviour for project pages. Every widget is opt-in via data attributes:
//   [data-compare]   before/after video slider
//   .bars            result bars animate in (.fill[data-w])
//   [data-steps]     pipeline stepper (buttons[data-i] + template#steps-data JSON)
//   video[data-auto] plays only while visible
//   [data-film]      opens dialog#film
const $ = (s, el = document) => el.querySelector(s);

// ---------- compare slider ----------
document.querySelectorAll('[data-compare]').forEach((box) => {
  const vids = box.querySelectorAll('video');
  const knob = box.querySelector('.knob');
  const set = (pct) => box.style.setProperty('--pos', `${Math.max(0, Math.min(100, pct))}%`);
  const fromX = (x) => { const r = box.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };
  let drag = false;
  box.addEventListener('pointerdown', (e) => { drag = true; box.setPointerCapture(e.pointerId); fromX(e.clientX); });
  box.addEventListener('pointermove', (e) => drag && fromX(e.clientX));
  box.addEventListener('pointerup', () => { drag = false; });
  knob?.addEventListener('keydown', (e) => {
    const cur = parseFloat(getComputedStyle(box).getPropertyValue('--pos')) || 50;
    if (e.key === 'ArrowLeft') set(cur - 5);
    if (e.key === 'ArrowRight') set(cur + 5);
  });
  // keep both clips in step
  vids[1]?.addEventListener('timeupdate', () => {
    if (Math.abs(vids[0].currentTime - vids[1].currentTime) > 0.15) vids[0].currentTime = vids[1].currentTime;
  });
});

// ---------- visibility-driven autoplay + bars + reveal ----------
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const el = e.target;
    if (el.tagName === 'VIDEO') { e.isIntersecting ? el.play().catch(() => {}) : el.pause(); continue; }
    if (e.isIntersecting) {
      el.classList.add('in');
      el.querySelectorAll?.('.fill[data-w]').forEach((f) => { f.style.width = `${f.dataset.w}%`; });
      io.unobserve(el);
    }
  }
}, { threshold: 0.2 });
document.querySelectorAll('video[data-auto], .reveal, .bars').forEach((el) => io.observe(el));

// ---------- pipeline stepper ----------
document.querySelectorAll('[data-steps]').forEach((wrap) => {
  const steps = JSON.parse($('template#steps-data', wrap).innerHTML);
  const media = $('.frame', wrap), text = $('.steptext', wrap);
  const buttons = wrap.querySelectorAll('.step');
  function show(i) {
    const s = steps[i];
    media.innerHTML = s.video
      ? `<span class="badge ${s.badge || ''}">${s.badge || ''}</span><video muted loop playsinline autoplay src="${s.video}" poster="${s.poster || ''}"></video>`
      : `<img src="${s.image}" alt="${s.alt || ''}">`;
    text.innerHTML = `<h3>${i + 1}. ${s.title}</h3><p>${s.text}</p>${(s.pills || []).map((p) => `<span class="pill">${p}</span>`).join('')}`;
    buttons.forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.i === i)));
  }
  buttons.forEach((b) => b.addEventListener('click', () => show(+b.dataset.i)));
  show(0);
});

// ---------- film dialog + nav ----------
const film = $('#film');
if (film) {
  document.querySelectorAll('[data-film]').forEach((b) => b.addEventListener('click', () => { film.showModal(); film.querySelector('video').play().catch(() => {}); }));
  film.addEventListener('close', () => film.querySelector('video').pause());
  film.querySelector('[data-close]').addEventListener('click', () => film.close());
  film.addEventListener('click', (e) => { if (e.target === film) film.close(); });
}
const nav = $('#nav');
addEventListener('scroll', () => nav?.classList.toggle('scrolled', scrollY > 8), { passive: true });
