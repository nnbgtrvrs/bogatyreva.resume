#!/usr/bin/env node
/*
  Сборка сайта (v2, спокойный стиль «сайт-резюме»).
  Нужен только Node.js. Запуск:  node build.js
  Читает data/site.js и data/cases.js, пишет index.html и cases/<id>.html.
*/
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const S = require('./data/site.js');
const ALL = require('./data/cases.js');
const PH = fs.existsSync(path.join(ROOT, 'data/placeholders.js')) ? require('./data/placeholders.js') : {};
const CASES = ALL.filter(c => !c.hidden);
const year = new Date().getFullYear();
let placeholders = 0;
const missing = [];

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// текст + подсветка [заполнить] + переносы строк
const P = s => esc(s).replace(/\[([^\]]*)\]/g, m => { placeholders++; return '<span class="pl">' + m + '</span>'; }).replace(/\n/g, '<br>');
const N = i => String(i + 1).padStart(2, '0');
const checkFile = f => { if (f && !fs.existsSync(path.join(ROOT, f))) missing.push(f); };
const TL = { web: 'Веб', poster: 'Постеры', product: 'Продукт', smm: 'Соцсети' };

// Стрелки рисуем SVG-ом: символы ↗ → на iPhone превращаются в эмодзи
const AR = { ne: 'M5 19L19 5M8 5H19V16', right: 'M4 12H20M13 5L20 12L13 19', left: 'M20 12H4M11 5L4 12L11 19', up: 'M12 20V4M5 11L12 4L19 11' };
const ar = d => `<svg class="arw" viewBox="0 0 24 24" aria-hidden="true"><path d="${AR[d]}"/></svg>`;

// Картинка или видео (mp4/webm): видео крутится само, без звука, по кругу
const media = (f, alt, b) => /\.(mp4|webm)$/i.test(f)
  ? `<video src="${b}${esc(f)}" autoplay muted loop playsinline preload="metadata" disablepictureinpicture aria-label="${esc(alt)}"></video>`
  : `<img src="${b}${esc(f)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;

const C = S.contacts;
const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';

/* ---------- общие куски ---------- */
function head(o) {
  const url = S.siteUrl + '/' + o.path;
  const og = fs.existsSync(path.join(ROOT, 'assets/img/og.jpg')) ? S.siteUrl + '/assets/img/og.jpg' : '';
  const metrika = S.metrikaId ? `<script>(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${esc(S.metrikaId)},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true});</script>` : '';
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light only">
<meta name="theme-color" content="#FBFBF9">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ru_RU">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${esc(url)}">
${og ? `<meta property="og:image" content="${og}">\n<meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
<link rel="icon" type="image/svg+xml" href="${o.base}assets/favicon.svg">
<link rel="preload" as="font" type="font/woff2" crossorigin href="${o.base}assets/fonts/onest-cyrillic-900-normal.woff2">
<link rel="stylesheet" href="${o.base}assets/css/style.css">
${o.extra || ''}${metrika}
</head>
<body id="top">
<a class="skip" href="#main">К содержимому</a>
`;
}

const header = b => `<header class="hd"><div class="wrap hd-in">
 <a class="brand" href="${b}index.html">${esc(S.name)}</a>
 <nav class="menu" aria-label="Разделы">
  <a href="${b}index.html#projects">Проекты</a><a href="${b}index.html#about">Обо мне</a><a href="#contact">Контакты</a>
 </nav>
</div></header>
`;

const contact = () => {
  const rows = [
    ['Telegram', C.telegram],
    ['Email', C.email],
    ['Behance', C.behance]
  ];
  if (S.resume) rows.push(['Резюме (PDF)', { url: S.resume, label: 'Скачать' }]);
  return `<section id="contact" class="contact"><div class="wrap">
 <h2 class="rv">${P(S.contactTitle || 'Давайте поговорим')}</h2>
 <ul class="clist">
  ${rows.map(r => `<li><a href="${esc(r[1].url)}"${ext(r[1].url)}><span class="m">${r[0]}</span><span class="cv">${esc(r[1].label)}</span>${ar('ne')}</a></li>`).join('\n  ')}
 </ul>
</div></section>
`;
};

const footer = b => `<footer class="ft"><div class="wrap ft-in"><span>© ${year} ${esc(S.name)} · ${esc(S.city)}</span><a href="#top">Наверх ${ar('up')}</a></div></footer>
<script src="${b}assets/js/main.js" defer></script>
</body>
</html>
`;

const tagsHtml = c => (c.tags || []).map(t => `<span>${P(t)}</span>`).join('');
const cover = (c, b) => {
  if (c.cover) { checkFile(c.cover); return media(c.cover, c.title, b); }
  return '<div class="noimg m">[обложка кейса]</div>';
};

/* ---------- главная ---------- */
function home() {
  const H = S.hero;
  // Заголовок: слово в {{двойных фигурных}} подсвечивается маркером, в ~~двойных тильдах~~ зачёркивается
  const h1 = esc(H.title).replace(/\{\{(.+?)\}\}/g, '<mark>$1</mark>').replace(/~~(.+?)~~/g, '<s>$1</s>');
  const steps = (S.strip.steps || []).map((s, i) => {
    const c = CASES.find(x => x.id === s.case);
    const inner = `<span class="n">${N(i)}</span><span class="t">${P(s.title)}</span><span class="p">${P(s.text)}</span>${c ? `<span class="go">${esc(c.title)} ${ar('right')}</span>` : ''}`;
    return c ? `<li><a class="step" href="cases/${c.id}.html">${inner}</a></li>` : `<li><div class="step">${inner}</div></li>`;
  }).join('\n  ');

  const projects = CASES.map((c, i) => {
    const nums = (c.nums || []).slice(0, 3).map(x => `<li><b>${P(x[0])}</b><span>${P(x[1])}</span></li>`).join('');
    const meta = [c.client, c.role, c.year].filter(Boolean).map(P).join(' · ');
    return `<article class="proj rv">
  <a class="shot" href="cases/${c.id}.html" aria-label="${esc(c.title)}">${cover(c, '')}</a>
  <div class="ptxt">
   <div class="tags m">${tagsHtml(c)}</div>
   <h3><a href="cases/${c.id}.html">${P(c.title)}</a></h3>
   <p class="lede">${P(c.sub)}</p>
   ${nums ? `<ul class="nums">${nums}</ul>` : ''}
   <p class="meta m">${meta}</p>
   <a class="more" href="cases/${c.id}.html">Читать кейс ${ar('right')}</a>
  </div>
 </article>`;
  }).join('\n ');

  const ab = S.about;
  if (ab.photo) checkFile(ab.photo);
  const photo = ab.photo
    ? `<img src="${esc(ab.photo)}" alt="${esc(ab.photoAlt)}" loading="lazy" decoding="async">`
    : '<div class="noimg m">[Фото 4:5]</div>';
  if (!ab.photo) placeholders++;
  const skills = (ab.skills || []).map(s => `<li>${P(s)}</li>`).join('');

  const ld = { '@context': 'https://schema.org', '@type': 'Person', name: S.name, jobTitle: 'UX/UI-дизайнер', url: S.siteUrl, address: { '@type': 'PostalAddress', addressLocality: S.city, addressCountry: 'RU' }, sameAs: [C.behance.url, C.telegram.url] };
  const extra = `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`;

  return head({ title: S.title, desc: S.description, base: '', path: '', extra }) + header('') + `<main id="main">
<section class="hero"><div class="wrap">
 <p class="eyebrow m"><i class="dot"></i>${esc(S.name)} · ${esc(S.city)}</p>
 <h1>${h1}</h1>
 <div class="cta">
  <a class="btn primary" href="#projects">${esc(H.primary)} ${ar('right')}</a>
  <a class="btn" href="${esc(C.telegram.url)}"${ext(C.telegram.url)}>${esc(H.secondary)}</a>
  ${S.resume ? `<a class="btn" href="${esc(S.resume)}" download>Резюме (PDF)</a>` : ''}
 </div>
</div></section>

<section class="strip" aria-label="${esc(S.strip.label)}"><div class="wrap">
 <p class="m lab">${P(S.strip.label)}</p>
 <ol class="steps" id="steps">
  ${steps}
 </ol>
</div></section>

<section id="projects" class="projects"><div class="wrap">
 <div class="sh"><h2 class="rv">Проекты</h2><a class="ext" href="${esc(C.behance.url)}"${ext(C.behance.url)}>Другие работы на Behance ${ar('ne')}</a></div>
 ${projects}
</div></section>

<section id="about" class="about"><div class="wrap ab-in">
 <div class="ph">${photo}</div>
 <div class="atxt">
  <p class="m lab">Обо мне</p>
  <h2 class="rv">${P(ab.statement)}</h2>
  ${ab.bio ? `<p class="bio">${P(ab.bio)}</p>` : ''}
  ${skills ? `<ul class="skills">${skills}</ul>` : ''}
 </div>
</div></section>
</main>
` + contact() + footer('');
}

/* ---------- страница кейса (один шаблон для всех) ---------- */
function casePage(c, i) {
  const b = '../';
  const nx = CASES[(i + 1) % CASES.length];
  const meta = [['Клиент', c.client], ['Роль', c.role], ['Срок', [c.term, c.year].filter(Boolean).join(' · ')], ['Инструменты', c.tools]]
    .filter(x => x[1]).map(x => `<div><dt class="m">${x[0]}</dt><dd>${P(x[1])}</dd></div>`).join('');
  const link = c.link ? (c.linkUrl
    ? `<a class="btn" href="${esc(c.linkUrl)}" target="_blank" rel="noopener">${P(c.link)} ${ar('ne')}</a>`
    : `<span class="btn ghost">${P(c.link)}</span>`) : '';
  const nums = (c.nums || []).map(x => `<li><b>${P(x[0])}</b><span>${P(x[1])}</span></li>`).join('');
  const sec = (label, text) => text ? `<section class="sec rv"><h2 class="m">${label}</h2><p>${P(text)}</p></section>` : '';
  const steps = (c.steps || []).map((s, k) => `<li class="rv"><span class="n m">${N(k)}</span><h3>${P(s[0])}</h3><p>${P(s[1])}</p></li>`).join('');
  const gal = (c.gal || []).filter(g => g[3]).map(g => { checkFile(g[3]); return `<figure class="rv" style="grid-column:span ${g[1]}">${media(g[3], /^(pic|\[.*)$/i.test(g[0] || '') ? c.title : g[0], b)}</figure>`; }).join('');
  const hero = c.cover ? `<div class="chero">${media(c.cover, c.title, b)}</div>` : '';
  if (c.cover) checkFile(c.cover);

  return head({ title: `${c.title} — ${S.name}`, desc: c.sub, base: b, path: `cases/${c.id}.html` }) + header(b) + `<main id="main" class="case">
<div class="wrap">
 <a class="back" href="${b}index.html#projects">${ar('left')} Все проекты</a>
 <div class="tags m">${tagsHtml(c)}</div>
 <h1>${P(c.title)}</h1>
 <p class="lede">${P(c.sub)}</p>
 <dl class="cmeta">${meta}</dl>
 ${link ? `<div class="clink">${link}</div>` : ''}
</div>
<div class="wrap">${hero}</div>
<div class="wrap">
 ${nums ? `<ul class="nums big rv">${nums}</ul>` : ''}
 ${sec('Задача', c.task)}
 ${sec('Решение', c.sol)}
 ${sec('Результат', c.res)}
 ${sec('Контекст', c.ctx)}
 ${steps ? `<section class="proc"><h2 class="m">Процесс</h2><ol>${steps}</ol></section>` : ''}
 ${gal ? `<div class="gal">${gal}</div>` : ''}
 ${c.quote ? `<blockquote class="quote rv"><p>${P(c.quote)}</p><footer class="m">${P(c.who)}</footer></blockquote>` : ''}
 ${CASES.length > 1 ? `<a class="next rv" href="${nx.id}.html"><span class="m">Следующий проект</span><span class="nt">${P(nx.title)} ${ar('right')}</span></a>` : ''}
</div>
</main>
` + contact() + footer(b);
}

/* ---------- запись файлов ---------- */
const casesDir = path.join(ROOT, 'cases');
fs.mkdirSync(casesDir, { recursive: true });
fs.readdirSync(casesDir).filter(f => f.endsWith('.html')).forEach(f => fs.unlinkSync(path.join(casesDir, f)));

fs.writeFileSync(path.join(ROOT, 'index.html'), home());
CASES.forEach((c, i) => fs.writeFileSync(path.join(casesDir, c.id + '.html'), casePage(c, i)));

const urls = [''].concat(CASES.map(c => `cases/${c.id}.html`));
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${S.siteUrl}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${S.siteUrl}/sitemap.xml\n`);

/* ---------- отчёт ---------- */
console.log(`Готово: index.html + ${CASES.length} стр. кейсов (скрыто: ${ALL.length - CASES.length}).`);
if (/[\[\]]/.test(S.siteUrl)) console.log('! В data/site.js не указан siteUrl (адрес сайта).');
if (placeholders) console.log(`! Осталось заполнить мест с [скобками]: ${placeholders} (на сайте они красные).`);
if (missing.length) console.log('! Не найдены файлы картинок:\n  ' + [...new Set(missing)].join('\n  '));
if (!fs.existsSync(path.join(ROOT, 'assets/img/og.jpg'))) console.log('i Для превью в соцсетях положи картинку 1200×630 в assets/img/og.jpg.');
