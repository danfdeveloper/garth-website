/* ==========================================================
   Garth Betts — site script
   ----------------------------------------------------------
   Content comes from Sanity (the editing dashboard in /studio).
   Fill in SANITY.projectId below once the Sanity project exists.
   Until then, or if Sanity can't be reached, the site shows the
   placeholder content defined in PLACEHOLDER further down.
   ========================================================== */

const SANITY = {
  projectId: 'g902wrx1',            // e.g. 'abc123xy', from sanity.io/manage
  dataset: 'production',
  apiVersion: '2025-01-01',
};

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const pad = n => String(n).padStart(2, '0');
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k === 'style') Object.entries(v).forEach(([p, val]) => n.style.setProperty(p, val));
    else if (k in n && typeof v !== 'string') n[k] = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.filter(Boolean));
  return n;
};
const safeUrl = u => (typeof u === 'string' && /^https?:\/\//i.test(u.trim()) ? u.trim() : '');
const countLabel = (n, kind) => `${n} ${kind === 'video' ? 'video' : 'photo'}${n === 1 ? '' : 's'}`;

/* ---------- Sanity images ---------- */
// Sanity resizes images on the fly; we ask for sensible widths.
const sized = (url, w) => `${url}?w=${w}&auto=format&fit=max&q=82`;
function imgEl(image, sizes) {
  if (!image?.url) return null;
  const img = el('img', {
    alt: image.alt || '',
    loading: 'lazy',
    decoding: 'async',
    sizes: sizes || '100vw',
  });
  if (image.url.includes('cdn.sanity.io')) {
    img.src = sized(image.url, 1200);
    img.srcset = [480, 800, 1200, 1800, 2400].map(w => `${sized(image.url, w)} ${w}w`).join(', ');
  } else {
    img.src = image.url;
  }
  if (image.hotspot) img.style.objectPosition = `${(image.hotspot.x * 100).toFixed(1)}% ${(image.hotspot.y * 100).toFixed(1)}%`;
  return img;
}

/* ---------- video links ---------- */
// Accepts normal YouTube / Vimeo links as pasted from the browser.
function parseVideo(url) {
  const u = safeUrl(url);
  if (!u) return null;
  let m = u.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (m) return { type: 'youtube', id: m[1], embed: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
  m = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([\da-f]+))?(?:.*[?&]h=([\da-f]+))?/);
  if (m) {
    const h = m[2] || m[3];
    return { type: 'vimeo', id: m[1], embed: `https://player.vimeo.com/video/${m[1]}?autoplay=1${h ? `&h=${h}` : ''}` };
  }
  if (/\.(mp4|webm|mov)(\?|$)/i.test(u)) return { type: 'file', src: u };
  return null;
}

/* ==========================================================
   PLACEHOLDER content (used until Sanity is connected)
   ========================================================== */
const PLACEHOLDER = {
  categories: [
    { id: 'sports', name: 'Sports', kind: 'photo' },
    { id: 'interviews', name: 'Interview videography', kind: 'video' },
    { id: 'film', name: 'Film', kind: 'video' },
    { id: 'music-videos', name: 'Music videos', kind: 'video' },
  ],
  work: [
    ['sports', '3/2', '[Title]', '[Short description: event, team, venue]'],
    ['music-videos', '16/9', '[Song — Artist]', '[Role: director, DP, editor]'],
    ['interviews', '16/9', '[Title]', '[Who was interviewed, for whom]'],
    ['sports', '4/5', '[Title]', '[Short description]'],
    ['film', '21/9', '[Film title]', '[Logline, role, runtime]'],
    ['music-videos', '4/5', '[Song — Artist]', '[Role]'],
    ['sports', '3/2', '[Title]', '[Short description]'],
    ['interviews', '16/9', '[Title]', '[Short description]'],
    ['film', '16/9', '[Film title]', '[Logline, role, runtime]'],
    ['sports', '2/3', '[Title]', '[Short description]'],
    ['music-videos', '16/9', '[Song — Artist]', '[Role]'],
    ['interviews', '1/1', '[Title]', '[Short description]'],
  ].map(([cat, ratio, title, desc]) => ({ cat, ratio, title, desc, year: '[Year]', placeholderVideo: cat !== 'sports' })),
};

/* ==========================================================
   Sanity query: everything the page needs, in one request
   ========================================================== */
const IMG = `{ alt, hotspot, "url": asset->url, "ar": asset->metadata.dimensions.aspectRatio }`;
const QUERY = `{
  "settings": *[_id == "siteSettings"][0]{
    tagline, statement, heroCaption, workIntro, aboutHeading, about, portraitCaption,
    email, instagram, linkedin, youtube,
    "heroImage": heroImage${IMG}, "portrait": portrait${IMG},
    "facts": facts[]{label, value}, "bts": bts[]${IMG}
  },
  "categories": *[_type == "category" && !(_id in path("drafts.**"))] | order(orderRank) { "id": _id, name, kind },
  "work": *[_type == "workItem" && defined(category) && !(_id in path("drafts.**"))] | order(orderRank) {
    title, "cat": category._ref, video, description, year, shape, client, role, location, link,
    "details": details[]{label, value}, "image": image${IMG}
  },
  "testimonials": *[_type == "testimonial" && !(_id in path("drafts.**"))] | order(orderRank) { quote, name, project }
}`;

async function loadContent() {
  if (!SANITY.projectId) return null;
  const url = `https://${SANITY.projectId}.apicdn.sanity.io/v${SANITY.apiVersion}/data/query/${SANITY.dataset}?query=${encodeURIComponent(QUERY)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`Sanity responded ${res.status}`);
    return (await res.json()).result;
  } catch (err) {
    console.warn('Could not load content from Sanity, showing placeholders.', err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Turn a Sanity work item into what the gallery renders.
function normaliseWork(w) {
  const video = parseVideo(w.video);
  let image = w.image?.url ? w.image : null;
  if (!image && video?.thumb) image = { url: video.thumb, alt: w.title || '' };
  let ratio = '4/5';
  if (w.shape && w.shape !== 'auto') ratio = w.shape;
  else if (w.image?.ar) ratio = String(Math.round(w.image.ar * 1000) / 1000);
  else if (video) ratio = '16/9';
  return {
    cat: w.cat, ratio, image, video,
    title: w.title || '', desc: w.description || '', year: w.year || '',
    client: w.client, role: w.role, location: w.location, link: safeUrl(w.link),
    details: (w.details || []).filter(d => d?.label && d?.value),
  };
}

/* ==========================================================
   Rendering
   ========================================================== */
let CATEGORIES = [];
let WORK = [];
const catOf = id => CATEGORIES.find(c => c.id === id) || { name: '', kind: 'photo' };
const isVideo = item => !!item.video || item.placeholderVideo;

function frameEl(item, label, sizes) {
  const fig = el('figure', { class: 'frame', style: { '--ar': item.ratio || '4/5' } });
  const img = imgEl(item.image, sizes);
  if (img) fig.append(img);
  else fig.append(el('div', { class: 'ph' }, el('span', { text: `${label}${isVideo(item) ? ' still' : ''} · ${String(item.ratio || '4/5').replace('/', ':')}` })));
  return fig;
}

function playerEl(item) {
  const [w, h] = String(item.ratio).includes('/') ? item.ratio.split('/').map(Number) : [Number(item.ratio), 1];
  const fig = el('figure', { class: 'frame', style: { '--ar': item.ratio, '--ar-num': (w / h).toFixed(3) } });
  if (item.video.type === 'file') {
    fig.append(el('video', { src: item.video.src, controls: true, playsInline: true, autoplay: true, poster: item.image?.url || null }));
  } else {
    fig.append(el('iframe', { src: item.video.embed, title: item.title || 'Video', allow: 'autoplay; fullscreen; picture-in-picture', allowfullscreen: '' }));
  }
  return fig;
}

/* --- gallery, index, filters --- */
const indexEl = $('#index');
const filtersEl = $('#filters');
const galleryEl = $('#gallery');

function renderWork() {
  indexEl.replaceChildren();
  filtersEl.replaceChildren();
  galleryEl.replaceChildren();

  const used = CATEGORIES.filter(c => WORK.some(w => w.cat === c.id));
  used.forEach((c, i) => {
    const count = WORK.filter(w => w.cat === c.id).length;
    indexEl.append(el('li', {},
      el('button', { type: 'button', 'data-cat': c.id, 'aria-pressed': 'false' },
        el('span', { class: 'i-no', text: pad(i + 1) }),
        el('span', { class: 'i-name', text: c.name }),
        el('span', { class: 'i-count', text: countLabel(count, c.kind) }))));
  });

  [{ id: 'all', name: 'All' }, ...used].forEach(c =>
    filtersEl.append(el('button', { type: 'button', 'data-cat': c.id, 'aria-pressed': String(c.id === 'all'), text: c.name })));

  WORK.forEach((item, i) => {
    const name = catOf(item.cat).name;
    const fig = frameEl(item, name, '(max-width: 760px) 100vw, (max-width: 1200px) 50vw, 33vw');
    fig.append(el('figcaption', { class: 'frame-no', text: `${pad(i + 1)}A${isVideo(item) ? ' · Video' : ''}` }));
    galleryEl.append(el('button', {
      type: 'button',
      class: `tile${isVideo(item) ? ' is-video' : ''}`,
      'data-cat': item.cat,
      'data-index': i,
      'aria-label': `${isVideo(item) ? 'Play' : 'Open'} ${item.title || 'piece'}${name ? ` (${name})` : ''}`,
    }, fig, el('div', { class: 'tile-cap' }, el('strong', { text: item.title }), el('span', { text: name }))));
  });

  // Contact form options follow the categories.
  const chips = $('#kindChips');
  $$('label', chips).forEach(l => l.remove());
  [...used.map(c => c.name), 'Something else'].forEach((name, i) =>
    chips.append(el('label', {}, el('input', { type: 'radio', name: 'kind', value: name, checked: i === 0 }), el('span', { text: name }))));
}

function setFilter(cat, scroll) {
  $$('button', filtersEl).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
  $$('button', indexEl).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
  $$('.tile', galleryEl).forEach((t, n) => {
    const show = cat === 'all' || t.dataset.cat === cat;
    const wasHidden = t.classList.contains('is-hidden');
    t.classList.toggle('is-hidden', !show);
    if (show && wasHidden && !reduceMotion) {
      t.classList.add('is-entering');
      setTimeout(() => t.classList.remove('is-entering'), 30 + n * 25);
    }
  });
  if (scroll) filtersEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}
filtersEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setFilter(b.dataset.cat, false); });
indexEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setFilter(b.dataset.cat, true); });

/* --- floating preview while hovering index rows --- */
const peek = $('#peek');
if (finePointer) {
  let tx = 0, ty = 0, cx = 0, cy = 0, running = false;
  const loop = () => {
    cx += (tx - cx) * .18;
    cy += (ty - cy) * .18;
    peek.style.setProperty('--x', `${cx}px`);
    peek.style.setProperty('--y', `${cy}px`);
    if (running) requestAnimationFrame(loop);
  };
  indexEl.addEventListener('pointerover', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const item = WORK.find(w => w.cat === b.dataset.cat) || {};
    peek.replaceChildren(frameEl({ ...item, ratio: '4/5' }, catOf(b.dataset.cat).name, '240px'));
    peek.classList.add('is-on');
  });
  indexEl.addEventListener('pointermove', e => {
    tx = e.clientX + 24;
    ty = e.clientY - 150;
    if (!running) { running = true; cx = tx; cy = ty; loop(); }
  });
  indexEl.addEventListener('pointerleave', () => { peek.classList.remove('is-on'); running = false; });
}

/* --- lightbox --- */
const lb = $('#lightbox');
const lbMedia = $('#lbMedia');
let lbList = [], lbPos = 0;

function renderLightbox() {
  const item = WORK[lbList[lbPos]];
  lbMedia.replaceChildren(item.video ? playerEl(item) : frameEl(item, catOf(item.cat).name, '100vw'));
  $('#lbTitle').textContent = item.title;
  $('#lbDesc').textContent = [item.desc, item.year].filter(Boolean).join(' · ');
  $('#lbCount').textContent = `${pad(lbPos + 1)} / ${pad(lbList.length)} · ${catOf(item.cat).name}`;
  const rows = [
    ['Client', item.client], ['Role', item.role], ['Location', item.location],
    ...(item.details || []).map(d => [d.label, d.value]),
  ].filter(([, v]) => v);
  const dl = $('#lbDetails');
  dl.replaceChildren(...rows.map(([k, v]) => el('div', {}, el('dt', { text: k }), el('dd', { text: v }))));
  if (item.link) dl.append(el('div', {}, el('dt', { text: 'Link' }), el('dd', {}, el('a', { href: item.link, target: '_blank', rel: 'noopener', text: 'View project ↗' }))));
  dl.hidden = !dl.children.length;
}
function openLightbox(index) {
  lbList = $$('.tile:not(.is-hidden)', galleryEl).map(t => +t.dataset.index);
  lbPos = Math.max(0, lbList.indexOf(index));
  renderLightbox();
  lb.showModal();
}
function step(d) {
  lbPos = (lbPos + d + lbList.length) % lbList.length;
  renderLightbox();
}
galleryEl.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) openLightbox(+t.dataset.index); });
lb.addEventListener('close', () => lbMedia.replaceChildren()); // stops any playing video
lb.addEventListener('click', e => {
  const action = e.target.closest('[data-lb]')?.dataset.lb;
  if (action === 'close') lb.close();
  else if (action === 'prev') step(-1);
  else if (action === 'next') step(1);
  else if (e.target === lb) lb.close();
});
lb.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});
let sx = null;
lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  if (sx === null) return;
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  sx = null;
});

/* --- testimonials (reader-controlled, no autoplay) --- */
const dots = $('#quoteDots');
function setupQuotes() {
  const quotes = $$('.quote');
  dots.replaceChildren(...quotes.map((_, i) =>
    el('button', { type: 'button', role: 'tab', 'aria-label': `Testimonial ${i + 1}`, onclick: () => showQuote(i) })));
  dots.hidden = quotes.length < 2;
  showQuote(0);
}
function showQuote(i) {
  $$('.quote').forEach((q, n) => q.classList.toggle('is-active', n === i));
  $$('button', dots).forEach((b, n) => b.setAttribute('aria-selected', String(n === i)));
}

/* --- page text from Site settings --- */
let CONTACT_EMAIL = 'hello@garthbetts.com';
const cms = key => $(`[data-cms="${key}"]`);

function renderSettings(s, testimonials) {
  if (s) {
    if (s.tagline) cms('tagline').textContent = s.tagline;
    if (s.statement) cms('statement').textContent = s.statement;
    if (s.workIntro) cms('workIntro').textContent = s.workIntro;
    if (s.aboutHeading) cms('aboutHeading').textContent = s.aboutHeading;

    if (s.heroImage?.url) {
      const f = cms('heroImage');
      f.querySelector('.ph')?.remove();
      f.prepend(imgEl({ ...s.heroImage, alt: s.heroImage.alt || '' }, '(max-width: 900px) 100vw, 50vw'));
      f.querySelector('img').loading = 'eager';
      f.querySelector('.frame-no').textContent = `00A${s.heroCaption ? ` · ${s.heroCaption}` : ''}`;
    }
    if (s.portrait?.url) {
      const f = cms('portrait');
      f.querySelector('.ph')?.remove();
      f.prepend(imgEl(s.portrait, '(max-width: 900px) 100vw, 40vw'));
      f.querySelector('.frame-no').textContent = s.portraitCaption || '';
    }
    if (s.about) {
      cms('about').replaceChildren(...s.about.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => el('p', { text: p })));
    }
    if (s.facts?.length) {
      cms('facts').replaceChildren(...s.facts.filter(f => f?.label && f?.value).map(f => el('div', {}, el('dt', { text: f.label }), el('dd', { text: f.value }))));
    }
    const bts = (s.bts || []).filter(b => b?.url);
    if (bts.length) {
      cms('bts').replaceChildren(...bts.map(b => el('figure', { class: 'frame', style: { '--ar': '3/2' } }, imgEl(b, '160px'))));
    }
    if (s.email && /^\S+@\S+\.\S+$/.test(s.email)) {
      CONTACT_EMAIL = s.email;
      const a = cms('email');
      a.href = `mailto:${s.email}`;
      a.textContent = s.email;
    }
    const socials = [['Instagram', s.instagram], ['LinkedIn', s.linkedin], ['YouTube', s.youtube]]
      .map(([n, u]) => [n === 'YouTube' && /vimeo/i.test(u || '') ? 'Vimeo' : n, safeUrl(u)])
      .filter(([, u]) => u);
    if (socials.length) {
      cms('socials').replaceChildren(...socials.map(([n, u]) => el('li', {}, el('a', { href: u, target: '_blank', rel: 'noopener', text: n }))));
    }
  }
  if (testimonials?.length) {
    cms('testimonials').replaceChildren(...testimonials.filter(t => t?.quote).map(t =>
      el('blockquote', { class: 'quote' },
        el('p', { text: `“${t.quote.trim().replace(/^["“]|["”]$/g, '')}”` }),
        el('footer', { text: [t.name, t.project].filter(Boolean).join(' · ') }))));
  }
  // Hide the testimonials section entirely if it's empty.
  $('#words').hidden = !$$('.quote').length;
}

/* ---------- start ---------- */
(async function init() {
  const data = await loadContent();
  const work = (data?.work || []).map(normaliseWork);
  if (data && (data.categories || []).length && work.length) {
    CATEGORIES = data.categories.map(c => ({ id: c.id, name: c.name || '', kind: c.kind }));
    WORK = work;
  } else {
    CATEGORIES = PLACEHOLDER.categories;
    WORK = PLACEHOLDER.work;
  }
  renderSettings(data?.settings, data?.testimonials);
  renderWork();
  setupQuotes();
  document.documentElement.classList.remove('cms-loading');
  requestAnimationFrame(() => setTimeout(() => document.documentElement.classList.add('is-loaded'), 60));
})();

/* ==========================================================
   Page chrome (doesn't depend on content)
   ========================================================== */
$('#year').textContent = new Date().getFullYear();

/* theme: light by default, dark only when the visitor turns the lights off */
const lights = $('#lights');
const isDark = () => document.documentElement.dataset.theme === 'dark';
function syncLights() {
  const dark = isDark();
  lights.setAttribute('aria-pressed', String(dark));
  $('.lights-label', lights).textContent = dark ? 'Lights on' : 'Lights off';
}
lights.addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('gb-theme', next); } catch (e) { }
  syncLights();
});
syncLights();

/* header + mobile menu */
const header = $('.site-header');
const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const nav = $('#nav');
const menuToggle = $('#menuToggle');
function setMenu(open) {
  nav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? 'Close' : 'Menu';
  document.body.style.overflow = open ? 'hidden' : '';
}
menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
$$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false); });

const navLinks = $$('a', nav);
const sectionObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['work', 'about', 'words', 'contact'].forEach(id => sectionObs.observe(document.getElementById(id)));

/* contact form: no backend, opens the visitor's mail app with the message filled in */
const form = $('#contactForm');
form.addEventListener('submit', e => {
  e.preventDefault();
  let ok = true;
  $$('input[required], textarea[required]', form).forEach(f => {
    const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
    f.classList.toggle('is-invalid', bad);
    if (bad && ok) { f.focus(); ok = false; }
  });
  const note = $('#formNote');
  if (!ok) { note.textContent = 'Fill in your name, a valid email and a message'; return; }
  const d = new FormData(form);
  const subject = `${d.get('kind')} enquiry from ${d.get('name')}`;
  const body = `${d.get('message')}\n\n${d.get('name')}\n${d.get('email')}`;
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  note.textContent = 'Opening your mail app…';
});
$$('input, textarea', form).forEach(f => f.addEventListener('input', () => f.classList.remove('is-invalid')));
