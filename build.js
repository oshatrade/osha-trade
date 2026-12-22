#!/usr/bin/env node
/* Osha Trade catalogue generator: data/catalogue.csv -> dist/ */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'dist');
const DATA = process.argv[2] || path.join(ROOT, 'data', 'catalogue.json');
const BASE = process.env.SITE_URL || 'https://osha-trade.pages.dev';

const PHONE_LOCAL = '01015777945';
const PHONE_INTL = '201015777945';
const ADDRESS = 'باب اللوق — وسط البلد، القاهرة';
const SITE_NAME = 'أوشا تريد | Osha Trade';

const BRANDS = {
  uniview: {
    en: 'Uniview', ar: 'يونيفيو',
    tag: 'كاميرات IP وكاميرات HD أنالوج ومسجلات NVR وDVR',
    desc: 'خط يونيفيو الكامل: كاميرات IP بدقة 5 ميجابكسل، كاميرات توريت أنالوج بخرج TVI/AHD/CVI/CVBS، ومسجلات NVR وDVR بقنوات مختلفة. كل موديل بصفحة فيها مواصفاته وأمر الشراء على واتساب.',
  },
  zkteco: {
    en: 'ZKTeco', ar: 'زد كي تيكو',
    tag: 'أجهزة الحضور والانصراف والتحكم في الدخول',
    desc: 'أجهزة بصمة ووجه للحضور والانصراف والتحكم في دخول الأبواب: موديلات USB بسيطة، وموديلات شبكة TCP/IP، وأجهزة بشاشة وكاميرا.',
  },
  tplink: {
    en: 'TP-Link', ar: 'تي بي لينك',
    tag: 'كاميرات Tapo، راوترات، مقويات شبكة، سويتشات، وكروت شبكة',
    desc: 'خط TP-Link الكامل: كاميرات Tapo المنزلية، راوترات ADSL والراوترات اللاسلكية، مقويات الشبكة، سويتشات PoE وعادية، وكروت ومحولات الشبكة.',
  },
  mercusys: {
    en: 'Mercusys', ar: 'ميركوسيس',
    tag: 'كاميرات، سويتشات، مقويات، ومحولات شبكة',
    desc: 'خط Mercusys: كاميرات مراقبة، سويتشات، مقويات شبكة، ومحولات — نفس مجموعة TP-Link باقتصادي.',
  },
};

const CATS = {
  'uniview|ip-cameras': ['كاميرات IP', 'كاميرات شبكة بدقة 5 ميجابكسل، PoE، تسجيل على كارت ميموري أو على الـNVR.'],
  'uniview|hd-cameras': ['كاميرات HD أنالوج', 'كاميرات توريت وبوليت بخرج BNC تدعم TVI / AHD / CVI / CVBS — تتوصل على مسجلات XVR.'],
  'uniview|nvr': ['مسجلات NVR', 'مسجلات شبكة لتسجيل كاميرات IP — من 4 قنوات لحد 32 قناة.'],
  'uniview|xvr': ['مسجلات XVR', 'مسجلات هجينة تجمع الكاميرات الأنالوج وكاميرات IP على جهاز واحد.'],
  'zkteco|time-attendance': ['الحضور والانصراف', 'أجهزة بصمة لتسجيل حضور الموظفين وتقارير الرواتب.'],
  'zkteco|access-control': ['بصمة ووجه للتحكم في الدخول', 'أجهزة تحكم في دخول الأبواب بالوجه والبصمة والكارت.'],
  'tplink|tapo-cameras': ['كاميرات Tapo', 'كاميرات مراقبة منزلية من Tapo — Wi-Fi، رؤية ليلية، وكشف حركة.'],
  'tplink|routers': ['راوترات', 'راوترات لاسلكية وراوترات ADSL/VDSL.'],
  'tplink|extenders': ['مقويات الشبكة', 'مقويات Wi-Fi لتوسيع التغطية في المنزل أو المكتب.'],
  'tplink|switches': ['سويتشات', 'سويتشات شبكة عادية وسويتشات PoE لتغذية الكاميرات.'],
  'tplink|adapters': ['كروت ومحولات شبكة', 'كروت Wi-Fi USB ومحولات شبكة.'],
  'mercusys|cameras': ['كاميرات', 'كاميرات مراقبة Mercusys.'],
  'mercusys|switches': ['سويتشات', 'سويتشات شبكة Mercusys.'],
  'mercusys|extenders': ['مقويات', 'مقويات شبكة Mercusys.'],
  'mercusys|adapters': ['محولات', 'محولات شبكة Mercusys.'],
};

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const slug = (s) => (String(s || '').trim().toLowerCase()
  .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '') || 'model');

function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c === '\r') { /* skip */ }
    else cell += c;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift().map((h) => h.trim());
  return rows.filter((r) => r.some((v) => String(v).trim() !== '')).map((r) => {
    const o = {};
    head.forEach((h, i) => { o[h] = (r[i] || '').trim(); });
    return o;
  });
}

function readRows(file) {
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  const brandAr = {}; doc.brands.forEach((b) => { brandAr[b.id] = b.name_ar; });
  const catAr = {}; doc.categories.forEach((c) => { catAr[c.id] = c.name_ar; });
  const out = doc.models.filter((m) => m.visible !== false).map((m) => ({
    brand: m.brand, brand_ar: brandAr[m.brand] || m.brand,
    cat: m.category, cat_ar: catAr[m.category] || m.category,
    model: m.model, name: m.name_ar || m.model,
    quick: (m.quick || []).map((q) => q.ar || q.en || '').filter(Boolean),
    specs: (m.specs || []).filter((x) => x.label_ar && x.value).map((x) => [x.label_ar, x.value]),
    image: m.image || '', sort: m.sort || 0,
  }));
  out.sort((a, b) => (a.brand < b.brand ? -1 : a.brand > b.brand ? 1 : 0) || a.sort - b.sort || (a.model < b.model ? -1 : 1));
  return out;
}

const HEAD = (title, desc) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="icon" href="/assets/img/favicon.png">
<link rel="stylesheet" href="/assets/style.css">
</head>
<body>
<header class="site-head"><div class="wrap head-in">
  <a class="brandmark" href="/"><img src="/assets/img/logo-ar-ink.png" alt="أوشا تريد"></a>
  <nav class="nav">
    <a href="/">الرئيسية</a>
    <a href="/brands/">البراندات</a>
    <a href="/contact/">تواصل معنا</a>
  </nav>
  <div class="head-actions">
    <a class="cart-link" href="/cart/">السلة <span class="cart-count" data-n="0">0</span></a>
  </div>
</div></header>
<main>
`;

const FOOT = `</main>
<!-- deploy:git -->
<footer><div class="wrap">
  <div class="foot-grid">
    <div>
      <img class="foot-logo" src="/assets/img/logo-ar-white.png" alt="أوشا تريد">
      <p class="small muted">توريد كاميرات المراقبة وأنظمة الأمن — جملة للتجار والموزعين والمقاولين.</p>
    </div>
    <div>
      <h4>الكتالوج</h4>
      <a href="/brands/">كل البراندات</a>
      <a href="/b/uniview/">يونيفيو</a>
      <a href="/b/zkteco/">ZKTeco</a>
      <a href="/b/tapo/">Tapo</a>
    </div>
    <div>
      <h4>تواصل</h4>
      <a href="tel:${PHONE_LOCAL}" dir="ltr">${PHONE_LOCAL}</a>
      <a href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">واتساب</a>
      <a href="/contact/">العنوان والتفاصيل</a>
    </div>
  </div>
  <div class="copy">
    <span>© أوشا تريد — الأسعار عند الطلب.</span>
    <span>${esc(ADDRESS)}</span>
  </div>
</div></footer>
<script src="/assets/app.js"></script>
</body></html>
`;

const layout = (title, desc, body) => HEAD(title, desc) + body + FOOT;

const CAM_SVG = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="14" width="40" height="24" rx="4"/><path d="M16 14l3-4h10l3 4"/><circle cx="24" cy="26" r="7"/><circle cx="24" cy="26" r="2.5"/></svg>';

const imgOk = (f) => !!f && fs.existsSync(path.join(ROOT, 'assets', 'img', f));

function mediaBlock(m, cls) {
  cls = cls || 'model-media';
  if (imgOk(m.image)) return `<div class="${cls}"><img src="/assets/img/${esc(m.image)}" alt="${esc(m.model)}" loading="lazy"></div>`;
  return `<div class="${cls}"><div class="media-ph">${CAM_SVG}<span>صورة قريبًا</span></div></div>`;
}

function addData(m) {
  return JSON.stringify({
    model: m.model, name: m.name, brand: m.brand_ar || m.brand,
    img: imgOk(m.image) ? '/assets/img/' + m.image : '',
    url: `/b/${m.brand}/${m.cat}/${slug(m.model)}/`,
  }).replace(/'/g, '&#39;');
}

function modelCard(m) {
  const chips = m.quick.slice(0, 4).map((c) => `<span class="chip">${esc(c)}</span>`).join('');
  const url = `/b/${m.brand}/${m.cat}/${slug(m.model)}/`;
  return `<article class="card model-card">
  ${mediaBlock(m)}
  <div class="model-body">
    <div class="model-code">${esc(m.model)}</div>
    <div class="model-name">${esc(m.name)}</div>
    <div class="chips">${chips}</div>
    <div class="model-actions">
      <a class="btn btn-ghost btn-sm" href="${url}">التفاصيل</a>
      <button class="btn btn-primary btn-sm" type="button" data-add='${addData(m)}'>أضف للسلة</button>
    </div>
  </div>
</article>`;
}

function crumbs(items) {
  return '<div class="wrap"><nav class="crumbs">' + items.map(([label, href], i) =>
    (i ? '<span class="sep">/</span>' : '') + (href ? `<a href="${href}">${esc(label)}</a>` : `<span>${esc(label)}</span>`)
  ).join('') + '</nav></div>';
}

function write(p, content) {
  const full = p.endsWith('/') ? path.join(OUT, p.replace(/^\/|\/$/g, ''), 'index.html') : path.join(OUT, p.replace(/^\//, ''));
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function build(rows) {
  if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  fs.cpSync(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), { recursive: true });

  const byBrand = {};
  Object.keys(BRANDS).forEach((b) => { byBrand[b] = []; });
  rows.forEach((m) => { (byBrand[m.brand] = byBrand[m.brand] || []).push(m); });
  const brandsWithModels = Object.keys(byBrand).filter((b) => byBrand[b].length);
  const n = rows.length;

  const brandCards = Object.keys(BRANDS).map((b) => {
    const ms = byBrand[b] || [];
    const cats = new Set(ms.map((m) => m.cat));
    const meta = BRANDS[b];
    return `<a class="card" href="/b/${b}/">
  <div class="kicker">${esc(meta.en)}</div>
  <h3>${esc(meta.ar)}</h3>
  <p class="small muted">${esc(meta.tag)}</p>
  <div class="count">${ms.length} موديل — ${cats.size} فئة</div>
</a>`;
  }).join('');

  write('index.html', layout(`${SITE_NAME} — توريد كاميرات مراقبة وأنظمة أمنية`,
    'أوشا تريد: توريد كاميرات مراقبة وأنظمة أمنية بأسعار الجملة — كتالوج براندات وفئات وموديلات، والطلب بعرض سعر على واتساب.', `
<section class="hero"><div class="wrap hero-in hero-grid">
  <div>
  <div class="eyebrow">توريد جملة — ${esc(ADDRESS)}</div>
  <h1>كاميرات مراقبة وأنظمة أمنية — توريد للتجار والموزعين</h1>
  <p class="lead">أوشا تريد بتورّد كاميرات المراقبة وأجهزة الحضور والتحكم في الدخول بأسعار الجملة. الكتالوج مقسّم براند ← فئة ← موديل، وكل موديل بصفحة فيها مواصفاته. السعر بيتبعت بعرض على واتساب.</p>
  <div class="hero-cta">
    <a class="btn btn-primary" href="/brands/">تصفح الكتالوج</a>
    <a class="btn btn-ghost" href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">كلّمنا على واتساب</a>
  </div>
  </div>
  <div class="hero-art"><img src="/assets/img/ipc2125lb.webp" alt="كاميرا يونيفيو IPC2125LB-AF40K-A2"></div>
</div>
<div class="wrap">
  <div class="stats">
    <div class="stat"><b>${brandsWithModels.length}</b><span>براندات في الكتالوج</span></div>
    <div class="stat"><b>${n}</b><span>موديل بصفحة ومواصفات</span></div>
    <div class="stat"><b>عرض سعر</b><span>الطلب على واتساب</span></div>
    <div class="stat"><b dir="ltr">${esc(PHONE_LOCAL)}</b><span>للطلب والاستفسار</span></div>
  </div>
</div></section>

<section class="block"><div class="wrap">
  <div class="sec-head">
    <div><h2>البراندات</h2><p>كل براند مقسّم لفئات، وكل فئة فيها الموديلات المتاحة.</p></div>
    <a class="btn btn-ghost btn-sm" href="/brands/">كل البراندات</a>
  </div>
  <div class="grid grid-brands">${brandCards}</div>
</div></section>

<section class="block"><div class="wrap">
  <div class="sec-head"><div><h2>إزاي تطلب</h2><p>من غير تسجيل ومن غير دفع أونلاين — القايمة بتوصلنا على واتساب جاهزة.</p></div></div>
  <div class="grid grid-cats steps">
    <div class="step"><h3>اختار الموديلات</h3><p>اتنقل براند ← فئة ← موديل، وضيف اللي محتاجه للسلة.</p></div>
    <div class="step"><h3>حدد الكميات</h3><p>افتح السلة وظبط كمية كل موديل، واكتب اسمك وملاحظاتك.</p></div>
    <div class="step"><h3>ابعت على واتساب</h3><p>زرار واحد يفتح واتساب بقايمة الموديلات والكميات — وبنرد بعرض السعر والتوافر.</p></div>
  </div>
</div></section>

<section class="block" style="border-bottom:0"><div class="wrap">
  <div class="sec-head"><div><h2>تواصل</h2><p>${esc(ADDRESS)}</p></div></div>
  <div class="info-grid">
    <div class="info"><span>تليفون وواتساب</span><b dir="ltr">${esc(PHONE_LOCAL)}</b></div>
    <div class="info"><span>العنوان</span><b>${esc(ADDRESS)}</b></div>
    <div class="info"><span>الطلب</span><b>عرض سعر على واتساب</b></div>
  </div>
</div></section>
`));

  const allBrandCards = Object.keys(BRANDS).map((b) => {
    const ms = byBrand[b] || [];
    const meta = BRANDS[b];
    return `<a class="card" href="/b/${b}/">
  <div class="kicker">${esc(meta.en)}</div><h3>${esc(meta.ar)}</h3>
  <p class="small muted">${esc(meta.desc)}</p>
  <div class="count">${ms.length} موديل</div></a>`;
  }).join('');

  write('brands/index.html', layout('البراندات — ' + SITE_NAME, 'براندات أوشا تريد: Uniview و ZKTeco و Tapo.',
    crumbs([['الرئيسية', '/'], ['البراندات', null]]) + `
<div class="wrap page-head"><h1>البراندات</h1>
<p>اختار البراند، وبعدين الفئة، وبعدين الموديل.</p></div>
<section class="block" style="border-bottom:0"><div class="wrap"><div class="grid grid-brands">${allBrandCards}</div></div></section>`));

  const waAsk = `https://wa.me/${PHONE_INTL}`;

  Object.keys(BRANDS).forEach((b) => {
    const meta = BRANDS[b];
    const ms = byBrand[b] || [];
    const cats = {};
    ms.forEach((m) => { (cats[m.cat] = cats[m.cat] || []).push(m); });
    if (!Object.keys(cats).length) {
      Object.keys(CATS).filter((k) => k.startsWith(b + '|')).forEach((k) => { cats[k.split('|')[1]] = []; });
    }

    const catCards = Object.keys(cats).map((c) => {
      const cm = CATS[b + '|' + c] || [c, ''];
      return `<a class="card" href="/b/${b}/${c}/">
  <div class="kicker">${cats[c].length} موديل</div><h3>${esc(cm[0])}</h3>
  <p class="small muted">${esc(cm[1])}</p></a>`;
    }).join('');

    let modelGrid = ms.map(modelCard).join('');
    if (!ms.length) {
      modelGrid = `<div class="empty" style="grid-column:1/-1">
  <h2>الكتالوج قيد الإضافة</h2>
  <p>موديلات البراند ده لسه بتتضاف. ابعتلنا الموديل اللي محتاجه على واتساب ونقولك المتاح والسعر.</p>
  <p style="margin-top:16px"><a class="btn btn-primary" href="${waAsk}" target="_blank" rel="noopener">اسأل عن موديل</a></p>
</div>`;
    }

    write(`b/${b}/index.html`, layout(`${meta.ar} — ${SITE_NAME}`, `${meta.en}: ${meta.tag}`,
      crumbs([['الرئيسية', '/'], ['البراندات', '/brands/'], [meta.ar, null]]) + `
<div class="wrap page-head"><div class="kicker" style="color:var(--orange);font-size:13px;font-weight:600;margin-bottom:8px">${esc(meta.en)}</div>
<h1>${esc(meta.ar)}</h1><p>${esc(meta.desc)}</p></div>
<section class="block"><div class="wrap">
  <div class="sec-head"><div><h2>الفئات</h2></div></div>
  <div class="grid grid-cats">${catCards}</div>
</div></section>
<section class="block" style="border-bottom:0"><div class="wrap">
  <div class="sec-head"><div><h2>الموديلات</h2><p>${ms.length} موديل في الكتالوج.</p></div></div>
  <div class="grid grid-models">${modelGrid}</div>
</div></section>`));

    Object.keys(cats).forEach((c) => {
      const cms = cats[c];
      const cm = CATS[b + '|' + c] || [c, ''];
      let grid = cms.map(modelCard).join('');
      if (!cms.length) {
        grid = `<div class="empty" style="grid-column:1/-1">
  <h2>الفئة قيد الإضافة</h2><p>ابعتلنا الموديل اللي محتاجه على واتساب ونقولك المتاح والسعر.</p>
  <p style="margin-top:16px"><a class="btn btn-primary" href="${waAsk}" target="_blank" rel="noopener">اسأل عن موديل</a></p></div>`;
      }
      write(`b/${b}/${c}/index.html`, layout(`${cm[0]} ${meta.ar} — ${SITE_NAME}`, cm[1] || cm[0],
        crumbs([['الرئيسية', '/'], ['البراندات', '/brands/'], [meta.ar, `/b/${b}/`], [cm[0], null]]) + `
<div class="wrap page-head"><h1>${esc(cm[0])} — ${esc(meta.ar)}</h1><p>${esc(cm[1])}</p></div>
<section class="block" style="border-bottom:0"><div class="wrap">
  <div class="grid grid-models">${grid}</div>
</div></section>`));

      cms.forEach((m) => {
        const specs = m.specs.map(([k, v]) => `<div class="spec-row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
        const chips = m.quick.map((q) => `<span class="chip">${esc(q)}</span>`).join('');
        const waMsg = encodeURIComponent(`عايز أعرف سعر وتوافر: ${m.brand_ar || m.brand} ${m.model}`);
        const rel = cms.filter((x) => x.model !== m.model).slice(0, 3);
        const relHtml = rel.length ? `<section class="block" style="border-bottom:0"><div class="wrap">
  <div class="sec-head"><div><h2>موديلات تانية في نفس الفئة</h2></div></div>
  <div class="grid grid-models">${rel.map(modelCard).join('')}</div></div></section>` : '';
        write(`b/${b}/${c}/${slug(m.model)}/index.html`,
          layout(`${m.model} — ${m.name} | ${SITE_NAME}`,
            `${m.model} من ${meta.ar}: ${m.name}. المواصفات والسعر عند الطلب على واتساب.`,
            crumbs([['الرئيسية', '/'], ['البراندات', '/brands/'], [meta.ar, `/b/${b}/`], [cm[0], `/b/${b}/${c}/`], [m.model, null]]) + `
<div class="wrap"><div class="detail">
  <div>${mediaBlock(m, 'detail-media')}</div>
  <div>
    <div class="kicker" style="color:var(--orange);font-size:13px;font-weight:600;margin-bottom:8px">${esc(meta.ar)} — ${esc(cm[0])}</div>
    <h1>${esc(m.model)}</h1>
    <div class="sub">${esc(m.name)}</div>
    <div class="chips" style="margin-top:14px">${chips}</div>
    <div class="price-note">السعر عند الطلب — بنبعت عرض سعر على واتساب</div>
    <div class="buybox">
      <div class="buybox-row">
        <div class="qty"><button type="button" onclick="var i=document.getElementById('qty');i.value=Math.max(1,(parseInt(i.value)||1)-1)">−</button>
        <input id="qty" type="text" inputmode="numeric" value="1">
        <button type="button" onclick="var i=document.getElementById('qty');i.value=(parseInt(i.value)||1)+1">+</button></div>
        <button class="btn btn-primary" type="button" data-add='${addData(m)}'>أضف للسلة</button>
      </div>
      <a class="btn btn-ghost btn-block" href="https://wa.me/${PHONE_INTL}?text=${waMsg}" target="_blank" rel="noopener">اسأل عن السعر على واتساب</a>
    </div>
  </div>
</div>
<div class="specs">
  <h2>المواصفات</h2>
  <dl>${specs}</dl>
  <div class="note">المواصفات منشورة من كتالوج المُصنّع. التوافر والسعر بيتأكدوا معاك على واتساب قبل الطلب.</div>
</div>
<div style="height:48px"></div></div>
${relHtml}`));
      });
    });
  });

  write('cart/index.html', layout('سلة الطلب — ' + SITE_NAME, 'سلة طلب أوشا تريد: ضيف الموديلات وابعت القايمة على واتساب.',
    crumbs([['الرئيسية', '/'], ['السلة', null]]) + `
<div class="wrap page-head"><h1>سلة الطلب</h1>
<p>ضيف الموديلات والكميات، وابعت القايمة على واتساب — مفيش دفع أونلاين، بنرد بعرض السعر والتوافر.</p></div>
<div class="wrap"><div class="cart-wrap" id="cart-body">
  <div>
    <div class="cart-list" id="cart-list"></div>
    <p class="small muted" style="margin-top:14px">السلة محفوظة على جهازك — لو قفلت الصفحة وفتحتها تاني هتلاقي الموديلات زي ما هي.</p>
  </div>
  <aside class="summary">
    <h2>ملخص الطلب</h2>
    <div class="line"><span>عدد الأصناف</span><b id="sum-models">0</b></div>
    <div class="line"><span>إجمالي القطع</span><b id="sum-qty">0</b></div>
    <div class="field" style="margin-top:14px"><label for="cust-name">اسمك</label><input id="cust-name" type="text" placeholder="اسمك أو اسم المحل"></div>
    <div class="field"><label for="cust-note">ملاحظات (اختياري)</label><textarea id="cust-note" rows="3" placeholder="مثلاً: عايز 8 كاميرات ومسجل 8 قنوات"></textarea></div>
    <button class="btn btn-primary btn-block" id="send-wa" type="button">أرسل الطلب على واتساب</button>
    <p class="small muted" style="margin-top:12px">بيتبعت كرسالة واتساب فيها الموديلات والكميات والاسم — من غير أي دفع.</p>
  </aside>
</div>
<div id="cart-empty" style="display:none;padding-bottom:70px">
  <div class="empty"><h2>السلة فاضية</h2><p>اختار موديل من الكتالوج واضغط «أضف للسلة».</p>
  <p style="margin-top:16px"><a class="btn btn-primary" href="/brands/">تصفح الكتالوج</a></p></div>
</div></div>`));

  write('contact/index.html', layout('تواصل معنا — ' + SITE_NAME, 'تليفون وواتساب وعنوان أوشا تريد — باب اللوق، وسط البلد، القاهرة.',
    crumbs([['الرئيسية', '/'], ['تواصل معنا', null]]) + `
<div class="wrap page-head"><h1>تواصل معنا</h1><p>للطلب والاستفسار عن الأسعار والتوافر.</p></div>
<section class="block" style="border-bottom:0"><div class="wrap">
  <div class="info-grid">
    <div class="info"><span>تليفون</span><b dir="ltr"><a href="tel:${PHONE_LOCAL}">${PHONE_LOCAL}</a></b></div>
    <div class="info"><span>واتساب</span><b><a href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">ابعت رسالة</a></b></div>
    <div class="info"><span>العنوان</span><b>${esc(ADDRESS)}</b></div>
  </div>
  <p class="muted" style="margin-top:26px;max-width:70ch">أوشا تريد بتورّد كاميرات المراقبة وأنظمة الأمن للتجار والموزعين والمقاولين. الأسعار بتتبعت بعرض سعر على واتساب حسب الكميات والموديلات.</p>
</div></section>`));

  write('404.html', layout('الصفحة مش موجودة — ' + SITE_NAME, '404', `<div class="wrap" style="padding:90px 20px;text-align:center">
<h1 style="font-size:32px">الصفحة مش موجودة</h1>
<p class="muted" style="margin:14px 0 26px">يمكن اللينك قديم أو الموديل اتغيّر اسمه.</p>
<a class="btn btn-primary" href="/">الرئيسية</a></div>`));

  const urls = ['/', '/brands/', '/cart/', '/contact/'];
  Object.keys(BRANDS).forEach((b) => {
    urls.push(`/b/${b}/`);
    (byBrand[b] || []).forEach((m) => {
      urls.push(`/b/${b}/${m.cat}/`);
      urls.push(`/b/${b}/${m.cat}/${slug(m.model)}/`);
    });
  });
  const uniq = [...new Set(urls)];
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    uniq.map((u) => `  <url><loc>${BASE.replace(/\/$/, '')}${u}</loc></url>`).join('\n') + '\n</urlset>\n', 'utf8');
  fs.writeFileSync(path.join(OUT, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${BASE.replace(/\/$/, '')}/sitemap.xml\n`, 'utf8');

  console.log(`built ${uniq.length} urls, ${rows.length} models -> ${OUT}`);
}

build(readRows(DATA));
