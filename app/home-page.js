"use client";

import { useLayoutEffect, useRef } from "react";
import content from "./content.json";
import { heroCover, heroPhotos, heroThumbnails } from "./hero-gallery";
import { welcomeMarkup, initializeWelcome } from "./welcome";
import { apartmentMarkup, initializeApartmentTabs } from "./apartment";
import { initializeEntrance } from "./entrance";
import { initializeSmoothScroll } from "./smooth-scroll";
import { curatedTranslations, stayLineTranslations } from "./localization";
import { BookingTerms } from "./booking-terms/BookingTerms";
import { OrderLookup } from "./order-lookup";
import "./order-lookup.css";

let initialized = false;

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

function initializeContactQr() {
  const modal = document.getElementById("qrModal");
  if (!modal) return;
  const closeButton = document.getElementById("qrClose");
  const backdrop = document.getElementById("qrBackdrop");
  let previousOverflow = "";

  const open = (kind) => {
    modal.querySelectorAll("[data-qr-panel]").forEach((panel) => {
      panel.toggleAttribute("hidden", panel.dataset.qrPanel !== kind);
    });
    previousOverflow = document.body.style.overflow;
    modal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    closeButton?.focus({ preventScroll: true });
  };

  const close = () => {
    modal.setAttribute("hidden", "");
    document.body.style.overflow = previousOverflow;
  };

  document.querySelectorAll(".host-social-links .social-link").forEach((link) => {
    const icon = link.querySelector("use");
    const href = icon?.getAttribute("href") || icon?.getAttribute("xlink:href") || "";
    const kind = href.includes("wechat") ? "wechat" : href.includes("whatsapp") ? "whatsapp" : null;
    if (!kind) return;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      open(kind);
    });
  });

  const dmOptions = [
    ["dmWechat", "wechat"],
    ["dmWhatsapp", "whatsapp"],
  ];
  dmOptions.forEach(([id, kind]) => {
    const option = document.getElementById(id);
    if (!option) return;
    option.addEventListener("click", (event) => {
      event.preventDefault();
      document.getElementById("dmPop")?.setAttribute("hidden", "");
      document.getElementById("dmFab")?.setAttribute("aria-expanded", "false");
      open(kind);
    });
  });

  closeButton?.addEventListener("click", close);
  backdrop?.addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hasAttribute("hidden")) close();
  });
}

function initializeMapProvider() {
  let locale = "";
  try {
    locale = decodeURIComponent(window.location.pathname.split("/")[1] || "");
  } catch {
    locale = "";
  }
  if (locale !== "zh-CN" && locale !== "zh-TW") return;
  const map = document.querySelector("#kv-nest .map");
  const tabs = map?.querySelector(".map-tabs");
  const panes = map?.querySelector(".map-panes");
  if (!tabs || !panes) return;

  const labels = locale === "zh-TW"
    ? { amap: "高德地圖", google: "谷歌地圖" }
    : { amap: "高德地图", google: "谷歌地图" };
  const order = ["amap", "google"];

  for (const name of order) {
    const tab = tabs.querySelector(`[data-map="${name}"]`);
    const pane = panes.querySelector(`[data-map-pane="${name}"]`);
    if (tab) {
      tab.textContent = labels[name];
      tabs.appendChild(tab);
    }
    if (pane) panes.appendChild(pane);
  }

  const first = order[0];
  tabs.querySelectorAll(".map-tab").forEach((tab) => {
    const active = tab.dataset.map === first;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  panes.querySelectorAll(".map-pane").forEach((pane) => {
    pane.classList.toggle("active", pane.dataset.mapPane === first);
  });
}

function initializeDraggableContact() {
  const float = document.querySelector(".dm-float");
  const fab = document.getElementById("dmFab");
  if (!float || !fab) return;
  const mobileQuery = window.matchMedia("(max-width: 760px)");
  const pad = 8;
  let drag = null;
  let suppressClick = false;

  const place = (left, top) => {
    const rect = float.getBoundingClientRect();
    const nextLeft = Math.min(Math.max(left, pad), Math.max(pad, window.innerWidth - rect.width - pad));
    const nextTop = Math.min(Math.max(top, pad), Math.max(pad, window.innerHeight - rect.height - pad));
    float.style.left = `${nextLeft}px`;
    float.style.top = `${nextTop}px`;
    float.style.right = "auto";
    float.style.bottom = "auto";
    float.classList.toggle("dm-below", nextTop < 190);
    float.classList.toggle("dm-left", nextLeft + rect.width < 200);
  };

  const reset = () => {
    float.style.left = "";
    float.style.top = "";
    float.style.right = "";
    float.style.bottom = "";
    float.classList.remove("dm-below", "dm-left", "dm-dragging");
  };

  fab.addEventListener("pointerdown", (event) => {
    if (!mobileQuery.matches || (event.pointerType === "mouse" && event.button !== 0)) return;
    const rect = float.getBoundingClientRect();
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, left: rect.left, top: rect.top, moved: false };
    try { fab.setPointerCapture?.(event.pointerId); } catch {}
  });

  fab.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      float.classList.add("dm-dragging");
    }
    event.preventDefault();
    place(drag.left + dx, drag.top + dy);
  });

  const endDrag = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const moved = drag.moved;
    drag = null;
    float.classList.remove("dm-dragging");
    if (moved) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    }
  };
  fab.addEventListener("pointerup", endDrag);
  fab.addEventListener("pointercancel", endDrag);

  float.addEventListener("click", (event) => {
    if (!suppressClick) return;
    suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  mobileQuery.addEventListener?.("change", () => {
    if (!mobileQuery.matches) reset();
  });

  window.addEventListener("resize", () => {
    if (!mobileQuery.matches || !float.style.left) return;
    place(parseFloat(float.style.left), parseFloat(float.style.top));
  });
}

let heroBody = content.body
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

heroBody = heroBody.replace(
  '<form id="bookingForm"><div class="fields">',
  '<form id="bookingForm"><div class="fields booking-contact-fields"><label class="field"><span class="field-label">Primary guest name</span><input id="primaryGuestName" name="primaryGuestName" type="text" autocomplete="name" maxlength="100" required placeholder="Full name used for the booking"></label><span class="field-error" id="primaryGuestNameError" aria-live="polite"></span><label class="field"><span class="field-label">Payment email</span><input id="bookingEmail" name="bookingEmail" type="email" autocomplete="email" maxlength="254" required placeholder="name@example.com"></label><span class="field-error" id="bookingEmailError" aria-live="polite"></span></div><div class="fields">'
);
heroBody = heroBody.replace(
  /<button class="plan-choose" type="button" data-plan>Choose<\/button>/g,
  '<div class="plan-actions"><button class="plan-custom-dates" type="button" data-custom-dates><svg class="ico"><use href="#i-calendar"/></svg>Custom dates</button><button class="plan-choose" type="button" data-plan>Choose</button></div>'
);
heroBody = heroBody.replace(
  '<button type="button" class="custom-dates-btn" id="customDatesBtn"><svg class="ico"><use href="#i-calendar"/></svg> Custom dates</button>',
  ''
);
heroBody = heroBody.replace(
  'href="mailto:q1b2kbkk@gmail.com?subject=Hello%20KV"',
  'href="mailto:q1b2kbkk@gmail.com"'
);
heroBody += contactQrModal;

function initializePlanCustomDates() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-custom-dates]");
    if (!button) return;
    window.selectedNights = null;
    const modal = document.getElementById("plansModal");
    if (modal && !modal.hasAttribute("hidden")) modal.setAttribute("hidden", "");
    if (typeof window.openDrawer === "function") window.openDrawer();
    setTimeout(() => {
      const trigger = document.getElementById("checkinTrigger");
      if (trigger) trigger.click();
    }, 420);
  });
}

export default function HomePage() {
  const root = useRef(null);

  useLayoutEffect(() => {
    if (!initialized) {
      initialized = true;
      for (const originalSrc of content.scripts) {
        // Make the inline language tables available to our reviewed copy layer.
        let src = originalSrc.includes("var HERO_EN = null;")
          ? originalSrc.replace(
              "var HERO_EN = null;",
              "window.__kvnestDict = D; window.__kvnestBlocks = BLOCKS; var PATH_LOCALE = (function(){ try { var seg = decodeURIComponent(window.location.pathname.split('/')[1] || ''); return LANGS.some(function(l){ return l.code === seg; }) ? seg : 'en'; } catch(e) { return 'en'; } })(); var HERO_EN = null;",
            )
          : originalSrc;
        if (src.includes("function showHero(")) {
          const slides = heroPhotos.map(({ src, ...photo }, index) => ({ ...photo, src, displaySrc: index === 0 ? heroCover : src }));
          src = `const photos = ${JSON.stringify(slides)};\n${src}`;
        }
        if (src.includes("function refreshPrices()")) {
          src = src
            .replace(
              "el.textContent=money(+el.dataset.cny)+' / '+el.dataset.unit",
              "el.textContent=money(+el.dataset.cny)+' / '+((window.__kvnestDict&&window.__kvnestDict[document.documentElement.lang]&&window.__kvnestDict[document.documentElement.lang][el.dataset.unit])||el.dataset.unit)",
            )
            .replace(
              "el.textContent=money(+el.dataset.cny)+'/'+el.dataset.unit",
              "el.textContent=money(+el.dataset.cny)+'/'+((window.__kvnestDict&&window.__kvnestDict[document.documentElement.lang]&&window.__kvnestDict[document.documentElement.lang][el.dataset.unit])||el.dataset.unit)",
            )
            .replace(
              "el.textContent=money(+el.dataset.cnyNightly)+'/night'",
              "el.textContent=money(+el.dataset.cnyNightly)+(window.__kvnestDict&&window.__kvnestDict[document.documentElement.lang]&&window.__kvnestDict[document.documentElement.lang]['/night']||'/night')",
            );
        }
        if (src.includes("function makePicker(cfg)")) {
          src = src
            .replace(
              "var months=['January','February','March','April','May','June','July','August','September','October','November','December'];",
              "function formatMonthLabel(d){return new Intl.DateTimeFormat(document.documentElement.lang||'en',{year:'numeric',month:'long'}).format(d)} function dateLabel(d){return new Intl.DateTimeFormat(document.documentElement.lang||'en',{year:'numeric',month:'long',day:'numeric'}).format(d)}",
            )
            .replace("display.textContent=months[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear();", "display.textContent=dateLabel(d);")
            .replace("monthLabel.textContent=months[viewMonth]+' '+viewYear;", "monthLabel.textContent=formatMonthLabel(new Date(viewYear,viewMonth,1));")
            .replace("if(ci)ci.updateDisplay();if(co)co.updateDisplay();", "window.__refreshDateLabels=function(){if(ci)ci.updateDisplay();if(co)co.updateDisplay();};if(ci)ci.updateDisplay();if(co)co.updateDisplay();");
        }
        if (src.includes("window.__kvnestDict = D;")) {
          // A late API response must never replace reviewed copy with machine output.
          src = src
            .replace(
              "if(x.node.__i18nLang===lang){ x.node.nodeValue = x.node.__i18nOrig.replace(x.key,t); }",
              "if(x.node.__i18nLang===lang && !(D[lang] && D[lang][x.key])){ x.node.nodeValue = x.node.__i18nOrig.replace(x.key,t); }",
            )
            .replace(
              "current = (LANGS.some(function(l){return l.code===lang;}) ? lang : 'en');",
              "current = (LANGS.some(function(l){return l.code===lang;}) ? lang : 'en'); window.__kvnestLang = current;",
            )
            .replace(
              "document.documentElement.lang = current;",
              "document.documentElement.lang = current; window.__kvnestLang = current; if(window.__refreshDateLabels) window.__refreshDateLabels(); document.querySelectorAll('#checkinDisplay, #checkoutDisplay').forEach(function(el){var input=document.getElementById(el.id==='checkinDisplay'?'checkin':'checkout'); if(input&&input.value){var d=new Date(input.value+'T12:00:00'); var formatted=new Intl.DateTimeFormat(current,{year:'numeric',month:'long',day:'numeric'}).format(d); if(el.textContent!==formatted) el.textContent=formatted;}}); if(window.__onRates) window.__onRates();",
            )
            // The URL path is the source of truth for the home page language;
            // ignore saved/geo preferences and geo auto-switching.
            .replace(
              "function init(){\n    build();\n    var saved=null;",
              "function init(){\n    build();\n    if(PATH_LOCALE){ apply(PATH_LOCALE); return; }\n    var saved=null;",
            )
            .replace(
              "function geoLang(cc){\n    if(manual) return;",
              "function geoLang(cc){\n    if(manual || PATH_LOCALE) return;",
            )
            // Language switcher navigates to the locale path (full reload).
            .replace(
              "menu.querySelectorAll('[data-lang]').forEach(function(b){ b.onclick=function(){ setLanguage(b.dataset.lang, true); menu.classList.remove('open'); btn.setAttribute('aria-expanded','false'); }; });",
              "menu.querySelectorAll('[data-lang]').forEach(function(b){ b.onclick=function(){ var l=b.dataset.lang; try{ localStorage.setItem('kvnest-lang', l); }catch(e){} menu.classList.remove('open'); btn.setAttribute('aria-expanded','false'); if(l!==PATH_LOCALE) window.location.assign(l==='en' ? '/' : '/'+l); }; });",
            )
            // On mobile the language switch sits in the header, left of the menu toggle.
            .replace(
              "logo.insertAdjacentElement('afterend', wrap);",
              "var mobileQuery=window.matchMedia('(max-width:760px)'); function placeLang(){ var menuBtn=document.getElementById('menu'); if(mobileQuery.matches&&menuBtn&&menuBtn.parentElement){ menuBtn.parentElement.insertBefore(wrap, menuBtn); } else { logo.insertAdjacentElement('afterend', wrap); } } placeLang(); if(mobileQuery.addEventListener) mobileQuery.addEventListener('change', placeLang); else if(mobileQuery.addListener) mobileQuery.addListener(placeLang);",
            );
        }
        const el = document.createElement("script");
        el.textContent = src;
        document.body.appendChild(el);
      }
      const localeCopy = document.createElement("script");
      localeCopy.textContent = `(() => {
        const patches = ${JSON.stringify(curatedTranslations)};
        const stayLine = ${JSON.stringify(stayLineTranslations)};
        const dict = window.__kvnestDict;
        const blocks = window.__kvnestBlocks;
        if (!dict || !blocks) return;
        for (const [lang, patch] of Object.entries(patches)) {
          dict[lang] = Object.assign(dict[lang] || {}, patch.text || {});
          Object.assign(blocks, Object.fromEntries(Object.entries(patch.blocks || {}).map(([selector, copy]) => [
            selector,
            Object.assign(blocks[selector] || {}, copy),
          ])));
        }
        const formatStayLine = (text, lang) => {
          const templates = stayLine[lang];
          if (!templates) return null;
          const match = /^(\\d+) nights? · accommodation$/.exec(text);
          if (!match) return null;
          const count = Number(match[1]);
          return (count === 1 ? templates.one : templates.other).replace('{n}', String(count));
        };
        const applyStayLine = lang => {
          if (lang === 'en') return;
          const el = document.getElementById('stayLine');
          if (!el) return;
          const node = el.firstChild;
          if (!node || node.nodeType !== Node.TEXT_NODE) return;
          if (node.__i18nOrig === undefined) node.__i18nOrig = node.nodeValue;
          const key = node.__i18nOrig.replace(/\\s+/g, ' ').trim();
          const translated = formatStayLine(key, lang);
          if (!translated) return;
          node.__i18nLang = lang;
          if (node.nodeValue !== translated) node.nodeValue = translated;
        };
        const translateAttributes = (root, lang) => {
          const copy = dict[lang] || {};
          const selector = '[alt], [title], [aria-label], [placeholder]';
          const elements = [];
          if (root.nodeType === Node.ELEMENT_NODE && root.matches(selector)) elements.push(root);
          if (root.querySelectorAll) elements.push(...root.querySelectorAll(selector));
          for (const el of elements) {
            el.__i18nAttrs = el.__i18nAttrs || {};
            for (const name of ['alt', 'title', 'aria-label', 'placeholder']) {
              if (!el.hasAttribute(name)) continue;
              if (el.__i18nAttrs[name] === undefined) el.__i18nAttrs[name] = el.getAttribute(name);
              const original = el.__i18nAttrs[name];
              const key = original.replace(/\\s+/g, ' ').trim();
              el.setAttribute(name, lang !== 'en' && copy[key] ? original.replace(key, copy[key]) : original);
            }
          }
        };
        const applyDateLanguage = lang => {
          for (const [displayId, inputId] of [['checkinDisplay', 'checkin'], ['checkoutDisplay', 'checkout']]) {
            const display = document.getElementById(displayId);
            const input = document.getElementById(inputId);
            if (!display || !input || !input.value) continue;
            const date = new Date(input.value + 'T12:00:00');
            const formatted = new Intl.DateTimeFormat(lang || 'en', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
            if (display.textContent !== formatted) display.textContent = formatted;
          }
        };
        const applyAllAttributes = () => translateAttributes(document.getElementById('kv-nest') || document.body, document.documentElement.lang || 'en');
        if (window.__applyLang) window.__applyLang();
        applyAllAttributes();
        applyStayLine(document.documentElement.lang || 'en');
        const observer = new MutationObserver(records => {
          const lang = document.documentElement.lang || 'en';
          const dict = window.__kvnestDict && window.__kvnestDict[lang];
          const visit = node => {
            if (node.nodeType === Node.TEXT_NODE) {
              if (node.__i18nOrig === undefined) node.__i18nOrig = node.nodeValue;
              const original = node.__i18nOrig;
              const key = original.replace(/\\s+/g, ' ').trim();
              if (lang === 'en') node.nodeValue = original;
              else if (dict && dict[key]) node.nodeValue = original.replace(key, dict[key]);
              else {
                const rendered = formatStayLine(key, lang);
                if (rendered) node.nodeValue = rendered;
              }
              return;
            }
            for (const child of node.childNodes || []) visit(child);
          };
          for (const record of records) {
            for (const node of record.addedNodes) {
              visit(node);
              if (node.nodeType === Node.ELEMENT_NODE) translateAttributes(node, lang);
            }
          }
          applyDateLanguage(lang);
        });
        observer.observe(document.getElementById('kv-nest'), { childList: true, subtree: true, characterData: true });
        const reapply = window.__applyLang;
        window.__applyLang = function() { reapply(); applyAllAttributes(); applyDateLanguage(document.documentElement.lang); applyStayLine(document.documentElement.lang || 'en'); };
      })();`;
      document.body.appendChild(localeCopy);
      initializeMapProvider();
      initializeApartmentTabs();
      initializeContactQr();
      initializePlanCustomDates();
      initializeDraggableContact();
      initializeWelcome(root.current);
      initializeSmoothScroll();
    }
    return initializeEntrance(root.current);
  }, []);

  return (
    <>
      <div id="kv-nest" ref={root} dangerouslySetInnerHTML={{ __html: heroBody }} />
      <OrderLookup />
      <BookingTerms />
    </>
  );
}
