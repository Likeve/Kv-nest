import content from "./content.json";
import i18nData from "./i18n-data.json";
import { heroCover, heroPhotos, heroThumbnails } from "./hero-gallery";
import { welcomeMarkup } from "./welcome";
import { apartmentMarkup } from "./apartment";
import { curatedTranslations, faqEnglish } from "./localization";

const contactQrModal = `
<div class="qr-modal" id="qrModal" hidden>
  <div class="qr-modal-backdrop" id="qrBackdrop"></div>
  <div class="qr-modal-dialog" role="dialog" aria-modal="true" aria-label="Contact me">
    <button type="button" class="qr-modal-close" id="qrClose" aria-label="Close">×</button>
    <p class="eyebrow">Contact me</p>
    <div class="qr-modal-panel" data-qr-panel="wechat">
      <h2>WeChat</h2>
      <p class="qr-modal-desc">Scan the QR code to connect with me on WeChat.</p>
      <div class="qr-modal-code"><img src="/images/KV_WeChat_QR%201.svg" alt="WeChat QR code" loading="lazy"></div>
    </div>
    <div class="qr-modal-panel" data-qr-panel="whatsapp" hidden>
      <h2>WhatsApp</h2>
      <p class="qr-modal-desc">Scan the QR code to connect with me on WhatsApp.</p>
      <div class="qr-modal-code"><img src="/images/KV_WhatsApp_QR%201.svg" alt="WhatsApp QR code" loading="lazy"></div>
    </div>
  </div>
</div>`;

function buildEnglishBody() {
  let html = content.body
    .replace('<div class="main-photo" id="heroMain">', '<div class="main-photo" id="heroMain" data-rf>')
    .replace(`<img id="heroImg" src="${heroPhotos[0].src}"`, `<img id="heroImg" data-rf-img fetchpriority="high" src="${heroCover}"`)
    .replace('<div class="thumbs-track" id="thumbsTrack"></div>', `<div class="thumbs-track" id="thumbsTrack">${heroThumbnails}</div>`)
    .replace(/<section id="apartment"[\s\S]*?<\/section>/, apartmentMarkup)
    .replace(/<section class="section"><div class="wrap intro">[\s\S]*?<\/section>/, welcomeMarkup)
    .replace(/<div class="hero-mantra"[^>]*>.*?<\/div>/, '<div class="hero-mantra reveal-fade"><span class="dot"></span> Chengdu, China</div>')
    .replace('A cozy place of your own.', 'A <span class="hero-title-accent">Cozy place</span> of your own.')
    .replace('A private, work-ready apartment in Chengdu for <strong>remote workers, creators and digital nomads</strong>. Stay for weeks or months — and experience Chengdu\'s authentic local life at your own pace.', 'This is a private apartment located in Chengdu, China, suitable for <strong>Remote workers, Freelancers and Digital nomads</strong> to stay in Chengdu for a few weeks or days. Experience the authentic local life in Chengdu.')
    .replace(/<span class="expand">.*?<\/span>/, `<span class="expand"><svg class="photo-grid-icon" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${[3,8,13].flatMap(y => [3,8,13].map(x => `<circle cx="${x}" cy="${y}" r="1.5"/>`)).join('')}</svg><span>All photo</span></span>`)
    .replace('<div class="mobile"><a class="nav-book" href="#booking">Book Now <svg class="ico"><use href="#i-arrow"></use></svg></a>', '<div class="mobile">')
    .replace('<nav class="mobile-nav" id="mobileNav"><a href="#apartment">Facilities</a>', '<nav class="mobile-nav" id="mobileNav"><div class="mobile-nav-search"><a class="nav-check mobile-search" id="navCheckMobile" href="#booking" aria-label="Check my stay"><svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg><span>Check my stay</span></a></div><a href="#apartment">Facilities</a>')
    .replace('<a href="#host">About me</a></nav></header>', '<a href="#host">About me</a><div class="mobile-nav-actions"><a class="nav-book" href="#booking">Book Now <svg class="ico"><use href="#i-arrow"></use></svg></a></div></nav></header>')
    .replace(/<div class="datepicker-grid" id="(dp|co)Grid"><\/div>/g, '<div class="datepicker-grid" id="$1Grid"></div><p class="datepicker-note">Minimum 3 nights. The nightly rate adjusts with your length of stay.</p>');

  html = html.replace(
    '<form id="bookingForm"><div class="fields">',
    '<form id="bookingForm"><div class="fields booking-contact-fields"><label class="field"><span class="field-label">Primary guest name</span><input id="primaryGuestName" name="primaryGuestName" type="text" autocomplete="name" maxlength="100" required placeholder="Full name used for the booking"></label><span class="field-error" id="primaryGuestNameError" aria-live="polite"></span><label class="field"><span class="field-label">Payment email</span><input id="bookingEmail" name="bookingEmail" type="email" autocomplete="email" maxlength="254" required placeholder="name@example.com"></label><span class="field-error" id="bookingEmailError" aria-live="polite"></span></div><div class="fields">'
  );
  html = html.replace(
    /<button class="plan-choose" type="button" data-plan>Choose<\/button>/g,
    '<div class="plan-actions"><button class="plan-custom-dates" type="button" data-custom-dates><svg class="ico"><use href="#i-calendar"/></svg>Custom dates</button><button class="plan-choose" type="button" data-plan>Choose</button></div>'
  );
  html = html.replace(
    '<button type="button" class="custom-dates-btn" id="customDatesBtn"><svg class="ico"><use href="#i-calendar"/></svg> Custom dates</button>',
    ''
  );
  html = html.replace(
    'href="mailto:q1b2kbkk@gmail.com?subject=Hello%20KV"',
    'href="mailto:q1b2kbkk@gmail.com"'
  );
  return html + contactQrModal;
}

const BLOCK_PATTERNS = {
  ".hero-copy > p": /(<div class="hero-copy">[\s\S]*?<h1[^>]*>[\s\S]*?<\/h1>\s*<p[^>]*>)([\s\S]*?)(<\/p>)/,
  ".hero-copy h1": /(<div class="hero-copy">[\s\S]*?<h1[^>]*>)([\s\S]*?)(<\/h1>)/,
  ".welcome-copy h2": /(<div class="welcome-copy">[\s\S]*?<h2[^>]*>)([\s\S]*?)(<\/h2>)/,
  ".welcome-description": /(<div class="welcome-description">)([\s\S]*?)(<\/div>)/,
  ".apartment-heading h2": /(<div class="apartment-heading">[\s\S]*?<h2[^>]*>)([\s\S]*?)(<\/h2>)/,
  ".sec03-title": /(<h2 class="sec03-title[^"]*">)([\s\S]*?)(<\/h2>)/,
  ".sec04-title": /(<h2 class="sec04-title[^"]*">)([\s\S]*?)(<\/h2>)/,
  ".sec05-title": /(<h2 class="sec05-title[^"]*">)([\s\S]*?)(<\/h2>)/,
  ".compare-title": /(<h2 class="compare-title[^"]*">)([\s\S]*?)(<\/h2>)/,
  "#faq .faq-grid > div > h2": /(<section id="faq"[\s\S]*?<div class="wrap faq-grid"><div>[\s\S]*?<h2[^>]*>)([\s\S]*?)(<\/h2>)/,
  "#reviews .heading-row h2": /(<section id="reviews"[\s\S]*?<div class="heading-row">[\s\S]*?<h2[^>]*>)([\s\S]*?)(<\/h2>)/,
  "#host .host-grid h2": /(<section id="host"[\s\S]*?<div class="wrap host-grid">[\s\S]*?<h2[^>]*>)([\s\S]*?)(<\/h2>)/,
  ".final-cta h2": /(<section class="final-cta">[\s\S]*?<h2[^>]*>)([\s\S]*?)(<\/h2>)/,
};

function decodeEntities(value) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&#x0*27;|&apos;/gi, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

function escapeText(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttribute(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function dirFor(locale) {
  const data = curatedTranslations[locale] || {};
  return Object.assign({}, i18nData.D[locale] || {}, data.text || {});
}

function blocksFor(locale) {
  const blocks = {};
  for (const [selector, copies] of Object.entries(i18nData.BLOCKS)) {
    if (copies[locale]) blocks[selector] = copies[locale];
  }
  const curated = curatedTranslations[locale]?.blocks || {};
  for (const [selector, copies] of Object.entries(curated)) {
    if (copies[locale]) blocks[selector] = copies[locale];
  }
  return blocks;
}

function translateNodes(html, dict) {
  const parts = html.split(/(<[^>]+>)/);
  for (let i = 0; i < parts.length; i += 2) {
    const raw = parts[i];
    if (!raw || !/[A-Za-z]/.test(raw)) continue;
    const key = decodeEntities(raw).replace(/\s+/g, " ").trim();
    if (!key) continue;
    const translated = dict[key];
    if (!translated) continue;
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    const core = raw.trim();
    parts[i] = lead + escapeText(translated) + trail;
    if (!core) parts[i] = raw;
  }
  return parts.join("");
}

function translateAttributes(html, dict) {
  return html.replace(/(\s)(alt|title|aria-label|placeholder)="([^"]*)"/g, (match, space, name, value) => {
    if (!/[A-Za-z]/.test(value)) return match;
    const key = decodeEntities(value).replace(/\s+/g, " ").trim();
    const translated = dict[key];
    if (!translated) return match;
    return `${space}${name}="${escapeAttribute(translated)}"`;
  });
}

function faqMarkup(dict) {
  const items = [];
  for (let i = 0; i + 1 < faqEnglish.length; i += 2) {
    const question = dict[faqEnglish[i]] || faqEnglish[i];
    const answer = dict[faqEnglish[i + 1]] || faqEnglish[i + 1];
    items.push(`<details${i === 0 ? " open" : ""}><summary>${escapeText(question)}</summary><p>${escapeText(answer)}</p></details>`);
  }
  return items.join("");
}

export function getFaqDictionary(locale) {
  return locale === "en" ? {} : dirFor(locale);
}

const cache = new Map();

export function buildHomeBody(locale = "en") {
  if (cache.has(locale)) return cache.get(locale);
  let html = buildEnglishBody();
  const dict = locale === "en" ? null : dirFor(locale);
  if (dict) {
    const blocks = blocksFor(locale);
    for (const [selector, pattern] of Object.entries(BLOCK_PATTERNS)) {
      const replacement = blocks[selector];
      if (!replacement) continue;
      html = html.replace(pattern, (match, before, original, after) => before + replacement + after);
    }
    html = translateNodes(html, dict);
    html = translateAttributes(html, dict);
  }
  const faq = faqMarkup(dict || {});
  if (faq) {
    html = html.replace(
      /(<div class="faq-list" id="faqList">)(<\/div>)/,
      (match, before, after) => before + faq + after
    );
  }
  cache.set(locale, html);
  return html;
}
