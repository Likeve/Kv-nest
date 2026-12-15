"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { allAccepted, CONSENTS, TERMS_VERSION } from "../lib/booking-consent";
import en from "./en.json";
import zhCN from "./zh-CN.json";
import zhTW from "./zh-TW.json";
import ja from "./ja.json";
import ko from "./ko.json";
import th from "./th.json";
import ms from "./ms.json";
import vi from "./vi.json";
import es from "./es.json";
import fr from "./fr.json";
import "./terms.css";

const copies = { en, "zh-CN": zhCN, "zh-TW": zhTW, ja, ko, th, ms, vi, es, fr };
const rates = ["100%", "70%", "50%", "25%"];
const phones = ["110", "119", "120"];

function TermsBlock({ block }) {
  if (typeof block === "string") return <p>{block}</p>;
  if (Array.isArray(block)) {
    return <ul>{block.map((item) => <li key={item}>{item}</li>)}</ul>;
  }
  if (block.times) {
    return (
      <table className="terms-refunds">
        <thead><tr><th scope="col">{block.when}</th><th scope="col">{block.rate}</th></tr></thead>
        <tbody>
          {block.times.map((time, i) => (
            <tr key={time}><th scope="row">{time}</th><td>{rates[i]}</td></tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <div className="terms-phones">
      <strong>{block.label}</strong>
      <dl>{block.phones.map((name, i) => (
        <div key={name}><dt>{name}</dt><dd>{phones[i]}</dd></div>
      ))}</dl>
    </div>
  );
}

function getBooking() {
  // The drawer's pricing and rental quantities live in the original page script.
  const { updatePrice, services, counts } = window.__kvnestBooking;
  const quote = updatePrice();
  if (!quote.valid) return null;
  const value = (id) => document.getElementById(id).value.trim();
  const name = value("primaryGuestName");
  const email = value("bookingEmail");
  const errors = {
    primaryGuestName: !name ? "Please enter your primary guest name to continue."
      : name.length < 2 || !/^[\p{L}\p{M} ]+$/u.test(name) ? "Please enter a valid primary guest name (letters only, no numbers or symbols)." : "",
    bookingEmail: !email ? "Please enter your payment email to continue."
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Please enter a valid payment email address." : "",
  };
  for (const [id, message] of Object.entries(errors)) {
    document.getElementById(id + "Error").textContent = message;
  }
  const invalid = Object.keys(errors).find((id) => errors[id]);
  if (invalid) {
    document.getElementById(invalid).focus();
    return null;
  }
  const convert = window.convertCNY || ((amount) => amount);
  return {
    primaryGuestName: name, email,
    customerTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    checkin: value("checkin"), checkout: value("checkout"), guests: value("guests") || "1",
    currency: window.currencyCode?.() || "CNY",
    nights: quote.n, base: convert(quote.base), extras: convert(quote.extras),
    services: services.filter(({ id }) => counts[id] > 0)
      .map(({ id, name, price, unit }) => ({ name, price: convert(price), unit, count: counts[id] })),
  };
}

export function BookingTerms() {
  const [review, setReview] = useState(null);
  useEffect(() => {
    const form = document.getElementById("bookingForm");
    function reviewBooking(event) {
      event.preventDefault();
      const booking = getBooking();
      if (!booking) return;
      const lang = document.documentElement.lang;
      setReview({ booking, lang: copies[lang] ? lang : "en" });
    }
    function clearError({ target }) {
      if (target.id === "bookingEmail" || target.id === "primaryGuestName") {
        document.getElementById(target.id + "Error").textContent = "";
      }
    }
    form.addEventListener("submit", reviewBooking);
    form.addEventListener("input", clearError);
    return () => {
      form.removeEventListener("submit", reviewBooking);
      form.removeEventListener("input", clearError);
    };
  }, []);

  return review && <ReviewDialog {...review} onClose={() => setReview(null)} />;
}

function ReviewDialog({ booking, lang, onClose }) {
  const dialog = useRef(null);
  const content = useRef(null);
  const copy = copies[lang];
  const bilingual = lang.startsWith("zh");
  const [acceptances, setAcceptances] = useState({});
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const count = CONSENTS.filter((key) => acceptances[key]).length;

  useLayoutEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    content.current.focus({ preventScroll: true });
    const resetOnReturn = (event) => {
      if (event.persisted) modal.close();
    };
    window.addEventListener("pageshow", resetOnReturn);
    return () => window.removeEventListener("pageshow", resetOnReturn);
  }, []);

  function jump(id) {
    const target = document.getElementById(id);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }

  async function checkout(event) {
    event.preventDefault();
    if (pending || !allAccepted(acceptances)) return;
    setFailed(false);
    setPending(true);
    try {
      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...booking, locale: lang, termsVersion: TERMS_VERSION, acceptances }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error("Checkout unavailable");
      window.location.assign(data.url);
    } catch {
      setPending(false);
      setFailed(true);
    }
  }

  return (
    <dialog id="termsModal" className="booking-terms" ref={dialog} lang={lang}
      aria-labelledby="termsTitle" onClose={onClose}
      onCancel={(event) => { if (pending) event.preventDefault(); }}
      onClick={(event) => { if (!pending && event.target === event.currentTarget) dialog.current.close(); }}>
      <form onSubmit={checkout}>
        <header>
          <button id="termsClose" type="button" disabled={pending} aria-label={copy.close}
            onClick={() => dialog.current.close()}>×</button>
          <h2 id="termsTitle">{copy.title}</h2>
          {bilingual && <small lang="en">{en.title}</small>}
          <div className="terms-jumps">
            {[0, 9].map((i) => (
              <button key={i} type="button" onClick={() => jump("rule-" + i)}>
                {copy.sections[i].heading}
              </button>
            ))}
          </div>
        </header>
        <div className="terms-body" ref={content} tabIndex={0} role="region" aria-labelledby="termsTitle">
          <p>{copy.intro}</p>
          {copy.sections.map(({ heading, blocks }, i) => (
            <section key={heading} id={"rule-" + i} tabIndex={-1}>
              <h3>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {heading}
                {bilingual && <small lang="en">{en.sections[i].heading}</small>}
              </h3>
              {blocks.map((block, j) => <TermsBlock key={j} block={block} />)}
            </section>
          ))}
          <fieldset id="bookingChecks" tabIndex={-1} disabled={pending}>
            <legend>{copy.before}</legend>
            <p>{copy.instructions}</p>
            {CONSENTS.map((key) => (
              <label className="terms-check" key={key}>
                <input type="checkbox" name={key} required checked={!!acceptances[key]}
                  onChange={(e) => setAcceptances({ ...acceptances, [key]: e.target.checked })} />
                <span>{copy.checks[key].split("**").map((part, i) =>
                  i % 2 ? <strong key={i}>{part}</strong> : part)}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <footer>
          {failed && <p role="alert">{copy.error}</p>}
          <button className="terms-progress" type="button" onClick={() => jump("bookingChecks")}>
            {copy.before} <span aria-live="polite">{count} / {CONSENTS.length}</span>
          </button>
          <button id="termsNext" type="submit" disabled={pending || !allAccepted(acceptances)}>
            {pending ? copy.pending : copy.pay}
            {!pending && <svg className="ico" aria-hidden="true"><use href="#i-arrow" /></svg>}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
