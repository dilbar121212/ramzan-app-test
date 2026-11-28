// Run:  node scripts/build-pages.mjs
// Writes ramzan-2027/<city>.html (one crawlable page per Pakistani city),
// ramzan-2027/index.html and sitemap.xml.  Re-run after changing city list or maths.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prayTimesFor, CITIES } from './pray-from-app.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dilbar121212.github.io/ramzan-app';   // change if you get a custom domain
const BASE = new URL(SITE).pathname.replace(/\/$/, '');
const OUT = path.join(root, 'ramzan-2027');
const FROM = Date.UTC(2027, 1, 8), DAYS = 31;                  // 8 Feb – 10 Mar 2027
const MONTHS = ['جنوری','فروری','مارچ','اپریل','مئی','جون','جولائی','اگست','ستمبر','اکتوبر','نومبر','دسمبر'];
const WD = ['اتوار','پیر','منگل','بدھ','جمعرات','جمعہ','ہفتہ'];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ft = (h) => { if (!isFinite(h)) return '—'; let H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { H++; M = 0; } return `${H % 12 || 12}:${String(M).padStart(2, '0')}`; };
const cities = CITIES.filter((c) => c.c === 'PK');

const rows = (c) => Array.from({ length: DAYS }, (_, i) => {
  const d = new Date(FROM + i * 86400000), ymd = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
  return { d, ymd, t: prayTimesFor(ymd, c.lat, c.lng, c.utc, 'Karachi', 2) };
});
const gs = (d) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;

const shell = ({ title, desc, url, body, ld }) => `<!doctype html>
<html lang="ur" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta name="theme-color" content="#0a3d2c">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/logo.png">
<link rel="icon" href="${BASE}/logo.png"><link rel="manifest" href="${BASE}/manifest.webmanifest">
<link rel="stylesheet" href="${BASE}/ramzan-2027/pages.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head>
<body><header><a class="brand" href="${BASE}/"><img src="${BASE}/logo.png" alt="" width="36" height="36"><span>رمضان ایپ</span></a><a class="open" href="${BASE}/">ایپ کھولیں</a></header>
<main>${body}</main>
<footer>اوقات حسابی ہیں (جامعہ علوم اسلامیہ کراچی کا طریقہ، عصر حنفی)۔ اپنی مسجد کے اعلان کردہ اوقات کو ترجیح دیں۔<br>Developed by Silkylineai Studio · silkylineai@gmail.com</footer></body></html>`;

const crumb = (name, url) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: 'رمضان ایپ', item: SITE + '/' },
  { '@type': 'ListItem', position: 2, name: 'رمضان 2027', item: SITE + '/ramzan-2027/' },
  ...(name ? [{ '@type': 'ListItem', position: 3, name, item: url }] : []) ] });

fs.mkdirSync(OUT, { recursive: true });
const links = (cur) => cities.filter((x) => x.id !== cur).map((x) => `<a href="${BASE}/ramzan-2027/${x.id}.html">${esc(x.ur)}</a>`).join(' · ');

for (const c of cities) {
  const r = rows(c), first = r[1];                              // 9 Feb = likely 1st Ramadan in Pakistan
  const url = `${SITE}/ramzan-2027/${c.id}.html`;
  const title = `رمضان 2027 سحری افطار ٹائم ٹیبل ${c.ur} | Ramadan 2027 Sehri Iftar Timing ${c.en}`;
  const desc = `${c.ur} میں رمضان 2027 کی سحری اور افطار کے اوقات، فجر، ظہر، عصر، مغرب اور عشاء کے ساتھ مکمل ٹائم ٹیبل۔ Ramadan 2027 Sehri & Iftar timetable for ${c.en}.`;
  const tr = r.map(({ d, t }) => `<tr><td>${gs(d)}</td><td>${WD[d.getUTCDay()]}</td><td class="k">${ft(t.fajr)}</td><td>${ft(t.sunrise)}</td><td>${ft(t.dhuhr)}</td><td>${ft(t.asr)}</td><td class="k">${ft(t.maghrib)}</td><td>${ft(t.isha)}</td></tr>`).join('');
  const body = `<nav class="bc"><a href="${BASE}/">رمضان ایپ</a> › <a href="${BASE}/ramzan-2027/">رمضان 2027</a> › ${esc(c.ur)}</nav>
<h1>رمضان 2027 سحری افطار ٹائم ٹیبل — ${esc(c.ur)}</h1>
<p class="lead">${esc(c.ur)} میں 9 فروری 2027 کو سحری ختم ہونے کا وقت <b>${ft(first.t.fajr)}</b> (صبح) اور افطار کا وقت <b>${ft(first.t.maghrib)}</b> (شام) ہے۔ نیچے 8 فروری سے 10 مارچ 2027 تک ہر دن کے اوقات دیے گئے ہیں۔</p>
<div class="note">رمضان کا آغاز چاند دیکھنے پر منحصر ہے۔ حسابی طور پر پاکستان میں پہلا روزہ 8 یا 9 فروری 2027 کو ہو سکتا ہے، اس لیے اعلان کے مطابق تاریخ دیکھیں۔</div>
<div class="sc"><table><thead><tr><th>تاریخ</th><th>دن</th><th>سحری ختم / فجر</th><th>طلوع</th><th>ظہر</th><th>عصر</th><th>افطار / مغرب</th><th>عشاء</th></tr></thead><tbody>${tr}</tbody></table></div>
<p class="sm">اوقات: صبح کے وقت فجر، طلوع، دوپہر کا ظہر، دوپہر/شام کا عصر، شام کے مغرب اور رات کا عشاء۔ 12 گھنٹے کی گھڑی میں دکھائے گئے ہیں۔</p>
<a class="cta" href="${BASE}/">ایپ میں نماز کے اوقات، اذان کی یاد دہانی اور قبلہ دیکھیں</a>
<h2>دیگر شہر</h2><p class="cities">${links(c.id)}</p>`;
  fs.writeFileSync(path.join(OUT, c.id + '.html'), shell({ title, desc, url, body, ld: crumb(`${c.ur}`, url) }));
}

const idxUrl = SITE + '/ramzan-2027/';
fs.writeFileSync(path.join(OUT, 'index.html'), shell({
  title: 'رمضان 2027 سحری افطار ٹائم ٹیبل — پاکستان کے تمام شہر | Ramadan 2027 Timetable Pakistan',
  desc: 'پاکستان کے بڑے شہروں کا رمضان 2027 کا سحری اور افطار ٹائم ٹیبل۔ Ramadan 2027 Sehri & Iftar timetable for Pakistani cities.',
  url: idxUrl, ld: crumb(null, idxUrl),
  body: `<h1>رمضان 2027 ٹائم ٹیبل — پاکستان</h1><p class="lead">اپنے شہر کا انتخاب کریں۔</p><ul class="grid">${cities.map((c) => `<li><a href="${BASE}/ramzan-2027/${c.id}.html">${esc(c.ur)}<small>${esc(c.en)}</small></a></li>`).join('')}</ul>`,
}));

const today = new Date().toISOString().slice(0, 10);
const urls = [SITE + '/', idxUrl, ...cities.map((c) => `${SITE}/ramzan-2027/${c.id}.html`)];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`built ${cities.length} city pages + index + sitemap (${urls.length} URLs)`);
