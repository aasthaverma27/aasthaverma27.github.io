// Site build step (no framework). Run with: npm run pages
//  1. generates one page per project at projects/<id>/index.html from assets/js/projects.js
//     (projects with a hand-written `page` are skipped)
//  2. syncs the shared nav (with the current tab highlighted) and footer into every
//     hand-written page, so they never drift apart.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { AREAS, PROJECTS, pageOf } from '../assets/js/projects.js';

const SITE = 'https://aasthaverma27.github.io';
const MEDIA = '/assets/media/';
const CV = '/assets/cv/Aastha_Verma_CV.pdf';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ext = (u) => /^https?:/.test(u);

// Applied before CSS paints, so dark mode never flashes white. Saved choice wins, else system setting.
export const THEME_INIT = `<script id="theme-init">(function(){var d=document.documentElement;try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t}catch(e){d.dataset.theme='light'}window.toggleTheme=function(){var t=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}dispatchEvent(new CustomEvent('themechange',{detail:{theme:t}}))}})()</script>`;

const HEAD_LINKS = `${THEME_INIT}
  <link rel="icon" href="/assets/img/favicon.svg?v=2" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/site.css">`;

const TABS = [['about', 'About', '/'], ['experience', 'Experience', '/experience/'], ['projects', 'Projects', '/projects/'], ['contact', 'Contact', '/contact/']];

export function nav(active) {
  const items = TABS.map(([k, label, href]) => `<li><a href="${href}"${k === active ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n      ');
  return `<header class="nav" id="nav">
  <div class="wrap">
    <a class="me" href="/"><img src="/assets/img/aastha.jpg" onerror="this.onerror=null;this.src='/assets/img/avatar.svg'" alt=""><span>Aastha Verma</span></a>
    <ul>
      ${items}
      <li><a class="nav-cv" href="${CV}" target="_blank" rel="noopener">CV ↓</a></li>
      <li><button class="theme-toggle" type="button" onclick="toggleTheme()" aria-label="Toggle dark mode" title="Toggle dark mode"><svg class="ico s moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="ico s sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button></li>
    </ul>
  </div>
</header>`;
}

export const FOOTER = `<footer>
  <div class="wrap">
    <span>© 2026 Aastha Verma · <a href="mailto:aasthagunjan2@gmail.com">aasthagunjan2@gmail.com</a></span>
    <span><a href="https://github.com/aasthaverma27" target="_blank" rel="noopener">GitHub</a> · <a href="https://www.linkedin.com/in/aastha-verma-9459032aa/" target="_blank" rel="noopener">LinkedIn</a> · <a href="https://huggingface.co/aasthaverma27" target="_blank" rel="noopener">Hugging Face</a></span>
    <span class="credit">3D robot: Unitree G1 model via <a href="https://github.com/google-deepmind/mujoco_menagerie/tree/main/unitree_g1" target="_blank" rel="noopener">MuJoCo Menagerie</a>, © Unitree Robotics, <a href="/assets/model/LICENSE-unitree-g1.txt">BSD-3-Clause</a></span>
  </div>
</footer>`;

const PROJECT_CTA = `<section class="contact" style="padding:70px 0 60px">
  <div class="wrap"><div class="contact-box">
    <span class="eyebrow">Get in touch</span>
    <h2>Questions about this project?</h2>
    <p>I'm happy to go deeper on any of it.</p>
    <a class="email" href="mailto:aasthagunjan2@gmail.com" style="margin-bottom:0">aasthagunjan2@gmail.com</a>
  </div></div>
</section>`;

function media(p, { hero = false } = {}) {
  const m = p.media;
  const badge = m?.badge ? `<span class="badge ${m.badge}">${m.badge}</span>` : '';
  if (m?.video) return `${badge}<video muted loop playsinline ${hero ? 'autoplay data-auto' : ''} preload="${hero ? 'auto' : 'none'}" poster="${MEDIA}${m.poster}" src="${MEDIA}${m.video}"></video>`;
  if (m?.image) return `${badge}<img src="${MEDIA}${m.image}" alt="${esc(p.title)}" ${hero ? '' : 'loading="lazy"'}>`;
  return '';
}

function related(p) {
  const score = (q) => (q.area === p.area ? 3 : 0) + (q.tags?.includes(p.area) || p.tags?.includes(q.area) ? 1 : 0) + (q.media ? 0.5 : 0);
  return PROJECTS.filter((q) => q.id !== p.id).sort((a, b) => score(b) - score(a)).slice(0, 3);
}

function projectPage(p, i, list) {
  const prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
  const ogImg = p.media ? `${SITE}${MEDIA}${p.media.poster || p.media.image}` : `${SITE}/assets/img/og.png`;
  const links = p.links.map(([l, u], k) => `<a class="${k === 0 ? 'primary' : ''}" href="${u}" ${ext(u) ? 'target="_blank" rel="noopener"' : ''}>${esc(l)}${ext(u) ? ' ↗' : ''}</a>`).join('');
  const stack = p.stack.split(' · ').map((s) => `<span class="pill">${esc(s)}</span>`).join('');
  const areas = [p.area, ...(p.tags || [])].map((k) => AREAS[k]).join(' · ');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)} · Aastha Verma</title>
  <meta name="description" content="${esc(p.description)}">
  <link rel="canonical" href="${SITE}${pageOf(p)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${esc(p.title)} · Aastha Verma">
  <meta property="og:description" content="${esc(p.result)}">
  <meta property="og:image" content="${ogImg}">
  <meta name="twitter:card" content="summary_large_image">
  ${HEAD_LINKS}
</head>
<body>
${nav('projects')}

<main class="wrap">
  <p class="crumb"><a href="/projects/">← All projects</a></p>
  <div class="phead">
    <p class="kicker">${esc(AREAS[p.area])} <b>·</b> ${esc(p.org)}${p.when ? ` <b>·</b> ${esc(p.when)}` : ''}</p>
    <h1>${esc(p.title)}</h1>
    <p class="lede">${esc(p.description)}</p>
    <div class="pills">${stack}</div>
    ${links ? `<div class="links">${links}</div>` : ''}
  </div>

  ${p.youtube
    ? `<div class="yt-embed"><iframe src="https://www.youtube-nocookie.com/embed/${p.youtube}?rel=0" title="${esc(p.title)} video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`
    : p.media && !p.figure ? `<div class="hero-media">${media(p, { hero: true })}</div>` : ''}
  ${p.gallery ? `<div class="gallery">${p.gallery.map((g) => `<figure><div class="frame">${g.video ? `<video muted loop playsinline data-auto preload="none" poster="${MEDIA}${g.poster}" src="${MEDIA}${g.video}"></video>` : `<img src="${MEDIA}${g.image}" alt="${esc(g.caption)}" loading="lazy">`}</div><figcaption>${esc(g.caption)}</figcaption></figure>`).join('')}</div>` : ''}
  ${p.figure ? `<figure class="figure"><div class="frame plot"><img src="${MEDIA}${p.figure.image}" alt="${esc(p.figure.caption)}" loading="lazy"></div><figcaption>${esc(p.figure.caption)}</figcaption></figure>` : ''}

  <div class="pgrid">
    <article>
      <h2>Overview</h2>
      ${p.overview.map((x) => `<p>${esc(x)}</p>`).join('\n      ')}
      <h2 style="margin-top:34px">${p.team ? 'Features' : 'What I did'}</h2>
      <ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </article>
    <aside class="pside">
      <h3>Key result</h3>
      <p class="big">${esc(p.result)}</p>
      <dl>
        ${/project$/.test(p.org) ? '' : `<div><dt>Where</dt><dd>${esc(p.org)}</dd></div>`}
        ${p.when ? `<div><dt>When</dt><dd>${esc(p.when)}</dd></div>` : ''}
        ${p.team ? '<div><dt>Type</dt><dd>Team project</dd></div>' : ''}
        <div><dt>Area</dt><dd>${esc(areas)}</dd></div>
      </dl>
      <h3>Stack</h3>
      <div class="pills">${stack}</div>
    </aside>
  </div>

  <section class="psec">
    <span class="n">MORE PROJECTS</span>
    <h2>Related work</h2>
    <div class="related" style="margin-top:20px">
      ${related(p).map((q) => `<a class="rcard${q.media ? '' : ' noimg'}" href="${pageOf(q)}">${q.media ? `<div class="thumb">${media(q)}</div>` : ''}<div class="body"><span class="kicker" style="margin:0 0 8px;display:block">${esc(AREAS[q.area])}</span><h3>${esc(q.title)}</h3><p>${esc(q.result)}</p></div></a>`).join('\n      ')}
    </div>
  </section>

  <nav class="next" aria-label="Previous and next project">
    <a href="${pageOf(prev)}"><small>← previous project</small><span>${esc(prev.title)}</span></a>
    <a href="${pageOf(next)}" style="text-align:right"><small>next project →</small><span>${esc(next.title)}</span></a>
  </nav>
</main>

${PROJECT_CTA}
${FOOTER}
<script type="module" src="/assets/js/page.js"></script>
</body>
</html>
`;
}

// 1. project pages
let n = 0;
PROJECTS.forEach((p, i, list) => {
  if (p.page) return;
  mkdirSync(`projects/${p.id}`, { recursive: true });
  writeFileSync(`projects/${p.id}/index.html`, projectPage(p, i, list));
  n++;
});

// 2. shared nav + footer in hand-written pages
const HAND = {
  'index.html': 'about', 'experience/index.html': 'experience',
  'projects/index.html': 'projects', 'contact/index.html': 'contact',
};
let synced = 0;
for (const [file, active] of Object.entries(HAND)) {
  let s;
  try { s = readFileSync(file, 'utf8'); } catch { continue; }
  s = s.replace(/<header class="nav"[\s\S]*?<\/header>/, nav(active));
  s = s.replace(/<footer>[\s\S]*?<\/footer>/, FOOTER);
  s = s.replace(/\s*<script id="theme-init">[\s\S]*?<\/script>/, '');
  s = s.replace('<link rel="icon"', `${THEME_INIT}\n  <link rel="icon"`);
  writeFileSync(file, s);
  synced++;
}
console.log(`generated ${n} project pages, synced nav/footer in ${synced} pages`);
