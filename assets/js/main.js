// Behaviour for the home page and the projects page:
// featured cards, project cards (each links to its write-up), filters,
// film dialog, scroll niceties. Every part is optional.
import { AREAS, PROJECTS, pageOf } from './projects.js';

const $ = (s, el = document) => el.querySelector(s);
const MEDIA = '/assets/media/';
const canHover = matchMedia('(hover: hover)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inArea = (p, k) => k === 'all' || p.area === k || p.tags?.includes(k);

function mediaHTML(p, { autoplay = false } = {}) {
  const m = p.media;
  if (!m) return '';
  const badge = m.badge ? `<span class="badge ${m.badge}">${m.badge}</span>` : '';
  if (m.video) return `${badge}<video muted loop playsinline preload="${autoplay ? 'auto' : 'none'}" poster="${MEDIA}${m.poster}" src="${MEDIA}${m.video}" aria-hidden="true"></video>`;
  return `${badge}<img src="${MEDIA}${m.image}" alt="" loading="lazy">`;
}
const pills = (p) => p.stack.split(' · ').map((s) => `<span class="pill">${esc(s)}</span>`).join('');

const vio = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
}, { threshold: 0.25 });

// ---------- featured (home) ----------
const featured = $('#featured');
if (featured) {
  featured.innerHTML = PROJECTS.filter((p) => p.featured).map((p) => `
    <a class="feat reveal" href="${pageOf(p)}">
      <div class="media">${mediaHTML(p, { autoplay: true })}</div>
      <div class="body"><h3>${esc(p.title)}</h3><p class="res">${esc(p.result)}</p><p>${esc(p.description)}</p><span class="more">Read the full project</span></div>
    </a>`).join('');
  featured.querySelectorAll('video').forEach((v) => vio.observe(v));
}

// ---------- project cards ----------
const cardsEl = $('#cards');
const limit = +(cardsEl?.dataset.limit || 0);

function renderCards(area = 'all') {
  if (!cardsEl) return;
  let list = PROJECTS.filter((p) => inArea(p, area));
  if (limit) list = PROJECTS.filter((p) => !p.featured && !p.hideOnHome).slice(0, limit);
  cardsEl.innerHTML = list.map((p) => `
    <a class="pcard${p.media ? '' : ' noimg'}" href="${pageOf(p)}">
      ${p.media ? `<div class="thumb">${mediaHTML(p)}</div>` : ''}
      <div class="body">
        <span class="kicker">${esc(AREAS[p.area])}</span>
        <h3>${esc(p.title)}<span class="arr">↗</span></h3>
        <div class="meta">${esc(p.org)}${p.when ? ` · ${esc(p.when)}` : ''}${p.team ? ' · <span class="team">team project</span>' : ''}</div>
        <div class="pills">${pills(p)}</div>
        <p>${esc(p.description)}</p>
        <div class="res">${esc(p.result)}</div>
      </div>
    </a>`).join('') || '<p class="empty">Nothing here yet.</p>';
  cardsEl.querySelectorAll('.pcard').forEach((card) => {
    const v = card.querySelector('video');
    if (!v) return;
    if (canHover) {
      card.addEventListener('mouseenter', () => { v.preload = 'auto'; v.play().catch(() => {}); });
      card.addEventListener('mouseleave', () => v.pause());
    } else vio.observe(v);
  });
}

// ---------- filters (projects page) ----------
const filtersEl = $('#filters');
function setFilter(area) {
  filtersEl?.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.area === area));
  renderCards(area);
}
if (filtersEl) {
  filtersEl.innerHTML = [['all', 'All'], ...Object.entries(AREAS)].filter(([k]) => PROJECTS.some((p) => inArea(p, k)))
    .map(([k, label]) => `<button class="chip" type="button" data-area="${k}">${label}<i>${PROJECTS.filter((p) => inArea(p, k)).length}</i></button>`).join('');
  filtersEl.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    setFilter(b.dataset.area);
    history.replaceState(null, '', b.dataset.area === 'all' ? location.pathname : `?area=${b.dataset.area}`);
  });
  const q = new URLSearchParams(location.search).get('area');
  setFilter(AREAS[q] ? q : 'all');
} else renderCards();

// ---------- film dialog ----------
const film = $('#film');
if (film) {
  document.querySelectorAll('[data-film]').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    film.showModal();
    film.querySelector('video').play().catch(() => {});
  }));
  film.addEventListener('close', () => film.querySelector('video').pause());
  film.querySelector('[data-close]').addEventListener('click', () => film.close());
  film.addEventListener('click', (e) => { if (e.target === film) film.close(); });
}

// ---------- nav + reveal ----------
const nav = $('#nav');
addEventListener('scroll', () => nav?.classList.toggle('scrolled', scrollY > 8), { passive: true });
const rio = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
}, { rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.reveal').forEach((el) => rio.observe(el));
