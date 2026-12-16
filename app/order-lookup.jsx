"use client";

import { useEffect, useRef, useState } from "react";

import { localizedCopy } from "./lib/order-copy";

const ORDER_PATTERN = /^KV-[0-9A-F]{20}$/;

function formatDate(value, language) {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language || "en", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || "";
  return `${get("year")}/${get("month")}/${get("day")} ${get("hour")}:${get("minute")}:${get("second")} GMT+8`;
}

export function OrderLookup() {
  const dialogRef = useRef(null);
  const [language, setLanguage] = useState("en");
  const [orderNumber, setOrderNumber] = useState("");
  const [primaryGuestName, setPrimaryGuestName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const copy = localizedCopy(language);

  useEffect(() => {
    const updateLanguage = () => setLanguage(document.documentElement.lang || "en");
    updateLanguage();
    const observer = new MutationObserver(updateLanguage);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function openOrderLookup(event) {
      const trigger = event.target instanceof Element ? event.target.closest("#navCheck, #navCheckMobile") : null;
      if (!trigger) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      document.getElementById("mobileNav")?.classList.remove("open");
      document.getElementById("menu")?.setAttribute("aria-expanded", "false");
      setError("");
      setOrders([]);
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
    }

    document.addEventListener("click", openOrderLookup, true);
    const params = new URLSearchParams(window.location.search);
    const checkoutOrder = (params.get("order") || "").trim().toUpperCase();
    if (ORDER_PATTERN.test(checkoutOrder)) {
      setOrderNumber(checkoutOrder);
      dialogRef.current?.showModal();
      params.delete("order");
      const query = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    }

    return () => document.removeEventListener("click", openOrderLookup, true);
  }, []);

  async function submitLookup(event) {
    event.preventDefault();
    if (!primaryGuestName.trim() && !orderNumber.trim()) {
      setError(copy.proofRequired);
      return;
    }
    setLoading(true);
    setError("");
    setOrders([]);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: orderNumber.trim().toUpperCase(), primaryGuestName: primaryGuestName.trim().replace(/\s+/gu, " "), email: email.trim().toLowerCase() }),
      });
      const payload = await response.json().catch(() => ({}));
      if (response.status === 503 && payload.code === "ORDER_LOOKUP_NOT_CONFIGURED") setError(copy.notConfigured);
      else if (response.status === 404) setError(copy.notFound);
      else if (!response.ok) setError(copy.failed);
      else setOrders(payload.orders || []);
    } catch {
      setError(copy.failed);
    } finally {
      setLoading(false);
    }
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  const status = (value) => copy.statuses[value] || value || "—";

  return (
    <dialog
      className="order-lookup-dialog"
      ref={dialogRef}
      aria-labelledby="order-lookup-title"
      onClick={(event) => { if (event.target === event.currentTarget) closeDialog(); }}
    >
      <div className="order-lookup-panel">
        <button className="order-lookup-close" type="button" onClick={closeDialog} aria-label={copy.close}>×</button>
        <p className="order-lookup-eyebrow">KV’s nest</p>
        <h2 className="order-lookup-title" id="order-lookup-title">{copy.title}</h2>
        <p className="order-lookup-intro">{copy.intro}</p>

        <form className="order-lookup-form" onSubmit={submitLookup}>
          <label className="order-lookup-label" htmlFor="order-lookup-email">{copy.paymentEmail} <span className="order-lookup-required">{copy.required}</span></label>
          <input
            id="order-lookup-email"
            className="order-lookup-input"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder={copy.emailPlaceholder}
            required
            value={email}
            onChange={(event) => { setEmail(event.target.value); setOrders([]); setError(""); }}
          />
          <label className="order-lookup-label" htmlFor="order-lookup-guest-name">{copy.guestName} <span className="order-lookup-required">{copy.required}</span></label>
          <input
            id="order-lookup-guest-name"
            className="order-lookup-input"
            type="text"
            autoComplete="name"
            maxLength={100}
            placeholder={copy.guestNamePlaceholder}
            value={primaryGuestName}
            onChange={(event) => { setPrimaryGuestName(event.target.value); setOrders([]); setError(""); }}
          />
          <label className="order-lookup-label" htmlFor="order-lookup-number">{copy.orderNumber} <span className="order-lookup-optional">{copy.optional}</span></label>
          <input
            id="order-lookup-number"
            className="order-lookup-input"
            autoComplete="off"
            autoCapitalize="characters"
            maxLength={23}
            placeholder={copy.orderPlaceholder}
            pattern="KV-[0-9A-Fa-f]{20}"
            value={orderNumber}
            onChange={(event) => { setOrderNumber(event.target.value.toUpperCase()); setOrders([]); setError(""); }}
          />
          <button className="order-lookup-submit" type="submit" disabled={loading}>
            {loading ? copy.searching : copy.submit}
          </button>
        </form>

        {error ? <p className="order-lookup-error" role="alert">{error}</p> : null}
        {orders.length ? (
          <section className="order-lookup-result" aria-live="polite" aria-label={copy.title}>
            <p className="order-lookup-count">{copy.ordersCount.replace("{count}", String(orders.length))}</p>
            <ul className="order-lookup-list">
              {orders.map((order) => (
                <li className="order-lookup-item" key={order.orderNumber}>
                  <div className="order-lookup-item-head">
                    <span className="order-lookup-reference">{order.orderNumber}</span>
                    <span className={`order-lookup-badge ${order.bookingStatus === "confirmed" || order.bookingStatus === "completed" ? "is-confirmed" : ""}`}>{status(order.bookingStatus)}</span>
                  </div>
                  <dl className="order-lookup-details">
                    <div><dt>{copy.placedAt}</dt><dd>{formatDateTime(order.createdAt)}</dd></div>
                    <div><dt>{copy.checkin}</dt><dd>{formatDate(order.checkin, language)}</dd></div>
                    <div><dt>{copy.checkout}</dt><dd>{formatDate(order.checkout, language)}</dd></div>
                  </dl>
                  <a className="order-lookup-detail-link" href={`/order/success?order=${encodeURIComponent(order.orderNumber)}&lang=${encodeURIComponent(language)}`}>{copy.details}</a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </dialog>
  );
}
