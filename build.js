#!/usr/bin/env node
/* Osha Trade catalogue generator.
 * INPUT OF TRUTH: data/catalogue.csv  (see README.md — edit the CSV, the build reads it)
 * OUTPUT: dist/  — Arabic at the root, English later at /en/.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const JUNK = [];
const OUT = path.join(ROOT, 'dist');
const DATA = process.argv[2] || path.join(ROOT, 'data', 'catalogue.csv');
const BASE = (process.env.SITE_URL || 'https://oshatrade.github.io').replace(/\/$/, '');
const CSSV = require('crypto').createHash('md5').update(fs.readFileSync(path.join(ROOT,'assets','style.css'))).digest('hex').slice(0,8);

const PHONE_LOCAL = '01015777945';
const PHONE_INTL = '201015777945';

/* price is a real column in data/catalogue.csv; 0 renders as the ask-for-quote line */
const money = (v) => Number(v).toLocaleString('en-US');
const priceHTML = (m, big) => (m.price > 0
  ? `<div class="price${big ? ' price-lg' : ''}"><b>${money(m.price)}</b> <span>ج.م</span></div>`
  : `<div class="price${big ? ' price-lg' : ''} price-ask">السعر عند الطلب</div>`);
// Hero banner per language: swapping the English side in = add/replace the "en" entry only.
const HERO_BANNER = {
  ar: {
    wide: 'hero-banner-ar.webp', wide2: 'hero-banner-ar-2x.webp', tall: 'hero-banner-ar-m.webp',
    alt: 'أوشا تريد ويونيفيو — شريكك في توريد حلول الأمن والشبكات: كاميرات، أجهزة التسجيل، شبكات وأنظمة أمن',
    cta: '/b/uniview/', ctaLabel: 'تصفح منتجات يونيفيو', wa: 'أو كلّمنا على واتساب',
  },
  en: { wide: 'hero-banner-en.webp', wide2: 'hero-banner-en-2x.webp', tall: 'hero-banner-en-m.webp',
        alt: 'Osha Trade and Uniview — your supply partner for security and network solutions',
        cta: '/b/uniview/', ctaLabel: 'Browse Uniview products', wa: 'Or chat with us on WhatsApp' },
};
function heroBanner(lang) {
  const h = HERO_BANNER[lang] || HERO_BANNER.ar;
  return `<section class="hero hero-banner-hero">
  <h1 class="sr-only">${esc(h.alt)}</h1>
  <div class="hero-banner">
    <picture>
      <source media="(max-width:700px)" srcset="/assets/img/${h.tall}">
      <img src="/assets/img/${h.wide}" srcset="/assets/img/${h.wide} 1200w, /assets/img/${h.wide2} 2400w" sizes="100vw" alt="${esc(h.alt)}" width="2400" height="1350" decoding="async" fetchpriority="high">
    </picture>
    <a class="hero-banner-cta hero-banner-cta--${lang}" href="${h.cta}" aria-label="${esc(h.ctaLabel)}"><span class="sr-only">${esc(h.ctaLabel)}</span></a>
  </div>
  <div class="wrap hero-foot"><a class="btn btn-ghost btn-sm" href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">${h.wa}</a></div>
</section>`;
}

const ADDRESS = 'باب اللوق — وسط البلد، القاهرة';
const SITE_NAME = 'أوشا تريد';
const NAME_AR = 'أوشا تريد';
const CORE = 'كاميرات مراقبة';

/* Every <title> pairs the brand with «كاميرات مراقبة»: "أوشا تريد" alone collides
   with OSHA safety-training sites. */
const T = (page) => `${page} | ${NAME_AR} — ${CORE}`;

const BRANDS = {
  uniview: {
    en: 'Uniview', ar: 'يوني فيو', alt: ['UNV', 'يونيفيو', 'يوني فيو'],
    tag: 'كاميرات IP وكاميرات أنالوج HD وأجهزة التسجيل NVR وDVR',
    desc: 'خط يوني فيو (UNV) الكامل: كاميرات IP بدقة 5 ميجابكسل، كاميرات توريت وبوليت أنالوج بخرج TVI/AHD/CVI/CVBS، وأجهزة التسجيل NVR وDVR هجينة بقنوات مختلفة. كل موديل بصفحة فيها مواصفاته وأمر الشراء على واتساب.',
  },
  zkteco: {
    en: 'ZKTeco', ar: 'زد كي تيكو', alt: ['ZKTeco'],
    tag: 'أجهزة الحضور والانصراف والأكسس كنترول',
    desc: 'أجهزة بصمة ووجه للحضور والانصراف والتحكم في دخول الأبواب: موديلات USB بسيطة، وموديلات شبكة TCP/IP، وأجهزة بشاشة وكاميرا وقارئ كارت.',
  },
  tplink: {
    en: 'TP-Link', ar: 'تي بي لينك', alt: ['TP-Link', 'تي بي لينك'],
    tag: 'راوترات، موسّعات نطاق واي فاي، سويتشات، وكروت واي فاي USB',
    desc: 'شبكات TP-Link: راوترات ADSL ولاسلكية، موسّعات نطاق واي فاي، سويتشات PoE وعادية، وكروت واي فاي USB.',
  },
  tapo: {
    en: 'Tapo', ar: 'تابو', alt: ['Tapo'],
    tag: 'كاميرات منزلية واي فاي',
    desc: 'كاميرات Tapo المنزلية بالواي فاي: رؤية ليلية، تنبيهات حركة، وتسجيل على كارت ميموري.',
  },
  mercusys: {
    en: 'Mercusys', ar: 'ميركوسيس', alt: ['Mercusys'],
    tag: 'كاميرات، سويتشات، موسّعات نطاق واي فاي، وكروت واي فاي USB',
    desc: 'خط Mercusys: كاميرات مراقبة، سويتشات، موسّعات نطاق واي فاي، وكروت واي فاي USB — براند مستقل بقنواته ومواصفاته وأسعاره.',
  },
};

const CATS = {
  'uniview|ip-cameras': ['كاميرات IP', 'كاميرات شبكة بدقة 5 ميجابكسل، PoE، تسجيل على كارت ميموري أو على الـNVR.'],
  'uniview|hd-cameras': ['كاميرات أنالوج HD (AHD/TVI/CVI)', 'كاميرات توريت وبوليت بخرج BNC تدعم TVI / AHD / CVI / CVBS — تتوصل على أجهزة تسجيل DVR الهجينة (XVR).'],
  'uniview|nvr': ['أجهزة تسجيل NVR', 'أجهزة تسجيل شبكة لتسجيل كاميرات IP — من 4 قنوات لحد 32 قناة.'],
  'uniview|xvr': ['أجهزة تسجيل هجينة (XVR)', 'أجهزة تسجيل هجينة تجمع الكاميرات الأنالوج وكاميرات IP على جهاز واحد.'],
  'zkteco|time-attendance': ['الحضور والانصراف', 'أجهزة بصمة لتسجيل حضور الموظفين وتقارير الرواتب.'],
  'zkteco|access-control': ['أكسس كنترول (بصمة ووجه)', 'أجهزة تحكم في دخول الأبواب بالوجه والبصمة والكارت.'],
  'tapo|tapo-cameras': ['كاميرات', 'كاميرات مراقبة منزلية من Tapo — Wi-Fi، رؤية ليلية، وكشف حركة.'],
  'tplink|routers': ['راوترات', 'راوترات لاسلكية وراوترات ADSL/VDSL.'],
  'tplink|extenders': ['موسّعات نطاق واي فاي (Range Extender)', 'موسّعات نطاق واي فاي لتوسيع التغطية في المنزل أو المكتب.'],
  'tplink|switches': ['سويتشات', 'سويتشات شبكة عادية وسويتشات PoE لتغذية الكاميرات.'],
  'tplink|adapters': ['كروت واي فاي USB', 'كروت واي فاي USB لتوصيل الكمبيوتر بشبكة لاسلكية.'],
  'mercusys|cameras': ['كاميرات', 'كاميرات مراقبة Mercusys.'],
  'mercusys|switches': ['سويتشات', 'سويتشات شبكة Mercusys.'],
  'mercusys|extenders': ['موسّعات نطاق واي فاي (Range Extender)', 'موسّعات نطاق واي فاي Mercusys.'],
  'mercusys|adapters': ['كروت واي فاي USB', 'كروت واي فاي USB نانو من ميركوسيس.'],
};

/* Brand/category copy lives in data/meta.json, generated by data/models.py. */
try {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'meta.json'), 'utf8'));
  (meta.brands || []).forEach((b) => {
    if (!BRANDS[b.id]) BRANDS[b.id] = {};
    Object.assign(BRANDS[b.id], { en: b.name_en, ar: b.name_ar, tag: b.tag_ar, desc: b.desc_ar, h1: b.h1_ar });
  });
  (meta.categories || []).forEach((c) => { CATS[c.brand + '|' + c.id] = [c.name_ar, c.desc_ar]; });
} catch (e) { /* fall back to the inline copy above */ }

const TRUST = {
  warranty: 'ضمان المورّد — مدة الضمان لكل براند بتتأكد معاك في عرض السعر',
  wholesale: 'أسعار جملة للتجار والموزعين والمقاولين — أقل كمية للطلب بتتحدد حسب الموديل',
  delivery: 'التوريد والاستلام: من المخزن في باب اللوق أو شحن للمحافظات — التفاصيل في عرض السعر',
  returns: 'الاستبدال في حالة عيب الصناعة حسب سياسة المورّد — بنراجع كل حالة على واتساب',
  legal: 'بيانات قانونية (سجل تجاري / بطاقة ضريبية): تُضاف بعد تأكيدها من صاحب النشاط',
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
  const recs = parseCSV(fs.readFileSync(file, 'utf8'));
  const out = recs.filter((r) => r.model && String(r.visible).toLowerCase() !== 'false').map((r) => ({
    brand: r.brand, cat: r.category, model: r.model,
    name_ar: r.name_ar || r.model, name_en: r.name_en || '',
    quick_ar: (r.quick_ar || '').split('|').map((s) => s.trim()).filter(Boolean),
    quick_en: (r.quick_en || '').split('|').map((s) => s.trim()).filter(Boolean),
    specs: (r.specs || '').split('||').map((chunk) => {
      const [lab, ...rest] = chunk.split('::');
      const val = rest.join('::').trim();
      const [la, le] = lab.split('|').map((s) => s.trim());
      return [la || le || '', le || la || '', val];
    }).filter((s) => s[0] && s[2]),
    image: r.image || '',
    images: (r.images || '').split('|').map((s) => s.trim()).filter((s) => s && imgOk(s)),
    sort: parseInt(r.sort, 10) || 0,
    price: parseFloat(r.price) || 0,
    pair_with: (r.pair_with || '').split('|').map((s) => s.trim()).filter(Boolean),
  }));
  out.sort((a, b) => (a.brand < b.brand ? -1 : a.brand > b.brand ? 1 : 0) || a.sort - b.sort || (a.model < b.model ? -1 : 1));
  return out;
}

/* webp dimensions straight from the file header, so every <img> carries
   width/height and the grid cannot reflow. */
function webpSize(file) {
  try {
    const b = fs.readFileSync(file);
    if (b.toString('ascii', 0, 4) !== 'RIFF') return null;
    const fmt = b.toString('ascii', 12, 16);
    if (fmt === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (fmt === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return [1 + (bits & 0x3FFF), 1 + ((bits >> 14) & 0x3FFF)];
    }
    if (fmt === 'VP8 ') return [b.readUInt16LE(26) & 0x3FFF, b.readUInt16LE(28) & 0x3FFF];
  } catch (e) { /* fall through */ }
  return null;
}

function webpHasAlpha(file) {
  try {
    const b = fs.readFileSync(file);
    if (b.toString('ascii', 0, 4) !== 'RIFF') return false;
    const fmt = b.toString('ascii', 12, 16);
    if (fmt === 'VP8X') return !!(b[20] & 0x10);
    if (fmt === 'VP8L') return true;
    return false;
  } catch (e) { return false; }
}
/* only opaque files (white ground baked in) get multiply; transparent renders are left alone */
const blendCls = (f) => (f && !webpHasAlpha(imgPath(f)) ? ' blend' : '');

const imgPath = (f) => path.join(ROOT, 'assets', 'img', f);
const imgOk = (f) => !!f && fs.existsSync(imgPath(f));

const HEAD = (title, desc, opts) => {
  opts = opts || {};
  const ld = (opts.jsonld || []).map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${opts.noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow">'}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_EG">
<meta property="og:site_name" content="${esc(SITE_NAME)}">
<link rel="icon" href="/assets/img/favicon.png">
<link rel="stylesheet" href="/assets/style.css?v=${CSSV}">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-8SKZP9GCFP"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-8SKZP9GCFP');</script>
${(opts.hreflang || []).map((l) => `<link rel="alternate" hreflang="${l[0]}" href="${l[1]}">`).join('\n')}
${ld}
</head>
<body>
<header class="site-head"><div class="wrap head-shell">
  <div class="head-top">
    <span class="ht-l">توريد جملة للتجار والموزعين والمقاولين — ${esc(ADDRESS)}</span>
    <span class="ht-r">
      <a href="tel:${PHONE_LOCAL}" dir="ltr">${PHONE_LOCAL}</a>
      <a class="ht-wa" href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">واتساب</a>
      <a class="ht-lang" href="/en/" hreflang="en" lang="en">English</a>
    </span>
  </div>
  <div class="head-in">
    <a class="brandmark" href="/"><img src="/assets/img/logo-ar-white.png" alt="أوشا تريد" width="120" height="40"></a>
    <nav class="nav">
      <a href="/">الرئيسية</a>
      <a href="/brands/">البراندات</a>
      <a href="/models/">كل الموديلات</a>
      <a href="/contact/">تواصل</a>
    </nav>
    <form class="searchbox" action="/models/" method="get" role="search">
      <input type="search" name="q" placeholder="اكتب كود الموديل — مثال IPC2315" aria-label="ابحث بكود الموديل">
      <button type="submit" aria-label="بحث">بحث</button>
    </form>
    <a class="cart-link" href="/cart/">السلة <span class="cart-count" data-n="0">0</span></a>
    <button class="burger" type="button" aria-label="القائمة" aria-expanded="false" data-burger>
      <span></span><span></span><span></span>
    </button>
  </div>
  <nav class="mobile-menu" data-menu>
    <a href="/">الرئيسية</a>
    <a href="/brands/">البراندات</a>
    <a href="/models/">كل الموديلات</a>
    <a href="/cart/">السلة</a>
    <a href="/contact/">تواصل</a>
    <form class="mm-search" action="/models/" method="get" role="search">
      <input type="search" name="q" placeholder="اكتب كود الموديل" aria-label="ابحث بكود الموديل">
      <button type="submit">بحث</button>
    </form>
    <a class="mm-wa" href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">كلّمنا على واتساب</a>
  </nav>
</div></header>
<main>
`;
};

const footBrands = (brandsWithModels) => brandsWithModels.map((b) =>
  `<a href="/b/${b}/">${esc(BRANDS[b] ? BRANDS[b].ar : b)}</a>`).join('\n      ');

const FOOT = (brandsWithModels) => `</main>
<footer><div class="wrap">
  <div class="trust">
    <div><b>الضمان</b><span>${esc(TRUST.warranty)}</span></div>
    <div><b>جملة</b><span>${esc(TRUST.wholesale)}</span></div>
    <div><b>التوريد</b><span>${esc(TRUST.delivery)}</span></div>
    <div><b>الاستبدال</b><span>${esc(TRUST.returns)}</span></div>
  </div>
  <div class="foot-grid">
    <div>
      <img class="foot-logo" src="/assets/img/logo-ar-white.png" alt="أوشا تريد" width="140" height="44">
      <p class="small muted">توريد كاميرات المراقبة وأنظمة الأمن — جملة للتجار والموزعين والمقاولين.</p>
    </div>
    <div>
      <h4>الكتالوج</h4>
      <a href="/brands/">كل البراندات</a>
      ${footBrands(brandsWithModels)}
      <a href="/models/">كل الموديلات</a>
    </div>
    <div>
      <h4>تواصل</h4>
      <a href="tel:${PHONE_LOCAL}" dir="ltr">${PHONE_LOCAL}</a>
      <a href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">واتساب</a>
      <a href="/contact/">العنوان والتفاصيل</a>
    </div>
  </div>
  <div class="copy">
    <span>© أوشا تريد — كاميرات مراقبة وأنظمة أمنية. الأسعار عند الطلب.</span>
    <span>${esc(ADDRESS)}</span>
    <span class="legal">${esc(TRUST.legal)}</span>
  </div>
</div></footer>
<script src="/assets/app.js?v=${CSSV}"></script>
<script>(function(){var b=document.querySelector('[data-burger]');if(!b)return;b.addEventListener('click',function(){var open=document.body.classList.toggle('menu-open');b.setAttribute('aria-expanded',open?'true':'false');});})();</script>
</body></html>
`;

const CAM_SVG = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="14" width="40" height="24" rx="4"/><path d="M16 14l3-4h10l3 4"/><circle cx="24" cy="26" r="7"/><circle cx="24" cy="26" r="2.5"/></svg>';

let ALT_EN = false;
function mediaBlock(m, cls) {
  const altName = ALT_EN && m.name_en ? m.name_en : m.name_ar;
  cls = cls || 'model-media';
  /* model page: manufacturer gallery, primary render plus the maker's own extra shots */
  if (cls === 'detail-media' && imgOk(m.image)) {
    const list = (m.images && m.images.length ? m.images : [m.image]).filter(imgOk);
    const main = list[0];
    const dim = webpSize(imgPath(main));
    const wh = dim ? ` width="${dim[0]}" height="${dim[1]}"` : '';
    const thumbs = list.length > 1 ? `<div class="gal-thumbs">${list.map((f, i) => {
      const d2 = webpSize(imgPath(f));
      const w2 = d2 ? ` width="${d2[0]}" height="${d2[1]}"` : '';
      return `<button type="button" class="gal-thumb${i === 0 ? ' on' : ''}" data-full="/assets/img/${esc(f)}" data-blend="${blendCls(f).trim()}" aria-label="${esc(m.model)} — صورة ${i + 1}" aria-pressed="${i === 0 ? 'true' : 'false'}"><img class="${blendCls(f).trim()}" src="/assets/img/${esc(f)}" alt="" loading="lazy" decoding="async"${w2}></button>`;
    }).join('')}</div>` : '';
    return `<div class="${cls}" data-gallery><img class="gal-main ${blendCls(main).trim()}" src="/assets/img/${esc(main)}" alt="${esc(m.model)} — ${esc(altName)}" decoding="async"${wh}></div>${thumbs}`;
  }
  if (imgOk(m.image)) {
    const dim = webpSize(imgPath(m.image));
    const wh = dim ? ` width="${dim[0]}" height="${dim[1]}"` : '';
    return `<div class="${cls}"><img class="${blendCls(m.image).trim()}" src="/assets/img/${esc(m.image)}" alt="${esc(m.model)} — ${esc(altName)}" loading="lazy" decoding="async"${wh}></div>`;
  }
  return `<div class="${cls}"><div class="media-ph">${CAM_SVG}<span>صورة قريبًا</span></div></div>`;
}

function catImage(brandId, catId, all) {
  const hit = all.find((m) => m.brand === brandId && m.cat === catId && imgOk(m.image));
  return hit ? hit.image : '';
}

/* hero media slot: the Uniview range board when it is in the repo, else the product stage.
   The board is a wide data graphic, so it runs full width under the copy - never behind text. */

function catCard(b, c, count, all) {
  const img = catImage(b, c, all);
  const dim = img ? webpSize(imgPath(img)) : null;
  return `<a class="card cat-card" href="/b/${b}/${c}/">
  <div class="cat-img">${img
    ? `<img class="${blendCls(img).trim()}" src="/assets/img/${esc(img)}" alt="${esc((CATS[b + '|' + c] || [c, ''])[0])}" loading="eager" fetchpriority="high" decoding="sync"${dim ? ` width="${dim[0]}" height="${dim[1]}"` : ''}>`
    : `<span class="row-ph">${CAM_SVG}</span>`}</div>
  <div class="cat-body"><div class="kicker">${esc(BRANDS[b] ? BRANDS[b].en : b)}</div>
  <h3>${esc((CATS[b + '|' + c] || [c, ''])[0])}</h3></div>
</a>`;
}

const modelUrl = (m) => `/b/${m.brand}/${m.cat}/${slug(m.model)}/`;

function addData(m) {
  return JSON.stringify({
    model: m.model, name: m.name_ar, brand: (BRANDS[m.brand] && BRANDS[m.brand].ar) || m.brand_ar || m.brand,
    img: imgOk(m.image) ? '/assets/img/' + m.image : '', url: modelUrl(m), price: m.price || 0,
    blend: blendCls(m.image).trim() === 'blend',
  }).replace(/'/g, '&#39;');
}

function modelCard(m) {
  const chips = m.quick_ar.slice(0, 4).map((c) => `<span class="chip">${esc(c)}</span>`).join('');
  const url = modelUrl(m);
  return `<article class="card model-card">
  ${mediaBlock(m)}
  <div class="model-body">
    <div class="model-code">${esc(m.model)}</div>
    <h3 class="model-name"><a href="${url}">${esc(m.name_ar)}</a></h3>
    <div class="model-specs">${esc(m.quick_ar.slice(0, 2).join(' · '))}</div>
    ${priceHTML(m)}
    <div class="model-actions">
      <button class="btn btn-primary btn-sm" type="button" data-add='${addData(m)}'>أضف للسلة</button>
    </div>
  </div>
</article>`;
}

function crumbs(items) {
  return '<div class="wrap"><nav class="crumbs">' + items.map(([label, href], i) =>
    (i ? `<span class="sep c${i}">/</span>` : '') + (href ? `<a class="c${i}" href="${href}">${esc(label)}</a>` : `<span class="c${i}">${esc(label)}</span>`)
  ).join('') + '</nav></div>';
}

function crumbLD(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(([label, href], i) => ({
      '@type': 'ListItem', position: i + 1, name: label,
      ...(href ? { item: BASE + href } : {}),
    })),
  };
}

function itemListLD(items, name) {
  return {
    '@context': 'https://schema.org', '@type': 'ItemList', name,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem', position: i + 1, name: it.name, url: BASE + it.url,
    })),
  };
}

const ORG_LD = {
  '@context': 'https://schema.org',
  '@type': ['Organization', 'LocalBusiness', 'ElectronicsStore'],
  name: 'أوشا تريد',
  alternateName: 'Osha Trade',
  description: 'أوشا تريد — موزع معتمد يونيفيو (UNV) — توريد كاميرات مراقبة وأنظمة أمنية بالجملة للتجار والموزعين والمقاولين.',
  url: BASE,
  telephone: '+20' + PHONE_INTL.slice(2),
  image: BASE + '/assets/img/logo-ar-ink.png',
  logo: BASE + '/assets/img/logo-ar-ink.png',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'باب اللوق',
    addressLocality: 'القاهرة',
    addressRegion: 'القاهرة',
    addressCountry: 'EG',
  },
  areaServed: { '@type': 'Country', name: 'مصر' },
  currenciesAccepted: 'EGP',
  brands: Object.keys(BRANDS).map((b) => ({ '@type': 'Brand', name: BRANDS[b].en })),
  sameAs: ['https://wa.me/' + PHONE_INTL],
};

function productLD(m, catName, brandName) {
  const o = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: `${m.model} — ${m.name_ar}`,
    sku: m.model, mpn: m.model,
    description: `${m.name_ar}. ${m.name_en || ''} — ${catName} من ${brandName}. السعر عند الطلب.`.trim(),
    brand: { '@type': 'Brand', name: brandName },
    category: catName,
    additionalProperty: m.specs.slice(0, 20).map(([la, le, v]) => ({
      '@type': 'PropertyValue', name: le || la, value: v,
    })),
  };
  if (imgOk(m.image)) o.image = BASE + '/assets/img/' + m.image;
  return o; // no offers block: there is no published price, and a fake one is worse than none
}

function write(p, content) {
  if (/<head/i.test(content) && !/rel="canonical"/.test(content)) {
    const rel = '/' + String(p).replace(/index\.html$/, '');
    content = content.replace(/<head([^>]*)>/i, (m, a) => `<head${a}>\n<link rel="canonical" href="https://oshatrade.github.io${rel}">`);
  }
  const full = p.endsWith('/') ? path.join(OUT, p.replace(/^\/|\/$/g, ''), 'index.html') : path.join(OUT, p.replace(/^\//, ''));
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

/* Compatible recorders for a camera: the recorder's own limits decide, so a
   5MP analog camera never points at a box that records 1080P Lite. */
function recordersFor(m, all) {
  if (m.pair_with.length) return all.filter((x) => m.pair_with.includes(x.model));
  if (m.cat === 'hd-cameras') {
    const five = /5MP/i.test(m.name_en || '');
    return all.filter((x) => x.cat === 'xvr' && (!five || /5MP/i.test(x.specs.map((s) => s[2]).join(' '))));
  }
  if (m.cat === 'ip-cameras') return all.filter((x) => x.cat === 'nvr');
  return [];
}

function build(rows) {
  if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  fs.cpSync(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), { recursive: true });

  const byBrand = {};
  rows.forEach((m) => { (byBrand[m.brand] = byBrand[m.brand] || []).push(m); });
  const brandsWithModels = Object.keys(BRANDS).filter((b) => (byBrand[b] || []).length);
  const n = rows.length;
  const withImg = rows.filter((m) => imgOk(m.image)).length;
  const layout = (title, desc, body, opts) => HEAD(title, desc, opts) + body + FOOT(brandsWithModels);
  const waAsk = `https://wa.me/${PHONE_INTL}`;
  const catName = (b, c) => (CATS[b + '|' + c] || [c, ''])[0];

  /* official brand logos, taken from each manufacturer's own site */
  const BRAND_LOGO = { uniview: 'logo-uniview.webp', zkteco: 'logo-zkteco.webp', tplink: 'logo-tplink.webp', mercusys: 'logo-mercusys.svg' };
  const brandHeroBlock = (b, compact) => {
    const ms = byBrand[b]; const meta = BRANDS[b];
    const cats = [...new Set(ms.map((m) => m.cat))];
    const catLine = cats.slice(0, 4).map((c) => catName(b, c)).join(' · ');
    const logo = BRAND_LOGO[b];
    return `<a class="brand-hero${compact ? ' compact' : ''}" href="/b/${b}/">
  <div class="bh-logo">${imgOk(logo) ? `<img src="/assets/img/${esc(logo)}" alt="${esc(meta.en)} logo" class="logo-${b}" loading="lazy" decoding="async">` : `<span>${esc(meta.en)}</span>`}</div>
  <h2>${esc(meta.ar)}</h2>
  <div class="bh-cats">${esc(catLine)}</div>
  <span class="bh-go">تصفح منتجات ${esc(meta.ar)} ←</span>
</a>`;
  };

  /* ---------------- home ---------------- */
  const brandStripItem = (b) => {
    const meta = BRANDS[b]; const logo = BRAND_LOGO[b];
    return `<a class="brand-strip-item" href="/b/${b}/">
  <span class="bs-logo">${imgOk(logo) ? `<img src="/assets/img/${esc(logo)}" alt="${esc(meta.en)} logo" class="logo-${b}" loading="lazy" decoding="async">` : ''}</span>
  <span class="bs-name">${esc(meta.ar)}</span>
</a>`;
  };
  const brandCards = brandsWithModels.map(brandStripItem).join('');

  const featured = rows.filter((m) => imgOk(m.image)).slice(0, 8);
  const catBlocks = brandsWithModels.flatMap((b) => {
    const cats = [...new Set(byBrand[b].map((m) => m.cat))];
    return cats.map((c) => ({ b, c, n: byBrand[b].filter((m) => m.cat === c).length }));
  }).map(({ b, c, n: cn }) => catCard(b, c, cn, rows)).join('');

  write('index.html', layout(T('توريد كاميرات مراقبة وأنظمة أمنية بالجملة — القاهرة'),
    'أوشا تريد: توريد كاميرات مراقبة وأنظمة أمنية بالجملة — كتالوج براندات وفئات وموديلات بمواصفات من كتالوج المُصنّع، والطلب بعرض سعر على واتساب.', `
${heroBanner('ar')}

<section class="block"><div class="wrap">
  <div class="sec-head">
    <div><h2>البراندات</h2><p>كل براند مقسّم لفئات، وكل فئة فيها الموديلات المتاحة.</p></div>
    <a class="btn btn-ghost btn-sm" href="/brands/">كل البراندات</a>
  </div>
  <div class="brand-strip">${brandCards}</div>
</div></section>

<section class="block"><div class="wrap">
  <div class="sec-head"><div><h2>الفئات</h2><p>كاميرات، أجهزة التسجيل، حضور وانصراف، أكسس كنترول، وشبكات.</p></div></div>
  <div class="grid grid-cats">${catBlocks}</div>
</div></section>

<section class="block"><div class="wrap">
  <div class="sec-head"><div><h2>موديلات مختارة</h2><p>أكثر الموديلات طلبًا عند التجار.</p></div>
  <a class="btn btn-ghost btn-sm" href="/models/">كل الموديلات</a></div>
  <div class="grid grid-models">${featured.map(modelCard).join('')}</div>
</div></section>

<section class="block"><div class="wrap">
  <div class="sec-head"><div><h2>إزاي تطلب</h2><p>من غير تسجيل ومن غير دفع أونلاين — القايمة بتوصلنا على واتساب جاهزة.</p></div></div>
  <div class="grid grid-cats steps">
    <div class="step"><h3>اختار الموديلات</h3><p>اتنقل براند ← فئة ← موديل، وضيف اللي محتاجه للسلة.</p></div>
    <div class="step"><h3>حدد الكميات</h3><p>افتح السلة وظبط كمية كل موديل، واكتب اسمك وملاحظاتك.</p></div>
    <div class="step"><h3>ابعت على واتساب</h3><p>زرار واحد يفتح واتساب بقايمة الموديلات والكميات — وبنرد بعرض السعر والتوافر.</p></div>
  </div>
</div></section>

<section class="block"><div class="wrap">
  <div class="sec-head"><div><h2>لماذا أوشا تريد</h2><p>بائع جملة للأنظمة، مش متجر أونلاين.</p></div></div>
  <div class="grid grid-cats why-grid">
    <div class="why"><h3>موزع معتمد يونيفيو</h3><p>خط UNV كامل: كاميرات IP وأنالوج HD وأجهزة التسجيل NVR وXVR من كتالوج المُصنّع.</p></div>
    <div class="why"><h3>مواصفات من المصدر</h3><p>كل رقم في صفحة الموديل من كتالوج الشركة المصنّعة أو الـdatasheet الرسمي، من غير تقديرات.</p></div>
    <div class="why"><h3>أسعار الجملة بعرض سعر</h3><p>السعر بيتحدد على الكمية والتوافر، وبيوصلك عرض مكتوب على واتساب.</p></div>
    <div class="why"><h3>للتجار والموزعين والمقاولين</h3><p>تسعير وكميات للمشاريع، مع دعم فني في اختيار الموديل المناسب للاستخدام.</p></div>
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
`, { jsonld: [ORG_LD, crumbLD([['الرئيسية', '/']])] }));

  /* ---------------- /brands/ ---------------- */
  const allBrandCards = brandsWithModels.map((b) => brandHeroBlock(b, false)).join('');
  write('brands/index.html', layout(T('البراندات'),
    'براندات أوشا تريد في كاميرات المراقبة وأنظمة الأمن: ' + brandsWithModels.map((b) => BRANDS[b].en).join(' و ') + '.', crumbs([['الرئيسية', '/'], ['البراندات', null]]) + `
<div class="wrap page-head"><h1>البراندات</h1>
<p>اختار البراند، وبعدين الفئة، وبعدين الموديل.</p></div>
<section class="block" style="border-bottom:0"><div class="wrap"><div class="brand-list">${allBrandCards}</div></div></section>`,
  { jsonld: [crumbLD([['الرئيسية', '/'], ['البراندات', '/brands/']]),
    itemListLD(brandsWithModels.map((b) => ({ name: BRANDS[b].ar, url: `/b/${b}/` })), 'البراندات')] }));

  /* ---------------- brand + category + model pages ---------------- */
  brandsWithModels.forEach((b) => {
    const meta = BRANDS[b];
    const ms = byBrand[b];
    const cats = {};
    ms.forEach((m) => { (cats[m.cat] = cats[m.cat] || []).push(m); });
    const catKeys = Object.keys(cats);

    const catCards = catKeys.map((c) => catCard(b, c, cats[c].length, ms)).join('');

    const altLine = meta.alt && meta.alt.length > 1
      ? `<p class="muted small">يُكتب أيضًا: ${meta.alt.join(' — ')}</p>` : '';

    write(`b/${b}/index.html`, layout(T(`${meta.ar} ${CORE} — ${meta.en}`),
      `${meta.en} (${meta.ar}): ${meta.tag}. مواصفات من كتالوج المُصنّع، والسعر بعرض على واتساب.`,
      crumbs([['الرئيسية', '/'], ['البراندات', '/brands/'], [meta.ar, null]]) + `
<div class="wrap listing-head">
  <div class="eyebrow">${esc(meta.en)} — ${esc(meta.tag)}</div>
  <h1>${esc(meta.ar)} — ${esc(meta.h1 || CORE)}</h1>
  <div class="listing-meta">مواصفات من كتالوج المُصنّع · الأسعار عند الطلب</div>
  <p class="listing-intro">${esc(meta.desc)}</p>${altLine}
</div>
<div class="wrap listing">
  <aside class="rail">
    <div class="rail-block">
      <h2>الفئات</h2>
      ${catKeys.map((c) => `<a href="/b/${b}/${c}/"><span>${esc(catName(b, c))}</span></a>`).join('')}
    </div>
    <div class="rail-block rail-cta">
      <b>محتاج عرض سعر؟</b>
      <p class="small muted">ابعت قايمة الموديلات والكميات على واتساب وبنرد بالسعر والتوافر.</p>
      <a class="btn btn-primary btn-sm btn-block" href="${waAsk}" target="_blank" rel="noopener">كلّمنا على واتساب</a>
    </div>
  </aside>
  <div class="listing-main">
    <div class="grid grid-cats">${catCards}</div>
    <div class="grid grid-models">${ms.map(modelCard).join('')}</div>
  </div>
</div>`,
      { jsonld: [crumbLD([['الرئيسية', '/'], ['البراندات', '/brands/'], [meta.ar, `/b/${b}/`]]),
        itemListLD(ms.map((m) => ({ name: m.model, url: modelUrl(m) })), `${meta.ar} — ${CORE}`)] }));

    catKeys.forEach((c) => {
      const cms = cats[c];
      const cn = catName(b, c);
      const cdesc = (CATS[b + '|' + c] || ['', ''])[1];
      write(`b/${b}/${c}/index.html`, layout(T(`${cn} ${meta.ar} — ${CORE}`), `${cn} من ${meta.ar}: ${cdesc} مواصفات من كتالوج المُصنّع، والسعر بعرض على واتساب.`,
        crumbs([['الرئيسية', '/'], ['البراندات', '/brands/'], [meta.ar, `/b/${b}/`], [cn, null]]) + `
<div class="wrap listing-head">
  <div class="eyebrow">${esc(meta.en)} — ${esc(cn)}</div>
  <h1>${esc(cn)} — ${esc(meta.ar)}</h1>
  <div class="listing-meta">الأسعار عند الطلب · مواصفات من كتالوج المُصنّع</div>
  <p class="listing-intro">${esc(cdesc)}</p>
</div>
<div class="wrap listing">
  <aside class="rail">
    <div class="rail-block">
      <h2>فئات ${esc(meta.ar)}</h2>
      ${catKeys.map((k) => `<a href="/b/${b}/${k}/"${k === c ? ' class="on"' : ''}><span>${esc(catName(b, k))}</span></a>`).join('')}
    </div>
    <div class="rail-block rail-cta">
      <b>عايز تسأل عن موديل؟</b>
      <p class="small muted">ابعت الكود أو الاسم على واتساب ونقولك السعر والتوافر.</p>
      <a class="btn btn-primary btn-sm btn-block" href="${waAsk}" target="_blank" rel="noopener">كلّمنا على واتساب</a>
    </div>
  </aside>
  <div class="listing-main">
    <div class="grid grid-models">${cms.map(modelCard).join('')}</div>
  </div>
</div>`,
        { jsonld: [crumbLD([['الرئيسية', '/'], ['البراندات', '/brands/'], [meta.ar, `/b/${b}/`], [cn, `/b/${b}/${c}/`]]),
          itemListLD(cms.map((m) => ({ name: m.model, url: modelUrl(m) })), `${cn} — ${meta.ar}`)] }));

      cms.forEach((m) => {
        const specs = m.specs.map(([la, le, v]) => `<div class="spec-tile"><span>${esc(la)}</span><b>${esc(v)}</b></div>`).join('');
        const chips = m.quick_ar.map((q) => `<span class="chip">${esc(q)}</span>`).join('');
        const waMsg = encodeURIComponent(`عايز أعرف سعر وتوافر: ${meta.ar} ${m.model}`);
        const pairs = recordersFor(m, rows);
        const pairsInner = pairs.length ? `
  <p class="small muted">${/5MP/i.test(m.name_en || '') && m.cat === 'hd-cameras'
    ? 'الكاميرا دي 5 ميجا على القناة الأنالوج — محتاجة جهاز تسجيل بيسجل 5MP على القناة الأنالوج. أجهزة التسجيل اللي بتسجل 1080P Lite مش هتاخد الدقة كاملة.'
    : 'أجهزة التسجيل دي بتسجل الكاميرا دي بنفس الدقة والبروتوكول.'}</p>
  <div class="pair-list">${pairs.map((p) => `<a class="pair" href="${modelUrl(p)}">
    <b dir="ltr">${esc(p.model)}</b><span>${esc(p.name_ar)}</span>
    <em>${esc((p.specs.find((x) => x[1] === 'Recording resolution') || [])[2] || '')}</em></a>`).join('')}</div>`
  : '<p class="muted">مفيش أجهزة تسجيل مرتبطة بالموديل ده في الكتالوج.</p>';
        const rel = cms.filter((x) => x.model !== m.model).slice(0, 3);
        const relInner = rel.length
          ? `<div class="grid grid-models">${rel.map(modelCard).join('')}</div>`
          : '<p class="muted">مفيش موديلات تانية في الفئة دي.</p>';
        write(`b/${b}/${c}/${slug(m.model)}/index.html`,
          layout(T(`${m.model} — ${m.name_ar}`),
            `${m.model} من ${meta.ar}: ${m.name_ar}. المواصفات من كتالوج المُصنّع، والسعر عند الطلب على واتساب.`,
            crumbs([['الرئيسية', '/'], ['البراندات', '/brands/'], [meta.ar, `/b/${b}/`], [cn, `/b/${b}/${c}/`], [m.model, null]]) + `
<div class="wrap"><div class="detail">
  <div>${mediaBlock(m, 'detail-media')}</div>
  <div>
    <div class="kicker" style="color:var(--orange);font-size:13px;font-weight:600;margin-bottom:8px">${esc(meta.ar)} — ${esc(cn)}</div>
    <h1 dir="ltr">${esc(m.model)}</h1>
    <div class="sub">${esc(m.name_ar)}</div>
    ${m.name_en ? `<div class="sub-en" dir="ltr">${esc(m.name_en)}</div>` : ''}
    <div class="chips" style="margin-top:14px">${chips}</div>
    ${priceHTML(m, true)}
    <div class="price-note">${m.price > 0 ? 'السعر شامل الضريبة · العرض النهائي على واتساب' : 'بنبعت عرض سعر على واتساب'}</div>
    <div class="buybox">
      <div class="buybox-row">
        <div class="qty"><button type="button" onclick="var i=document.getElementById('qty');i.value=Math.max(1,(parseInt(i.value)||1)-1)">−</button>
        <input id="qty" type="text" inputmode="numeric" value="1">
        <button type="button" onclick="var i=document.getElementById('qty');i.value=(parseInt(i.value)||1)+1">+</button></div>
        <button class="btn btn-primary" type="button" data-add='${addData(m)}'>أضف للسلة</button>
      </div>
      <a class="btn btn-ghost btn-block" href="https://wa.me/${PHONE_INTL}?text=${waMsg}" target="_blank" rel="noopener">اسأل عن السعر على واتساب</a>
    </div>
    <div class="trust-line">${esc(TRUST.warranty)} · ${esc(TRUST.wholesale)}</div>
    <div class="quick-specs">${m.specs.slice(0, 4).map(([la, le, v]) => `<div class="quick-spec"><span>${esc(la)}</span><b>${esc(v)}</b></div>`).join('')}</div>
  </div>
</div>
<div style="height:36px"></div></div>
<div class="wrap"><div class="tabs" role="tablist">
  <button class="tab on" type="button" data-tab="specs">المواصفات الكاملة</button>
  <button class="tab" type="button" data-tab="pairs">أجهزة تسجيل متوافقة${pairs.length ? ` (${pairs.length})` : ''}</button>
  <button class="tab" type="button" data-tab="rel">موديلات مشابهة</button>
</div>
<div class="tab-panel on" data-panel="specs">
  <div class="spec-tiles">${specs}</div>
  <div class="note">المواصفات منشورة من كتالوج المُصنّع. التوافر والسعر بيتأكدوا معاك على واتساب قبل الطلب.</div>
</div>
<div class="tab-panel" data-panel="pairs">${pairsInner}</div>
<div class="tab-panel" data-panel="rel">${relInner}</div>
</div>
<script>(function(){var t=document.querySelectorAll('.tab'),p=document.querySelectorAll('.tab-panel');for(var i=0;i<t.length;i++){t[i].addEventListener('click',function(){var k=this.getAttribute('data-tab');for(var j=0;j<t.length;j++){t[j].className='tab'+(t[j].getAttribute('data-tab')===k?' on':'');}for(var m2=0;m2<p.length;m2++){p[m2].className='tab-panel'+(p[m2].getAttribute('data-panel')===k?' on':'');}});}})();</script>`,
            { jsonld: [crumbLD([['الرئيسية', '/'], ['البراندات', '/brands/'], [meta.ar, `/b/${b}/`], [cn, `/b/${b}/${c}/`], [m.model, modelUrl(m)]]),
              productLD(m, cn, meta.ar)] }));
      });
    });
  });

  /* ---------------- /models/ : the code-first index ---------------- */
  const index = rows.map((m) => ({
    c: m.model, n: m.name_ar, e: m.name_en, u: modelUrl(m),
    b: BRANDS[m.brand] ? BRANDS[m.brand].ar : m.brand, k: catName(m.brand, m.cat),
    img: imgOk(m.image) ? m.image : '',
    dim: imgOk(m.image) ? webpSize(imgPath(m.image)) : null,
  }));
  write('models/index.html', layout(T('كل الموديلات — بحث بكود الموديل'),
    'كل موديلات أوشا تريد في صفحة واحدة — ابحث بكود الموديل أو الاسم وروح لصفحة المواصفات على طول.', `
<div class="wrap page-head"><h1>كل الموديلات</h1>
<p>اكتب كود الموديل (مثال IPC2315 أو K50) أو اسم الفئة، والنتيجة تظهر تحت.</p></div>
<section class="block" style="border-bottom:0"><div class="wrap">
  <div class="filterbar">
    <input id="model-filter" type="search" placeholder="كود الموديل أو الاسم…" aria-label="فلترة الموديلات">
  </div>
  <ul class="allmodels" id="allmodels">
${index.map((it) => `    <li data-s="${esc((it.c + ' ' + it.n + ' ' + it.e + ' ' + it.b + ' ' + it.k).toLowerCase())}"><a href="${it.u}">
      <span class="row-thumb">${it.img
        ? `<img src="/assets/img/${esc(it.img)}" alt="${esc(it.c)} — ${esc(it.n)}" loading="lazy" decoding="async"${it.dim ? ` width="${it.dim[0]}" height="${it.dim[1]}"` : ''}>`
        : `<span class="row-ph">${CAM_SVG}</span>`}</span>
      <span class="row-text"><b dir="ltr">${esc(it.c)}</b><span>${esc(it.n)}</span><em>${esc(it.b)} — ${esc(it.k)}</em></span></a></li>`).join('\n')}
  </ul>
</div></section>
<script>
(function(){
  var q=document.getElementById('model-filter'), list=document.getElementById('allmodels'),
      items=[].slice.call(list.children);
  var pre=new URLSearchParams(location.search).get('q'); if(pre){q.value=pre;}
  function run(){
    var t=(q.value||'').trim().toLowerCase(), shown=0;
    items.forEach(function(li){var hit=!t||li.getAttribute('data-s').indexOf(t)>-1;li.style.display=hit?'':'none';if(hit)shown++;});
  }
  q.addEventListener('input',run); run();
})();
</script>`,
  { jsonld: [crumbLD([['الرئيسية', '/'], ['كل الموديلات', '/models/']]),
    itemListLD(rows.map((m) => ({ name: m.model, url: modelUrl(m) })), 'كل الموديلات')] }));

  /* ---------------- /cart/ : never indexed ---------------- */
  write('cart/index.html', layout('سلة الطلب', 'سلة طلب أوشا تريد: ضيف الموديلات وابعت القايمة على واتساب.',
    crumbs([['الرئيسية', '/'], ['السلة', null]]) + `
<div class="wrap page-head"><h1>سلة الطلب</h1>
<p>ضيف الموديلات والكميات، وابعت القايمة على واتساب — مفيش دفع أونلاين، بنرد بعرض السعر والتوافر.</p></div>
<div class="wrap"><div class="cart-wrap" id="cart-body">
  <div>
    <div class="cart-list" id="cart-list"></div>
    <p class="small muted" style="margin-top:14px">السلة محفوظة على جهازك — لو قفلت الصفحة وفتحتها تاني هتلاقي الموديلات زي ما هي.</p>
  </div>
  <aside class="summary">
    <h2>طلب عرض سعر</h2>
    <div class="line"><span>عدد الأصناف</span><b id="sum-models">0</b></div>
    <div class="line"><span>إجمالي القطع</span><b id="sum-qty">0</b></div>
    <div class="line" id="sum-total-line"><span>الإجمالي</span><b id="sum-total">عند الطلب</b></div>
    <div class="field" style="margin-top:14px"><label for="cust-name">الاسم</label><input id="cust-name" type="text" placeholder="اسمك أو اسم المحل" autocomplete="name"></div>
    <div class="field"><label for="cust-phone">رقم الموبايل</label><input id="cust-phone" type="tel" inputmode="tel" placeholder="01xxxxxxxxx" autocomplete="tel"><span class="field-err" id="err-phone"></span></div>
    <div class="field"><label for="cust-addr">العنوان</label><textarea id="cust-addr" rows="2" placeholder="المحافظة — المدينة — الشارع" autocomplete="street-address"></textarea><span class="field-err" id="err-addr"></span></div>
    <div class="field"><label>طريقة الدفع</label>
      <div class="pay-opts">
        <label class="pay-opt"><input type="radio" name="pay" value="الدفع عند الاستلام"><span>الدفع عند الاستلام</span></label>
        <label class="pay-opt"><input type="radio" name="pay" value="فودافون كاش"><span>فودافون كاش</span></label>
        <label class="pay-opt"><input type="radio" name="pay" value="إنستا باي"><span>إنستا باي</span></label>
      </div><span class="field-err" id="err-pay"></span></div>
    <div class="field"><label for="cust-note">ملاحظات (اختياري)</label><textarea id="cust-note" rows="2" placeholder="مثلاً: عايز 8 كاميرات وجهاز تسجيل 8 قنوات"></textarea></div>
    <div class="quote-preview"><div class="qp-head">الرسالة اللي هتتبعت</div><pre id="quote-text"></pre></div>
    <button class="btn btn-primary btn-block" id="send-wa" type="button">أرسل عرض السعر على واتساب</button>
    <button class="btn btn-ghost btn-block" id="copy-quote" type="button">انسخ الرسالة</button>
    <p class="small muted" style="margin-top:12px">مفيش دفع أونلاين — بنرد بعرض السعر والتوافر على نفس الرقم.</p>
  </aside>
</div>
<div id="cart-empty" style="display:none;padding-bottom:70px">
  <div class="empty"><h2>السلة فاضية</h2><p>اختار موديل من الكتالوج واضغط «أضف للسلة».</p>
  <p style="margin-top:16px"><a class="btn btn-primary" href="/brands/">تصفح الكتالوج</a></p></div>
</div></div>`, { noindex: true }));

  /* ---------------- /contact/ ---------------- */
  write('contact/index.html', layout(T('تواصل معنا — عنوان وتليفون'),
    'تليفون وواتساب وعنوان أوشا تريد لتوريد كاميرات المراقبة — باب اللوق، وسط البلد، القاهرة.', crumbs([['الرئيسية', '/'], ['تواصل معنا', null]]) + `
<div class="wrap page-head"><h1>تواصل معنا</h1><p>للطلب والاستفسار عن الأسعار والتوافر.</p></div>
<section class="block" style="border-bottom:0"><div class="wrap">
  <div class="info-grid">
    <div class="info"><span>تليفون</span><b dir="ltr"><a href="tel:${PHONE_LOCAL}">${PHONE_LOCAL}</a></b></div>
    <div class="info"><span>واتساب</span><b><a href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">ابعت رسالة</a></b></div>
    <div class="info"><span>العنوان</span><b>${esc(ADDRESS)}</b></div>
  </div>
  <p class="muted" style="margin-top:26px;max-width:70ch">أوشا تريد موزع معتمد يونيفيو (UNV) وبتورّد كاميرات المراقبة وأنظمة الأمن للتجار والموزعين والمقاولين. الأسعار بتتبعت بعرض سعر على واتساب حسب الكميات والموديلات.</p>
  <div class="terms">
    <h2>شروط التوريد</h2>
    <dl>
      <div><dt>الضمان</dt><dd>${esc(TRUST.warranty)}</dd></div>
      <div><dt>الجملة</dt><dd>${esc(TRUST.wholesale)}</dd></div>
      <div><dt>التوريد</dt><dd>${esc(TRUST.delivery)}</dd></div>
      <div><dt>الاستبدال</dt><dd>${esc(TRUST.returns)}</dd></div>
      <div><dt>البيانات القانونية</dt><dd>${esc(TRUST.legal)}</dd></div>
    </dl>
  </div>
</div></section>`,
  { jsonld: [ORG_LD, crumbLD([['الرئيسية', '/'], ['تواصل معنا', '/contact/']])] }));

  write('404.html', layout('الصفحة مش موجودة', '404', `<div class="wrap" style="padding:90px 20px;text-align:center">
<h1 style="font-size:32px">الصفحة مش موجودة</h1>
<p class="muted" style="margin:14px 0 26px">يمكن اللينك قديم أو الموديل اتغيّر اسمه.</p>
<a class="btn btn-primary" href="/models/">كل الموديلات</a></div>`, { noindex: true }));

  /* ---------------- headers, sitemap, robots ---------------- */
  fs.writeFileSync(path.join(OUT, '_headers'), [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/cart/*',
    '  X-Robots-Tag: noindex, follow',
    '  Cache-Control: no-store',
    '',
    '/*.html',
    '  Cache-Control: public, max-age=0, must-revalidate',
    '',
  ].join('\n'), 'utf8');

  buildEn(rows, brandsWithModels);
  buildEnPages(rows);
  const urls = ['/', '/en/', '/brands/', '/models/', '/contact/'];
  brandsWithModels.forEach((b) => {
    urls.push(`/b/${b}/`);
    const seen = new Set();
    byBrand[b].forEach((m) => {
      const cu = `/b/${b}/${m.cat}/`;
      if (!seen.has(cu)) { seen.add(cu); urls.push(cu); }
      urls.push(modelUrl(m));
    });
  });
  fs.readdirSync(path.join(OUT, 'en'), { withFileTypes: true }).forEach(() => {});
  const enUrls = [];
  (function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach((d) => {
      const full = path.join(dir, d.name);
      if (d.isDirectory()) walk(full);
      else if (d.name === 'index.html') {
        const rel = '/' + path.relative(OUT, dir).split(path.sep).join('/');
        enUrls.push(rel === '/' ? '/' : rel + '/');
      }
    });
  })(path.join(OUT, 'en'));
  urls.push(...enUrls);
  const uniq = [...new Set(urls)];
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    uniq.map((u) => `  <url><loc>${BASE}${u}</loc></url>`).join('\n') + '\n</urlset>\n', 'utf8');
  fs.writeFileSync(path.join(OUT, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /cart/\nSitemap: ${BASE}/sitemap.xml\n`, 'utf8');
  // .nojekyll: GitHub Pages must serve the tree as-is, never run it through Jekyll.
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '', 'utf8');
  // Search-engine ownership proofs. Written on every build so a deploy can never drop them.
  // Bytes must stay exact - Google and IndexNow match the file content verbatim.
  fs.writeFileSync(path.join(OUT, 'google2c8c72f405a19cb4.html'),
    'google-site-verification: google2c8c72f405a19cb4.html\n', 'utf8');
  fs.writeFileSync(path.join(OUT, '51e99a3619d51519be5d099142ed3b69.txt'),
    '51e99a3619d51519be5d099142ed3b69\n', 'utf8');

  console.log(`built ${uniq.length} urls, ${rows.length} models (${withImg} with images), ${brandsWithModels.length} brands -> ${OUT}`);
}

build(readRows(DATA));

/* ---------------- English home page (/en/) ----------------
   Model pages stay Arabic until English spec values exist, so the English side
   is the home page: banner hero, brand band, category band, English chrome. */
function buildEn(rows, brandsWithModels) {
  const META = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'meta.json'), 'utf8'));
  const cats = META.categories;
  const brandOf = {};
  META.brands.forEach((b) => { brandOf[b.id] = b; });


  const firstImg = (list) => list.find((m) => imgOk(m.image));
  const card = (href, kicker, title, sub, img) => `<a class="card cat-card" href="${href}">
  <div class="cat-img">${img ? `<img class="${blendCls(img.image).trim()}" src="/assets/img/${esc(img.image)}" alt="${esc(title)}" loading="lazy" decoding="async">` : `<span class="row-ph">${CAM_SVG}</span>`}</div>
  <div class="cat-body"><div class="kicker">${esc(kicker)}</div><h3>${esc(title)}</h3>${sub ? `<p class="small muted">${esc(sub)}</p>` : ''}</div>
</a>`;

  const brandBand = brandsWithModels.map((id) => {
    const b = brandOf[id] || { name_en: id };
    const list = rows.filter((m) => m.brand === id);
    const img = firstImg(list);
    return card(`/en/b/${id}/`, 'Brand', b.name_en, `${plural(list.length, 'model', 'models')}`, img);
  }).join('');

  const catBand = cats.filter((c) => rows.some((m) => m.brand === c.brand && m.cat === c.id)).map((c) => {
    const list = rows.filter((m) => m.brand === c.brand && m.cat === c.id);
    const img = firstImg(list);
    const b = brandOf[c.brand] || { name_en: c.brand };
    return card(`/en/b/${c.brand}/${c.id}/`, b.name_en, c.name_en, `${plural(list.length, 'model', 'models')}`, img);
  }).join('');

  const html = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Security and network wholesale supply — Cairo | Osha Trade</title>
<meta name="description" content="Osha Trade supplies CCTV cameras, recorders, access control and networking to dealers, distributors and contractors in Cairo. Authorised Uniview (UNV) distributor. Prices on request by WhatsApp.">
<meta name="robots" content="index,follow">
<link rel="alternate" hreflang="ar" href="${BASE}/">
<link rel="alternate" hreflang="en" href="${BASE}/en/">
<link rel="alternate" hreflang="x-default" href="${BASE}/">
<meta property="og:title" content="Security and network wholesale supply — Cairo | Osha Trade">
<meta property="og:description" content="CCTV cameras, recorders, access control and networking — wholesale for dealers, distributors and contractors in Cairo.">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:site_name" content="Osha Trade">
<link rel="icon" href="/assets/img/favicon.png">
<link rel="stylesheet" href="/assets/style.css?v=${CSSV}">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-8SKZP9GCFP"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-8SKZP9GCFP');</script>
</head>
<body>
<header class="site-head"><div class="wrap head-shell">
  <div class="head-top">
    <span class="ht-l">Wholesale supply for dealers, distributors and contractors — Bab El Louk, Downtown Cairo</span>
    <span class="ht-r">
      <a href="tel:${PHONE_LOCAL}" dir="ltr">${PHONE_LOCAL}</a>
      <a class="ht-wa" href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">WhatsApp</a>
      <a class="ht-lang" href="/" hreflang="ar" lang="ar">العربية</a>
    </span>
  </div>
  <div class="head-in">
    <a class="brandmark" href="/en/"><img src="/assets/img/logo-en-white.svg" alt="Osha Trade" width="132" height="34"></a>
    <nav class="nav">
      <a href="/en/">Home</a>
      <a href="/en/brands/">Brands</a>
      <a href="/en/models/">All models</a>
      <a href="/en/contact/">Contact</a>
    </nav>
    <form class="searchbox" action="/en/models/" method="get" role="search">
      <input type="search" name="q" placeholder="Model code — e.g. IPC2315" aria-label="Search by model code">
      <button type="submit" aria-label="Search">Search</button>
    </form>
    <a class="cart-link" href="/cart/">Quote list <span class="cart-count" data-n="0">0</span></a>
    <button class="burger" type="button" aria-label="Menu" aria-expanded="false" data-burger>
      <span></span><span></span><span></span>
    </button>
  </div>
  <nav class="mobile-menu" data-menu>
    <a href="/en/">Home</a>
    <a href="/en/brands/">Brands</a>
    <a href="/en/models/">All models</a>
    <a href="/en/cart/">Quote list</a>
    <a href="/en/contact/">Contact</a>
    <form class="mm-search" action="/en/models/" method="get" role="search">
      <input type="search" name="q" placeholder="Model code" aria-label="Search by model code">
      <button type="submit">Search</button>
    </form>
    <a class="mm-wa" href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">Chat on WhatsApp</a>
  </nav>
</div></header>
<main>
${heroBanner('en')}

<section class="block"><div class="wrap">
  <div class="sec-head">
    <div><h2>Brands</h2><p>Each brand is split into categories, and every category lists the models we stock.</p></div>
    <a class="btn btn-ghost btn-sm" href="/brands/">All brands</a>
  </div>
  <div class="grid grid-cats">${brandBand}</div>
</div></section>

<section class="block"><div class="wrap">
  <div class="sec-head"><div><h2>Categories</h2><p>Cameras, recorders, attendance and access control, and networking.</p></div></div>
  <div class="grid grid-cats">${catBand}</div>
</div></section>

<section class="block"><div class="wrap">
  <div class="sec-head"><div><h2>How ordering works</h2><p>No sign-up, no online payment — the list reaches us on WhatsApp ready to quote.</p></div></div>
  <div class="grid grid-cats steps">
    <div class="step"><h3>Pick the models</h3><p>Brand, then category, then model — add what you need to the quote list.</p></div>
    <div class="step"><h3>Set quantities</h3><p>Open the quote list, set the quantity of each model and add your name and notes.</p></div>
    <div class="step"><h3>Send on WhatsApp</h3><p>One button opens WhatsApp with the models and quantities — we reply with price and availability.</p></div>
  </div>
</div></section>
</main>
<footer><div class="wrap">
  <div class="trust">
    <div><b>Warranty</b><span>Supplier warranty — the period is confirmed in the quotation.</span></div>
    <div><b>Wholesale</b><span>Trade prices for dealers, distributors and contractors.</span></div>
    <div><b>Supply</b><span>From stock in Cairo, or ordered to your quantity.</span></div>
    <div><b>Returns</b><span>Returns and swaps as stated in your quotation.</span></div>
  </div>
  <div class="foot-grid">
    <div>
      <img class="foot-logo" src="/assets/img/logo-en-white.svg" alt="Osha Trade" width="150" height="38">
      <p class="small muted">CCTV and security systems supply — wholesale for dealers, distributors and contractors.</p>
    </div>
    <div>
      <h4>Catalogue</h4>
      <a href="/brands/">All brands</a>
      ${brandsWithModels.map((id) => `<a href="/b/${id}/">${esc((brandOf[id] || {}).name_en || id)}</a>`).join('\n      ')}
      <a href="/models/">All models</a>
    </div>
    <div>
      <h4>Contact</h4>
      <a href="tel:${PHONE_LOCAL}" dir="ltr">${PHONE_LOCAL}</a>
      <a href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">WhatsApp</a>
      <span class="small muted">Bab El Louk, Downtown Cairo, Egypt</span>
    </div>
  </div>
  <div class="foot-bot"><span>© ${new Date().getFullYear()} Osha Trade</span><span>Prices on request — we reply with a written quotation.</span></div>
</div></footer>
<script src="/assets/app.js?v=${CSSV}"></script>
</body>
</html>`;
  write('en/', html);

  // Arabic home declares the same alternates so the two language versions point at each other
  const arHome = path.join(OUT, 'index.html');
  if (fs.existsSync(arHome)) {
    let h = fs.readFileSync(arHome, 'utf8');
    if (!h.includes('hreflang="x-default"')) {
      h = h.replace('</head>', `<link rel="alternate" hreflang="ar" href="${BASE}/">\n<link rel="alternate" hreflang="en" href="${BASE}/en/">\n<link rel="alternate" hreflang="x-default" href="${BASE}/">\n</head>`);
      fs.writeFileSync(arHome, h, 'utf8');
    }
  }
}

/* ---------------- English brand + category pages (/en/b/...) ----------------
   Model names and chips exist in English; spec sheets do not yet, so the cards
   say so plainly instead of handing an English visitor Arabic specs unannounced. */
function plural(n, one, many) { return `${n} ${n === 1 ? one : many}`; }

function enShell(title, desc, body, opts) {
  opts = opts || {};
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow">
<link rel="alternate" hreflang="en" href="${BASE}/en/">
<link rel="icon" href="/assets/img/favicon.png">
<link rel="stylesheet" href="/assets/style.css?v=${CSSV}">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-8SKZP9GCFP"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-8SKZP9GCFP');</script>
${(opts.jsonld || []).map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
<header class="site-head"><div class="wrap head-shell">
  <div class="head-top">
    <span class="ht-l">Wholesale supply for dealers, distributors and contractors — Bab El Louk, Downtown Cairo</span>
    <span class="ht-r">
      <a href="tel:${PHONE_LOCAL}" dir="ltr">${PHONE_LOCAL}</a>
      <a class="ht-wa" href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">WhatsApp</a>
      <a class="ht-lang" href="/" hreflang="ar" lang="ar">العربية</a>
    </span>
  </div>
  <div class="head-in">
    <a class="brandmark" href="/en/"><img src="/assets/img/logo-en-white.svg" alt="Osha Trade" width="132" height="34"></a>
    <nav class="nav">
      <a href="/en/">Home</a>
      <a href="/en/brands/">Brands</a>
      <a href="/models/">All models</a>
      <a href="/contact/">Contact</a>
    </nav>
    <form class="searchbox" action="/en/models/" method="get" role="search">
      <input type="search" name="q" placeholder="Model code — e.g. IPC2315" aria-label="Search by model code">
      <button type="submit" aria-label="Search">Search</button>
    </form>
    <a class="cart-link" href="/en/cart/">Quote list <span class="cart-count" data-n="0">0</span></a>
    <button class="burger" type="button" aria-label="Menu" aria-expanded="false" data-burger>
      <span></span><span></span><span></span>
    </button>
  </div>
  <nav class="mobile-menu" data-menu>
    <a href="/en/">Home</a>
    <a href="/en/brands/">Brands</a>
    <a href="/models/">All models</a>
    <a href="/en/cart/">Quote list</a>
    <a href="/contact/">Contact</a>
    <form class="mm-search" action="/models/" method="get" role="search">
      <input type="search" name="q" placeholder="Model code" aria-label="Search by model code">
      <button type="submit">Search</button>
    </form>
    <a class="mm-wa" href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">Chat on WhatsApp</a>
  </nav>
</div></header>
<main>
${body}
</main>
<footer><div class="wrap">
  <div class="foot-grid">
    <div>
      <img class="foot-logo" src="/assets/img/logo-en-white.svg" alt="Osha Trade" width="150" height="38">
      <p class="small muted">CCTV and security systems supply — wholesale for dealers, distributors and contractors.</p>
    </div>
    <div>
      <h4>Catalogue</h4>
      <a href="/en/brands/">All brands</a>
      <a href="/models/">All models</a>
    </div>
    <div>
      <h4>Contact</h4>
      <a href="tel:${PHONE_LOCAL}" dir="ltr">${PHONE_LOCAL}</a>
      <a href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">WhatsApp</a>
      <span class="small muted">Bab El Louk, Downtown Cairo, Egypt</span>
    </div>
  </div>
  <div class="foot-bot"><span>© ${new Date().getFullYear()} Osha Trade</span><span>Prices on request — we reply with a written quotation.</span></div>
</div></footer>
<script src="/assets/app.js?v=${CSSV}"></script>
</body>
</html>`;
}

function buildEnPages(rows) {
  const META = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'meta.json'), 'utf8'));
  const brandOf = {};
  META.brands.forEach((b) => { brandOf[b.id] = b; });

  /* English spec rows, taken from the makers' own English datasheets (data/specs_en/*.json).
     Join rule: the JSON basename drops a trailing -id / -wifi, and the site slug is brand-<basename>. */
  const EN_SPECS = {};
  try {
    const sdir = path.join(ROOT, 'data', 'specs_en');
    fs.readdirSync(sdir).filter((f) => f.endsWith('.json')).forEach((f) => {
      EN_SPECS[f.replace(/\.json$/, '')] = JSON.parse(fs.readFileSync(path.join(sdir, f), 'utf8'));
    });
  } catch (e) { /* no English specs yet */ }
  const specKey = (m) => (m.image || '').replace(/\.webp$/, '');
  /* datasheet footer text is not a spec: drop URL/domain labels and legal boilerplate by pattern */
  const BOILER = /trademarks? of their respective owners|subject to change without notice|all rights reserved|specifications are subject to|without prior notice|are subject to change/i;
  const junkRow = ([k, v]) => {
    const lab = String(k || '').trim(), val = String(v || '').trim();
    return /^(www\.|https?:\/\/)/i.test(lab) || /\.[a-z]{2,4}$/i.test(lab) || BOILER.test(val) || BOILER.test(lab);
  };

  const enSpecFor = {};
  Object.keys(EN_SPECS).forEach((base) => {
    const clean = base.replace(/-(id|wifi)$/, '');
    const hit = rows.find((m) => slug(m.model) === base || specKey(m) === base || specKey(m) === clean || specKey(m).endsWith('-' + clean));
    if (hit) enSpecFor[hit.model] = EN_SPECS[base];
  });
  const enModelUrl = (m) => `/en/m/${slug(m.model)}/`;
  const mUrl = (m) => (enSpecFor[m.model] ? enModelUrl(m) : modelUrl(m));

  const enCard = (m) => {
    const chips = (m.quick_en.length ? m.quick_en : m.quick_ar).slice(0, 4)
      .map((c) => `<span class="chip">${esc(c)}</span>`).join('');
    const img = m.image && imgOk(m.image)
      ? `<img class="${blendCls(m.image).trim()}" src="/assets/img/${esc(m.image)}" alt="${esc(m.name_en || m.model)}" loading="lazy" decoding="async">`
      : `<span class="row-ph">${CAM_SVG}</span>`;
    const key = (m.model + ' ' + (m.name_en || '') + ' ' + m.brand + ' ' + m.cat).toLowerCase();
    return `<article class="card model-card" data-s="${esc(key)}">
  <div class="model-media">${img}</div>
  <div class="model-body">
    <div class="model-code">${esc(m.model)}</div>
    <h3 class="model-name"><a href="${mUrl(m)}">${esc(m.name_en || m.model)}</a></h3>
    <div class="chips">${chips}</div>
    <div class="price price-ask">Price on request</div>
    <div class="model-actions"><a class="btn btn-ghost btn-sm" href="${mUrl(m)}">Full specifications</a></div>
  </div>
</article>`;
  };

  const note = `<p class="small muted" style="margin:0 0 18px">Every model in the catalogue has its own English specification page here, built from the manufacturer's own datasheet for that model code. Prices are quoted on WhatsApp.</p>`;

  const brands = META.brands.filter((b) => rows.some((m) => m.brand === b.id));
  const brandCards = brands.map((b) => {
    const list = rows.filter((m) => m.brand === b.id);
    const img = list.find((m) => imgOk(m.image));
    return `<a class="card cat-card" href="/en/b/${b.id}/">
  <div class="cat-img">${img ? `<img class="${blendCls(img.image).trim()}" src="/assets/img/${esc(img.image)}" alt="${esc(b.name_en)}" loading="lazy" decoding="async">` : `<span class="row-ph">${CAM_SVG}</span>`}</div>
  <div class="cat-body"><div class="kicker">Brand</div><h3>${esc(b.name_en)}</h3><p class="small muted">${esc(b.tag_en || '')}</p></div>
</a>`;
  }).join('');

  write('en/models/', enShell('All models — Osha Trade',
    'Every model Osha Trade stocks: Uniview, ZKTeco, TP-Link, Tapo and Mercusys, with the model code and key figures.',
    `<section class="block" style="border-bottom:0"><div class="wrap">
  <nav class="crumbs"><a href="/en/">Home</a><span>/</span><span>All models</span></nav>
  <div class="page-head"><h1>All models</h1><p>${plural(rows.length, 'model', 'models')} across ${brands.length} brands. Prices are quoted on WhatsApp.</p></div>
  <div class="filterbar"><input id="model-filter" type="search" placeholder="Model code, name or brand…" aria-label="Filter models"></div>
  ${note}
  <div class="grid grid-models" id="en-models">${rows.map(enCard).join('')}</div>
  <p class="small muted" id="en-none" style="display:none;margin-top:16px">No model matches that. Try the model code, or ask us on WhatsApp.</p>
</div></section>
<script>
(function(){
  var q=document.getElementById('model-filter'), grid=document.getElementById('en-models'),
      items=[].slice.call(grid.children), none=document.getElementById('en-none');
  var pre=new URLSearchParams(location.search).get('q'); if(pre){q.value=pre;}
  function run(){
    var v=(q.value||'').trim().toLowerCase(), shown=0;
    items.forEach(function(el){var hit=!v||(el.getAttribute('data-s')||'').indexOf(v)>-1;el.style.display=hit?'':'none';if(hit)shown++;});
    if(none) none.style.display=shown?'none':'block';
  }
  q.addEventListener('input',run); run();
})();
</script>`));


  /* English model pages: the maker's own English rows, one template for every brand */
  rows.forEach((m) => {
    const spec = enSpecFor[m.model];
    if (!spec) return;
    const bmeta = brandOf[m.brand] || { name_en: m.brand };
    const cat = (META.categories || []).find((c) => c.brand === m.brand && c.id === m.cat);
    const cn = cat ? cat.name_en : m.cat;
    const chips = (m.quick_en.length ? m.quick_en : m.quick_ar).slice(0, 4)
      .map((c) => `<span class="chip">${esc(c)}</span>`).join('');
    const srows = spec.rows.filter((r) => !junkRow(r));
    if (srows.length !== spec.rows.length) JUNK.push(`${m.model}: ${spec.rows.length - srows.length}`);
    const tiles = srows.map(([k, v]) => `<div class="spec-tile"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
    const quick = srows.slice(0, 4).map(([k, v]) => `<div class="quick-spec"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
    const rel = rows.filter((x) => x.brand === m.brand && x.cat === m.cat && x.model !== m.model).slice(0, 3);
    const relInner = rel.length
      ? `<div class="grid grid-models">${rel.map(enCard).join('')}</div>`
      : '<p class="muted">No other models in this category yet.</p>';
    const waMsg = encodeURIComponent(`Price and availability for ${bmeta.name_en} ${m.model}`);
    write(`en/m/${slug(m.model)}/index.html`, enShell(`${m.model} — ${m.name_en || bmeta.name_en} | Osha Trade`,
      `${m.model} from ${bmeta.name_en}: ${m.name_en || m.model}. Manufacturer specifications in English, price quoted on WhatsApp.`,
      `<section class="block" style="border-bottom:0"><div class="wrap">
  <nav class="crumbs"><a href="/en/">Home</a><span>/</span><a href="/en/brands/">Brands</a><span>/</span><a href="/en/b/${m.brand}/">${esc(bmeta.name_en)}</a><span>/</span><a href="/en/b/${m.brand}/${m.cat}/">${esc(cn)}</a><span>/</span><span>${esc(m.model)}</span></nav>
  <div class="detail">
    <div>${(() => { ALT_EN = true; const h = mediaBlock(m, 'detail-media'); ALT_EN = false; return h; })()}</div>
    <div>
      <div class="kicker" style="color:var(--orange);font-size:13px;font-weight:600;margin-bottom:8px">${esc(bmeta.name_en)} — ${esc(cn)}</div>
      <h1 dir="ltr">${esc(m.model)}</h1>
      <div class="sub">${esc(m.name_en || '')}</div>
      <div class="chips" style="margin-top:14px">${chips}</div>
      <div class="price price-ask">Price on request</div>
      <div class="price-note">Sent as a written quotation on WhatsApp</div>
      <div class="buybox">
        <div class="buybox-row">
          <div class="qty"><button type="button" onclick="var i=document.getElementById('qty');i.value=Math.max(1,(parseInt(i.value)||1)-1)">−</button>
          <input id="qty" type="text" inputmode="numeric" value="1">
          <button type="button" onclick="var i=document.getElementById('qty');i.value=(parseInt(i.value)||1)+1">+</button></div>
          <button class="btn btn-primary" type="button" data-add='${addData(m)}'>Add to quote</button>
        </div>
        <a class="btn btn-ghost btn-block" href="https://wa.me/${PHONE_INTL}?text=${waMsg}" target="_blank" rel="noopener">Ask for the price on WhatsApp</a>
      </div>
      <div class="trust-line">Warranty and availability confirmed on WhatsApp · Wholesale for dealers and contractors</div>
      <div class="quick-specs">${quick}</div>
    </div>
  </div>
  <div style="height:36px"></div>
  <div class="tabs" role="tablist">
    <button class="tab on" type="button" data-tab="specs">Full specifications</button>
    <button class="tab" type="button" data-tab="rel">Related models</button>
  </div>
  <div class="tab-panel on" data-panel="specs">
    <div class="spec-tiles">${tiles}</div>
    <div class="note">Specifications as published in the manufacturer's English datasheet${spec.doc ? ` — ${esc(spec.doc)}` : ''}. Availability and price are confirmed on WhatsApp before ordering.</div>
  </div>
  <div class="tab-panel" data-panel="rel">${relInner}</div>
  <script>(function(){var t=document.querySelectorAll('.tab'),p=document.querySelectorAll('.tab-panel');for(var i=0;i<t.length;i++){t[i].addEventListener('click',function(){var k=this.getAttribute('data-tab');for(var j=0;j<t.length;j++){t[j].className='tab'+(t[j].getAttribute('data-tab')===k?' on':'');}for(var m2=0;m2<p.length;m2++){p[m2].className='tab-panel'+(p[m2].getAttribute('data-panel')===k?' on':'');}});}})();</script>
</div></section>`,
      { jsonld: [crumbLD([['Home', '/en/'], ['Brands', '/en/brands/'], [bmeta.name_en, `/en/b/${m.brand}/`], [cn, `/en/b/${m.brand}/${m.cat}/`], [m.model, null]])] }));
  });

  if (JUNK.length) console.log('junk rows dropped -> ' + JUNK.join(' | '));
  write('en/contact/', enShell('Contact — Osha Trade',
    'Phone, WhatsApp and address for Osha Trade, wholesale supplier of CCTV and security systems in Bab El Louk, Downtown Cairo.',
    `<section class="block" style="border-bottom:0"><div class="wrap">
  <nav class="crumbs"><a href="/en/">Home</a><span>/</span><span>Contact</span></nav>
  <div class="page-head"><h1>Contact</h1><p>For orders, prices and availability.</p></div>
  <div class="info-grid">
    <div class="info"><span>Phone</span><b dir="ltr"><a href="tel:${PHONE_LOCAL}">${PHONE_LOCAL}</a></b></div>
    <div class="info"><span>WhatsApp</span><b><a href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">Send a message</a></b></div>
    <div class="info"><span>Address</span><b>Bab El Louk, Downtown Cairo, Egypt</b></div>
  </div>
  <p class="muted" style="margin-top:26px;max-width:70ch">Osha Trade is an authorised Uniview (UNV) distributor and supplies CCTV cameras and security systems to dealers, distributors and contractors. Prices are sent as a written quotation on WhatsApp, based on the models and quantities you ask for.</p>
  <form class="ask-form" id="en-ask-form" style="margin-top:26px;max-width:520px">
    <div class="field"><label for="en-name">Name</label><input id="en-name" type="text" placeholder="Your name or shop name" autocomplete="name"></div>
    <div class="field"><label for="en-phone">Mobile number</label><input id="en-phone" type="tel" inputmode="tel" placeholder="01xxxxxxxxx" autocomplete="tel"><span class="field-err" id="en-phone-err"></span></div>
    <div class="field"><label for="en-msg">What do you need?</label><textarea id="en-msg" rows="3" placeholder="For example: price for 8 x IPC2125LB and an NVR301-08S3"></textarea></div>
    <button class="btn btn-primary" id="en-ask" type="button">Send on WhatsApp</button>
    <p class="small muted" style="margin-top:10px">Opens WhatsApp with the message already written. No online payment.</p>
  </form>
  <script>
  (function(){
    var b=document.getElementById('en-ask'); if(!b) return;
    b.addEventListener('click', function(){
      var g=function(id){var e=document.getElementById(id);return e?e.value.trim():'';};
      var name=g('en-name'), phone=g('en-phone'), msg=g('en-msg'), err=document.getElementById('en-phone-err');
      var digits=phone.replace(/[^0-9]/g,'');
      var ok=/^(20)?01[0-9]{9}$/.test(digits)||/^01[0-9]{9}$/.test(digits);
      if(err) err.textContent = ok ? '' : 'Enter a valid Egyptian mobile number — 11 digits starting 01';
      if(!ok){ return; }
      var L=['Message from the Osha Trade website','', 'Name: '+(name||'—'), 'Mobile: '+phone];
      if(msg){ L.push(''); L.push('Needs: '+msg); }
      L.push(''); L.push('Please send price and availability — thank you.');
      window.open('https://wa.me/${PHONE_INTL}?text='+encodeURIComponent(L.join(String.fromCharCode(10))),'_blank');
    });
  })();
  </script>
  <p style="margin-top:22px"><a class="btn btn-ghost" href="https://wa.me/${PHONE_INTL}" target="_blank" rel="noopener">Or open WhatsApp directly</a></p>
</div></section>`));

  write('en/cart/', enShell('Quote list — Osha Trade',
    'Build a quote list of Osha Trade models and send it on WhatsApp. No online payment; we reply with price and availability.', `
<section class="block" style="border-bottom:0"><div class="wrap">
  <nav class="crumbs"><a href="/en/">Home</a><span>/</span><span>Quote list</span></nav>
  <div class="page-head"><h1>Quote list</h1>
  <p>Add the models and quantities, then send the list on WhatsApp — no online payment, we reply with price and availability.</p></div>
  <div class="cart-wrap" id="cart-body">
    <div>
      <div class="cart-list" id="cart-list"></div>
      <p class="small muted" style="margin-top:14px">The list is saved on your device — close the page and come back and the models are still here.</p>
    </div>
    <aside class="summary">
      <h2>Request a quotation</h2>
      <div class="line"><span>Models</span><b id="sum-models">0</b></div>
      <div class="line"><span>Total pieces</span><b id="sum-qty">0</b></div>
      <div class="line" id="sum-total-line"><span>Total</span><b id="sum-total">On request</b></div>
      <div class="field" style="margin-top:14px"><label for="cust-name">Name</label><input id="cust-name" type="text" placeholder="Your name or shop name" autocomplete="name"></div>
      <div class="field"><label for="cust-phone">Mobile number</label><input id="cust-phone" type="tel" inputmode="tel" placeholder="01xxxxxxxxx" autocomplete="tel"><span class="field-err" id="err-phone"></span></div>
      <div class="field"><label for="cust-addr">Address</label><textarea id="cust-addr" rows="2" placeholder="Governorate — city — street" autocomplete="street-address"></textarea><span class="field-err" id="err-addr"></span></div>
      <div class="field"><label>Payment method</label>
        <div class="pay-opts">
          <label class="pay-opt"><input type="radio" name="pay" value="Cash on delivery"><span>Cash on delivery</span></label>
          <label class="pay-opt"><input type="radio" name="pay" value="Vodafone Cash"><span>Vodafone Cash</span></label>
          <label class="pay-opt"><input type="radio" name="pay" value="InstaPay"><span>InstaPay</span></label>
        </div><span class="field-err" id="err-pay"></span></div>
      <div class="field"><label for="cust-note">Notes (optional)</label><textarea id="cust-note" rows="2" placeholder="For example: 8 cameras and an 8-channel recorder"></textarea></div>
      <div class="quote-preview"><div class="qp-head">Message to be sent</div><pre id="quote-text"></pre></div>
      <button class="btn btn-primary btn-block" id="send-wa" type="button">Send the quote request on WhatsApp</button>
      <button class="btn btn-ghost btn-block" id="copy-quote" type="button">Copy the message</button>
      <p class="small muted" style="margin-top:12px">No online payment — we reply with price and availability on the same number.</p>
    </aside>
  </div>
  <div id="cart-empty" style="display:none;padding-bottom:70px">
    <div class="empty"><h2>Your list is empty</h2><p>Pick a model from the catalogue and press “Add to list”.</p>
    <p style="margin-top:16px"><a class="btn btn-primary" href="/en/brands/">Browse the catalogue</a></p></div>
  </div>
</div></section>`, { jsonld: [] }));

  write('en/brands/', enShell('Brands — Osha Trade',
    'CCTV cameras, recorders, access control and networking brands supplied wholesale by Osha Trade, Cairo.',
    `<section class="block"><div class="wrap">
  <nav class="crumbs"><a href="/en/">Home</a><span>/</span><span>Brands</span></nav>
  <div class="sec-head"><div><h2>Brands</h2><p>Each brand is split into categories, and every category lists the models we stock.</p></div></div>
  <div class="grid grid-cats">${brandCards}</div>
</div></section>`));

  brands.forEach((b) => {
    const list = rows.filter((m) => m.brand === b.id);
    const cats = META.categories.filter((c) => c.brand === b.id && list.some((m) => m.cat === c.id));
    const catCards = cats.map((c) => {
      const cl = list.filter((m) => m.cat === c.id);
      const img = cl.find((m) => imgOk(m.image));
      return `<a class="card cat-card" href="/en/b/${b.id}/${c.id}/">
  <div class="cat-img">${img ? `<img class="${blendCls(img.image).trim()}" src="/assets/img/${esc(img.image)}" alt="${esc(c.name_en)}" loading="lazy" decoding="async">` : `<span class="row-ph">${CAM_SVG}</span>`}</div>
  <div class="cat-body"><div class="kicker">${esc(b.name_en)}</div><h3>${esc(c.name_en)}</h3><p class="small muted">${plural(cl.length, 'model', 'models')}</p></div>
</a>`;
    }).join('');
    write(`en/b/${b.id}/`, enShell(`${b.name_en} — ${b.h1_ar ? b.name_en : b.name_en} | Osha Trade`,
      b.tag_en || `${b.name_en} supplied wholesale by Osha Trade, Cairo.`,
      `<section class="block"><div class="wrap">
  <nav class="crumbs"><a href="/en/">Home</a><span>/</span><a href="/en/brands/">Brands</a><span>/</span><span>${esc(b.name_en)}</span></nav>
  <div class="sec-head"><div><h2>${esc(b.name_en)}</h2><p>${esc(b.desc_en || b.tag_en || '')}</p></div></div>
  <div class="grid grid-cats">${catCards}</div>
</div></section>`, {
        jsonld: [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/en/` },
          { '@type': 'ListItem', position: 2, name: 'Brands', item: `${BASE}/en/brands/` },
          { '@type': 'ListItem', position: 3, name: b.name_en, item: `${BASE}/en/b/${b.id}/` }] }],
      }));

    cats.forEach((c) => {
      const cl = list.filter((m) => m.cat === c.id);
      write(`en/b/${b.id}/${c.id}/`, enShell(`${c.name_en} — ${b.name_en} | Osha Trade`,
        c.desc_en || `${c.name_en} from ${b.name_en}, supplied wholesale by Osha Trade in Cairo.`,
        `<section class="block"><div class="wrap">
  <nav class="crumbs"><a href="/en/">Home</a><span>/</span><a href="/en/brands/">Brands</a><span>/</span><a href="/en/b/${b.id}/">${esc(b.name_en)}</a><span>/</span><span>${esc(c.name_en)}</span></nav>
  <div class="sec-head"><div><h2>${esc(c.name_en)}</h2><p>${esc(c.desc_en || '')}</p></div><span class="pill">${plural(cl.length, 'model', 'models')}</span></div>
  ${note}
  <div class="grid grid-models">${cl.map(enCard).join('')}</div>
</div></section>`, {
          jsonld: [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/en/` },
            { '@type': 'ListItem', position: 2, name: b.name_en, item: `${BASE}/en/b/${b.id}/` },
            { '@type': 'ListItem', position: 3, name: c.name_en, item: `${BASE}/en/b/${b.id}/${c.id}/` }] }],
        }));
    });
  });
}
