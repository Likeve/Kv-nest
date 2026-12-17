"use client";

import { useEffect, useMemo, useState } from "react";

import { localizedCopy, formatMoney } from "../../../lib/order-copy";
import { bookingMessages } from "../../../lib/booking-messages";

const translations = {
  en: { detail: "Order details", contact: "Contact KV", order: "Order number", payment: "Payment", reservation: "Reservation", checkin: "Check-in", checkout: "Check-out", guests: "Guests", nights: "Nights", total: "Total", paid: "Paid", processing: "Processing", awaiting: "Awaiting host confirmation", loading: "Loading your order…", failed: "We couldn’t load this order. Please use the link from your Stripe receipt or contact KV.", close: "Close", chat: "Chat with KV", wechat: "WeChat", whatsapp: "WhatsApp", email: "Email", today: "Your Chengdu stay starts today — welcome!", subtitle: "Your payment is confirmed. Your order details are ready below.", back: "Back" },
  "zh-CN": { detail: "订单详情", contact: "联系 KV", order: "订单号", payment: "付款状态", reservation: "预订状态", checkin: "入住日期", checkout: "退房日期", guests: "入住人数", nights: "入住晚数", total: "订单金额", paid: "已付款", processing: "处理中", awaiting: "等待房东确认", loading: "正在加载订单…", failed: "暂时无法加载此订单。请使用 Stripe 收据中的链接，或联系 KV。", close: "关闭", chat: "联系 KV", wechat: "微信", whatsapp: "WhatsApp", email: "电子邮件", today: "今天就是成都之约，欢迎你！", subtitle: "付款已确认，订单详情已为你准备好。", back: "返回" },
  "zh-TW": { detail: "訂單詳情", contact: "聯絡 KV", order: "訂單編號", payment: "付款狀態", reservation: "預訂狀態", checkin: "入住日期", checkout: "退房日期", guests: "入住人數", nights: "入住晚數", total: "訂單金額", paid: "已付款", processing: "處理中", awaiting: "等待房東確認", loading: "正在載入訂單…", failed: "暫時無法載入此訂單。請使用 Stripe 收據中的連結，或聯絡 KV。", close: "關閉", chat: "聯絡 KV", wechat: "微信", whatsapp: "WhatsApp", email: "電子郵件", today: "今天就是成都之約，歡迎你！", subtitle: "付款已確認，訂單詳情已為你準備好。", back: "返回" },
  ja: { detail: "注文の詳細", contact: "KVに連絡", order: "注文番号", payment: "支払い状況", reservation: "予約状況", checkin: "チェックイン", checkout: "チェックアウト", guests: "人数", nights: "宿泊数", total: "合計", paid: "支払い済み", processing: "処理中", awaiting: "ホストの確認待ち", loading: "注文を読み込んでいます…", failed: "注文を読み込めませんでした。Stripeの領収書にあるリンクから開き直すか、KVにご連絡ください。", close: "閉じる", chat: "KVに連絡", wechat: "WeChat", whatsapp: "WhatsApp", email: "メール", today: "成都での滞在は今日からです。ようこそ！", subtitle: "お支払いを確認しました。注文の詳細をご覧ください。", back: "戻る" },
  ko: { detail: "주문 상세", contact: "KV에게 문의", order: "주문 번호", payment: "결제 상태", reservation: "예약 상태", checkin: "체크인", checkout: "체크아웃", guests: "인원", nights: "숙박 일수", total: "합계", paid: "결제 완료", processing: "처리 중", awaiting: "호스트 확인 대기", loading: "주문을 불러오는 중…", failed: "주문을 불러오지 못했어요. Stripe 영수증의 링크를 이용하거나 KV에게 문의해 주세요.", close: "닫기", chat: "KV에게 문의", wechat: "WeChat", whatsapp: "WhatsApp", email: "이메일", today: "청두에서의 숙박이 오늘 시작돼요. 환영합니다!", subtitle: "결제가 확인되었습니다. 아래에서 주문 상세를 확인해 주세요.", back: "뒤로" },
  es: { detail: "Detalles del pedido", contact: "Contactar con KV", order: "Número de pedido", payment: "Pago", reservation: "Reserva", checkin: "Entrada", checkout: "Salida", guests: "Huéspedes", nights: "Noches", total: "Total", paid: "Pagado", processing: "En proceso", awaiting: "Pendiente de confirmación", loading: "Cargando tu pedido…", failed: "No pudimos cargar el pedido. Abre el enlace del recibo de Stripe o contacta con KV.", close: "Cerrar", chat: "Contactar con KV", wechat: "WeChat", whatsapp: "WhatsApp", email: "Correo", today: "¡Tu estancia en Chengdu empieza hoy!", subtitle: "El pago está confirmado. Aquí tienes los detalles del pedido.", back: "Volver" },
  fr: { detail: "Détails de la commande", contact: "Contacter KV", order: "Numéro de commande", payment: "Paiement", reservation: "Réservation", checkin: "Arrivée", checkout: "Départ", guests: "Voyageurs", nights: "Nuits", total: "Total", paid: "Payé", processing: "En cours", awaiting: "En attente de confirmation", loading: "Chargement de votre commande…", failed: "Impossible de charger cette commande. Utilisez le lien de votre reçu Stripe ou contactez KV.", close: "Fermer", chat: "Contacter KV", wechat: "WeChat", whatsapp: "WhatsApp", email: "E-mail", today: "Votre séjour à Chengdu commence aujourd’hui !", subtitle: "Votre paiement est confirmé. Voici les détails de votre commande.", back: "Retour" },
};

function getDaysUntil(checkin, timeZone) {
  if (!checkin) return 0;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const dayNumber = (value) => { const [y, m, d] = value.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.max(0, Math.round((dayNumber(checkin) - dayNumber(today)) / 86400000));
}

function stayDate(value, locale) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Shanghai" }).format(new Date(`${value}T12:00:00Z`));
}

export default function OrderConfirmation({ sessionId, orderNumber = "" }) {
  const [locale, setLocale] = useState("en");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(Boolean(sessionId));
  const [contactOpen, setContactOpen] = useState(false);
  const [channel, setChannel] = useState("");
  const confetti = useMemo(() => Array.from({ length: 58 }, (_, i) => {
    const angle = (i * 137.5) * (Math.PI / 180);
    const distance = 130 + (i % 9) * 24;
    return {
      x: `${Math.cos(angle) * distance}px`,
      y: `${Math.sin(angle) * distance}px`,
      delay: `${(i % 8) * 0.025}s`,
      duration: `${1.25 + (i % 5) * 0.12}s`,
      color: ["#b86b55", "#d6a85c", "#72836a", "#e7c99c", "#7d4840"][i % 5],
      rotate: `${(i * 53) % 360}deg`,
    };
  }), []);
  const labels = localizedCopy(locale);
  const copy = bookingMessages(locale);
  const t = { ...(translations[locale] || translations.en), detail: translations[locale]?.detail || labels.details, order: labels.orderNumber,
    payment: labels.payment, reservation: labels.reservation, guests: labels.guests, nights: labels.nights,
    checkin: labels.checkin, checkout: labels.checkout, total: translations[locale]?.total || labels.total, close: labels.close };

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("lang");
    let saved;
    try { saved = localStorage.getItem("kvnest-lang"); } catch {}
    const language = requested || saved || document.documentElement.lang;
    if (localizedCopy(language) !== localizedCopy("en")) setLocale(language);
  }, []);

  useEffect(() => {
    if (!sessionId && !orderNumber) { setError(true); return; }
    const controller = new AbortController();
    let reference = orderNumber;
    let timer;
    let loading = false;
    let first = true;
    let finished = false;
    async function refresh() {
      if (finished || loading || (!first && document.hidden)) return;
      clearTimeout(timer);
      loading = true;
      // After the Stripe return, poll only the stored order, never Stripe.
      const query = reference ? "order=" + encodeURIComponent(reference) : "session_id=" + encodeURIComponent(sessionId);
      try {
        const response = await fetch("/api/order-confirmation?" + query, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error();
        const { order: next } = await response.json();
        if (controller.signal.aborted) return;
        reference = next.orderNumber;
        setOrder((previous) => previous?.paymentStatus === "paid" &&
          ["unpaid", "processing"].includes(next.paymentStatus) ? previous : next);
        finished = !["needs_confirmation", "awaiting_payment"].includes(next.bookingStatus)
          || !["paid", "processing", "unpaid"].includes(next.paymentStatus);
      } catch {
        if (first && !controller.signal.aborted) { setError(true); finished = true; }
      } finally {
        loading = false;
        first = false;
        if (!finished && !controller.signal.aborted) timer = setTimeout(refresh, 15000);
      }
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [sessionId, orderNumber]);
  const showWelcome = welcomeOpen && order?.paymentStatus === "paid";
  useEffect(() => {
    document.body.style.overflow = showWelcome || contactOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [showWelcome, contactOpen]);
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") { if (channel) setChannel(""); else if (contactOpen) setContactOpen(false); else setWelcomeOpen(false); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [channel, contactOpen]);

  const homeHref = locale === "en" ? "/" : `/${locale}`;
  const days = order ? getDaysUntil(order.checkin, order.customerTimeZone || "UTC") : 0;
  const welcomeTitle = locale.startsWith("zh")
    ? (days === 0 ? t.today : `${days}天后，我在成都欢迎你的到来`)
    : (days === 0 ? t.today : `I’ll be welcoming you to Chengdu in ${days} days`);

  return (
    <main className="order-page">
      <header className="order-page-header"><a href={homeHref} className="order-brand">KV’s nest</a><span>CHENGDU · CHINA</span></header>
      {!order && !error ? <p className="order-state">{t.loading}</p> : null}
      {error ? <section className="order-state order-error"><h1>Order unavailable</h1><p>{t.failed}</p><a href={homeHref}>Return to Kv’s nest</a></section> : null}
      {order ? <section className="order-detail-card">
        <p className="order-eyebrow">YOUR STAY IN CHENGDU</p>
        <div className="order-detail-top"><div><h1>{t.detail}</h1><p>{order.primaryGuestName ? `${order.primaryGuestName} · ` : ""}{order.orderNumber}</p></div><span className={`order-status ${order.paymentStatus === "paid" ? "is-paid" : ""}`}>{labels.statuses[order.paymentStatus]}</span></div>
        <div className="order-stay-dates"><div><span>{t.checkin}</span><strong>{stayDate(order.checkin, locale)}</strong></div><span className="order-date-arrow">→</span><div><span>{t.checkout}</span><strong>{stayDate(order.checkout, locale)}</strong></div></div>
        <dl className="order-detail-grid">
          <div><dt>{t.order}</dt><dd>{order.orderNumber}</dd></div><div><dt>{t.reservation}</dt><dd aria-live="polite">{labels.statuses[order.bookingStatus]}</dd></div>
          <div><dt>{t.guests}</dt><dd>{order.guests ?? "—"}</dd></div><div><dt>{t.nights}</dt><dd>{order.nights ?? "—"}</dd></div>
          <div><dt>{t.payment}</dt><dd>{labels.statuses[order.paymentStatus]}</dd></div><div><dt>{t.total}</dt><dd>{formatMoney(order.total, order.currency, locale)}</dd></div>
        </dl>
        {order.paymentStatus === "paid" && ["needs_confirmation", "confirmed"].includes(order.bookingStatus) &&
          <p className="order-detail-note">{order.bookingStatus === "confirmed" ? copy.confirmed : copy.pending}</p>}
      </section> : null}

      {showWelcome ? <div className="welcome-overlay"><div className="welcome-confetti" aria-hidden="true">{confetti.map((p, i) => <i key={i} style={{ "--burst-x": p.x, "--burst-y": p.y, "--delay": p.delay, "--duration": p.duration, "--color": p.color, "--rotate": p.rotate }} />)}</div><section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
        <button className="welcome-close" onClick={() => setWelcomeOpen(false)} aria-label={t.close}>×</button><div className="welcome-spark" aria-hidden="true">✳</div><p className="welcome-kicker">KV’S NEST · CHENGDU</p><h2 id="welcome-title">{welcomeTitle}</h2><p className="welcome-subtitle">{t.subtitle}</p>
        <div className="welcome-actions"><button className="welcome-secondary" onClick={() => setWelcomeOpen(false)}>{t.detail}</button><button className="welcome-primary" onClick={() => setContactOpen(true)}>{t.contact}<span aria-hidden="true">↗</span></button></div>
      </section></div> : null}

      {contactOpen ? <div className="contact-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) { setContactOpen(false); setChannel(""); } }}><section className="contact-modal" role="dialog" aria-modal="true" aria-label={t.chat}>
        <button className="welcome-close" onClick={() => { setContactOpen(false); setChannel(""); }} aria-label={t.close}>×</button><p className="welcome-kicker">KV’S NEST</p><h2>{channel ? t[channel] : t.chat}</h2>
        {channel ? <div className="contact-qr-content"><p>{locale.startsWith("zh") ? `扫描二维码，通过 ${t[channel]} 联系 KV。` : `Scan to connect with KV on ${t[channel]}.`}</p><img src={channel === "wechat" ? "/images/KV_WeChat_QR%201.svg" : "/images/KV_WhatsApp_QR%201.svg"} alt={`${t[channel]} QR code`} /><button className="welcome-secondary" onClick={() => setChannel("")}>{t.back}</button></div> : <div className="contact-options"><button onClick={() => setChannel("wechat")}>{t.wechat}<span>QR</span></button><button onClick={() => setChannel("whatsapp")}>{t.whatsapp}<span>QR</span></button><a href="mailto:q1b2kbkk@gmail.com?subject=Hello%20KV">{t.email}<span>↗</span></a></div>}
      </section></div> : null}
    </main>
  );
}
