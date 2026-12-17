#!/usr/bin/env node
/*
  Сборка сайта: русская версия в корне, английская в /en/.
  Нужен только Node.js. Запуск:  node build.js
  Читает data/site.js, data/cases.js, data/ui.js. Пишет index.html, cases/*.html, en/index.html, en/cases/*.html.
*/
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const SITE = require('./data/site.js');
const RAW_CASES = require('./data/cases.js');
const UI = require('./data/ui.js');
const year = new Date().getFullYear();
const missing = [];
let placeholders = 0;
let counting = true;

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// текст + подсветка [заполнить] + переносы строк
const P = s => esc(s).replace(/\[([^\]]*)\]/g, m => { if (counting) placeholders++; return '<span class="pl">' + m + '</span>'; }).replace(/\n/g, '<br>');
const N = i => String(i + 1).padStart(2, '0');
const checkFile = f => { if (f && !fs.existsSync(path.join(ROOT, f))) missing.push(f); };
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { const o = { ...a }; for (const k of Object.keys(b || {})) o[k] = isObj(a[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; return o; };

// Стрелки рисуем SVG-ом: символы ↗ → на iPhone превращаются в эмодзи
const AR = { ne: 'M5 19L19 5M8 5H19V16', right: 'M4 12H20M13 5L20 12L13 19', left: 'M20 12H4M11 5L4 12L11 19', up: 'M12 20V4M5 11L12 4L19 11' };
const ar = d => `<svg class="arw" viewBox="0 0 24 24" aria-hidden="true"><path d="${AR[d]}"/></svg>`;

// Картинка или видео (mp4/webm): видео крутится само, без звука, по кругу
const media = (f, alt, a) => /\.(mp4|webm)$/i.test(f)
  ? `<video src="${a}${esc(f)}" autoplay muted loop playsinline preload="metadata" disablepictureinpicture aria-label="${esc(alt)}"></video>`
  : `<img src="${a}${esc(f)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';

/* ---------- данные для языка ---------- */
function dataFor(lang) {
  const { en, ...ru } = SITE;
  const S = lang === 'ru' ? ru : merge(ru, en || {});
  const ALL = RAW_CASES.map(c => { const { en: ce, ...base } = c; return lang === 'ru' ? base : { ...base, ...(ce || {}) }; });
  return { S, CASES: ALL.filter(c => !c.hidden), HIDDEN: ALL.length - ALL.filter(c => !c.hidden).length, T: UI[lang] };
}

/* ---------- общие куски ----------
   a — путь до корня сайта (для картинок, css, шрифтов),
   h — путь до главной страницы ТЕКУЩЕГО языка. */
function head(L, o) {
  const { S } = L;
  const urlOf = (lg, rel) => S.siteUrl + '/' + (lg === 'en' ? 'en/' : '') + rel;
  const og = fs.existsSync(path.join(ROOT, 'assets/img/og.jpg')) ? S.siteUrl + '/assets/img/og.jpg' : '';
  const metrika = S.metrikaId ? `<script>(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${esc(S.metrikaId)},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true});</script>` : '';
  return `<!DOCTYPE html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light only">
<meta name="theme-color" content="#FBFBF9">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${esc(urlOf(o.lang, o.rel))}">
<link rel="alternate" hreflang="ru" href="${esc(urlOf('ru', o.rel))}">
<link rel="alternate" hreflang="en" href="${esc(urlOf('en', o.rel))}">
<link rel="alternate" hreflang="x-default" href="${esc(urlOf('ru', o.rel))}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${o.lang === 'ru' ? 'ru_RU' : 'en_US'}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${esc(urlOf(o.lang, o.rel))}">
${og ? `<meta property="og:image" content="${og}">\n<meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
<link rel="icon" type="image/svg+xml" href="${o.a}assets/favicon.svg">
<link rel="preload" as="font" type="font/woff2" crossorigin href="${o.a}assets/fonts/inter-tight-cyrillic-500-normal.woff2">
<link rel="stylesheet" href="${o.a}assets/css/style.css">
${o.extra || ''}${metrika}
</head>
<body id="top">
<a class="skip" href="#main">${esc(L.T.skip)}</a>
`;
}

function header(L, o) {
  const { T, S } = L, h = o.h;
  const alt = `${o.a}${o.lang === 'ru' ? 'en/' : ''}${o.rel}`;
  const sw = o.lang === 'ru'
    ? `<span class="cur" aria-current="true">RU</span><a href="${alt}" hreflang="en" lang="en" title="English">EN</a>`
    : `<a href="${alt}" hreflang="ru" lang="ru" title="Русский">RU</a><span class="cur" aria-current="true">EN</span>`;
  return `<header class="hd"><div class="wrap hd-in">
 <nav class="menu" aria-label="${o.lang === 'ru' ? 'Разделы' : 'Sections'}">
  <a href="${h}index.html#projects">${esc(T.nav.projects)}</a><a href="${h}index.html#about">${esc(T.nav.about)}</a><a href="#contact">${esc(T.nav.contact)}</a>
 </nav>
 <div class="hd-r"><div class="langsw" role="group" aria-label="${esc(T.langLabel)}">${sw}</div><a class="brand" href="${h}index.html">${esc(S.name)}</a></div>
</div></header>
`;
}

function contact(L) {
  const { S, T } = L, C = S.contacts;
  const rows = [[T.contactRows.telegram, C.telegram], [T.contactRows.email, C.email], [T.contactRows.behance, C.behance]];
  if (S.resume) rows.push([T.resume, { url: S.resume, label: T.download }]);
  return `<section id="contact" class="contact"><div class="wrap">
 <h2 class="rv">${P(S.contactTitle)}</h2>
 <ul class="clist">
  ${rows.map(r => `<li><a href="${esc(r[1].url)}"${ext(r[1].url)}><span class="m">${esc(r[0])}</span><span class="cv">${esc(r[1].label)}</span>${ar('ne')}</a></li>`).join('\n  ')}
 </ul>
</div></section>
`;
}

const footer = (L, a) => `<footer class="ft"><div class="wrap ft-in"><span>© ${year} ${esc(L.S.name)} · ${esc(L.S.city)}</span><a href="#top">${esc(L.T.toTop)} ${ar('up')}</a></div></footer>
<script src="${a}assets/js/main.js" defer></script>
</body>
</html>
`;

const tagsHtml = c => (c.tags || []).map(t => `<span>${P(t)}</span>`).join('');
const cover = (L, c, a) => {
  if (c.cover) { checkFile(c.cover); return media(c.cover, c.title, a); }
  return `<div class="noimg m">${esc(L.T.coverPh)}</div>`;
};

/* ---------- главная ---------- */
function home(L, o) {
  const { S, T, CASES } = L, C = S.contacts, H = S.hero;
  const h1 = esc(H.title).replace(/\{\{(.+?)\}\}/g, '<mark>$1</mark>').replace(/~~(.+?)~~/g, '<s>$1</s>');
  const steps = (S.strip.steps || []).map((s, i) => {
    const c = CASES.find(x => x.id === s.case);
    const inner = `<span class="n">${N(i)}</span><span class="t">${P(s.title)}</span><span class="p">${P(s.text)}</span>${c ? `<span class="go">${esc(c.title)} ${ar('right')}</span>` : ''}`;
    return c ? `<li><a class="step" href="cases/${c.id}.html">${inner}</a></li>` : `<li><div class="step">${inner}</div></li>`;
  }).join('\n  ');

  const projects = CASES.map(c => {
    const nums = (c.nums || []).slice(0, 3).map(x => `<li><b>${P(x[0])}</b><span>${P(x[1])}</span></li>`).join('');
    const meta = [c.client, c.role, c.year].filter(Boolean).map(P).join(' · ');
    return `<article class="proj rv">
  <a class="shot" href="cases/${c.id}.html" aria-label="${esc(c.title)}">${cover(L, c, o.a)}</a>
  <div class="ptxt">
   <div class="tags m">${tagsHtml(c)}</div>
   <h3><a href="cases/${c.id}.html">${P(c.title)}</a></h3>
   <p class="lede">${P(c.sub)}</p>
   ${nums ? `<ul class="nums">${nums}</ul>` : ''}
   <p class="meta m">${meta}</p>
   <a class="more" href="cases/${c.id}.html">${esc(T.readCase)} ${ar('right')}</a>
  </div>
 </article>`;
  }).join('\n ');

  const ab = S.about;
  if (ab.photo) checkFile(ab.photo);
  const photo = ab.photo
    ? `<img src="${o.a}${esc(ab.photo)}" alt="${esc(ab.photoAlt)}" loading="lazy" decoding="async">`
    : `<div class="noimg m">${esc(T.photoPh)}</div>`;
  if (!ab.photo && counting) placeholders++;
  const skills = (ab.skills || []).map(s => `<li>${P(s)}</li>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'Person', name: S.name, jobTitle: 'UX/UI designer', url: S.siteUrl, address: { '@type': 'PostalAddress', addressLocality: S.city, addressCountry: 'RU' }, sameAs: [C.behance.url, C.telegram.url] };
  const extra = `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`;

  return head(L, { ...o, title: S.title, desc: S.description, extra }) + header(L, o) + `<main id="main">
<section class="hero"><div class="wrap">
 <p class="eyebrow m"><i class="dot"></i>${esc(S.name)} · ${esc(S.city)}</p>
 <h1>${h1}</h1>
 <div class="cta">
  <a class="btn primary" href="#projects">${esc(H.primary)} ${ar('right')}</a>
  <a class="btn" href="${esc(C.telegram.url)}"${ext(C.telegram.url)}>${esc(H.secondary)}</a>
  ${S.resume ? `<a class="btn" href="${o.a}${esc(S.resume)}" download>${esc(T.resume)}</a>` : ''}
 </div>
</div></section>

<section class="strip" aria-label="${esc(S.strip.label)}"><div class="wrap">
 <p class="m lab">${P(S.strip.label)}</p>
 <ol class="steps" id="steps">
  ${steps}
 </ol>
</div></section>

<section id="projects" class="projects"><div class="wrap">
 <div class="sh"><h2 class="rv">${esc(T.projects)}</h2><a class="ext" href="${esc(C.behance.url)}"${ext(C.behance.url)}>${esc(T.moreWorks)} ${ar('ne')}</a></div>
 ${projects}
</div></section>

<section id="about" class="about"><div class="wrap ab-in">
 <div class="ph">${photo}</div>
 <div class="atxt">
  <p class="m lab">${esc(T.aboutLabel)}</p>
  <h2 class="rv">${P(ab.statement)}</h2>
  ${ab.bio ? `<p class="bio">${P(ab.bio)}</p>` : ''}
  ${skills ? `<ul class="skills">${skills}</ul>` : ''}
 </div>
</div></section>
</main>
` + contact(L) + footer(L, o.a);
}

/* ---------- страница кейса (один шаблон для всех) ---------- */
function casePage(L, o, c, i) {
  const { S, T, CASES } = L;
  const nx = CASES[(i + 1) % CASES.length];
  const meta = [[T.labels.client, c.client], [T.labels.role, c.role], [T.labels.term, [c.term, c.year].filter(Boolean).join(' · ')], [T.labels.tools, c.tools]]
    .filter(x => x[1]).map(x => `<div><dt class="m">${esc(x[0])}</dt><dd>${P(x[1])}</dd></div>`).join('');
  const link = c.link ? (c.linkUrl
    ? `<a class="btn" href="${esc(c.linkUrl)}" target="_blank" rel="noopener">${P(c.link)} ${ar('ne')}</a>`
    : `<span class="btn ghost">${P(c.link)}</span>`) : '';
  const nums = (c.nums || []).map(x => `<li><b>${P(x[0])}</b><span>${P(x[1])}</span></li>`).join('');
  const sec = (label, text) => text ? `<section class="sec rv"><h2 class="m">${esc(label)}</h2><p>${P(text)}</p></section>` : '';
  const steps = (c.steps || []).map((s, k) => `<li class="rv"><span class="n m">${N(k)}</span><h3>${P(s[0])}</h3><p>${P(s[1])}</p></li>`).join('');
  const gal = (c.gal || []).filter(g => g[3]).map(g => { checkFile(g[3]); return `<figure class="rv" style="grid-column:span ${g[1]}">${media(g[3], /^(pic|\[.*)$/i.test(g[0] || '') ? c.title : g[0], o.a)}</figure>`; }).join('');
  const hero = c.cover ? `<div class="chero">${media(c.cover, c.title, o.a)}</div>` : '';
  if (c.cover) checkFile(c.cover);

  return head(L, { ...o, title: `${c.title} — ${S.name}`, desc: c.sub }) + header(L, o) + `<main id="main" class="case">
<div class="wrap">
 <a class="back" href="${o.h}index.html#projects">${ar('left')} ${esc(T.allProjects)}</a>
 <div class="tags m">${tagsHtml(c)}</div>
 <h1>${P(c.title)}</h1>
 <p class="lede">${P(c.sub)}</p>
 <dl class="cmeta">${meta}</dl>
 ${link ? `<div class="clink">${link}</div>` : ''}
</div>
<div class="wrap">${hero}</div>
<div class="wrap">
 ${nums ? `<ul class="nums big rv">${nums}</ul>` : ''}
 ${sec(T.labels.task, c.task)}
 ${sec(T.labels.solution, c.sol)}
 ${sec(T.labels.result, c.res)}
 ${sec(T.labels.context, c.ctx)}
 ${steps ? `<section class="proc"><h2 class="m">${esc(T.labels.process)}</h2><ol>${steps}</ol></section>` : ''}
 ${gal ? `<div class="gal">${gal}</div>` : ''}
 ${c.quote ? `<blockquote class="quote rv"><p>${P(c.quote)}</p><footer class="m">${P(c.who)}</footer></blockquote>` : ''}
 ${CASES.length > 1 ? `<a class="next rv" href="${nx.id}.html"><span class="m">${esc(T.nextProject)}</span><span class="nt">${P(nx.title)} ${ar('right')}</span></a>` : ''}
</div>
</main>
` + contact(L) + footer(L, o.a);
}

/* ---------- запись файлов ---------- */
const write = (rel, text) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const clean = dir => { const d = path.join(ROOT, dir); if (fs.existsSync(d)) fs.readdirSync(d).filter(f => f.endsWith('.html')).forEach(f => fs.unlinkSync(path.join(d, f))); };
clean('cases'); clean('en/cases');

const langs = [['ru', ''], ['en', 'en/']];
const urls = [];
let summary = '';
langs.forEach(([lang, dir]) => {
  counting = lang === 'ru';
  const L = dataFor(lang);
  const depth = dir ? 1 : 0;
  const up = n => '../'.repeat(n);
  write(dir + 'index.html', home(L, { lang, rel: 'index.html', a: up(depth), h: '' }));
  urls.push(L.S.siteUrl + '/' + dir);
  L.CASES.forEach((c, i) => {
    write(`${dir}cases/${c.id}.html`, casePage(L, { lang, rel: `cases/${c.id}.html`, a: up(depth + 1), h: '../' }, c, i));
    urls.push(`${L.S.siteUrl}/${dir}cases/${c.id}.html`);
  });
  summary += `${lang.toUpperCase()}: index.html + ${L.CASES.length} кейсов (скрыто: ${L.HIDDEN}). `;
});
const siteUrl = SITE.siteUrl;
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);

/* ---------- отчёт ---------- */
console.log('Готово. ' + summary);
if (/[\[\]]/.test(siteUrl)) console.log('! В data/site.js не указан siteUrl (адрес сайта).');
if (placeholders) console.log(`! Осталось заполнить мест с [скобками] (русская версия): ${placeholders} (на сайте они красные).`);
if (missing.length) console.log('! Не найдены файлы картинок:\n  ' + [...new Set(missing)].join('\n  '));
if (!fs.existsSync(path.join(ROOT, 'assets/img/og.jpg'))) console.log('i Для превью в соцсетях положи картинку 1200×630 в assets/img/og.jpg.');
