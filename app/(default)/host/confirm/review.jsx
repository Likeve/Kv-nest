"use client";

import { useEffect, useState } from "react";
import { formatMoney } from "../../../lib/order-copy";

async function requestReview(action, signal) {
  const response = await fetch("/api/host-confirmation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, token: window.location.hash.slice(1) }),
    signal,
  });
  if ([400, 410].includes(response.status)) return { state: "unavailable" };
  if (!response.ok) throw new Error();
  const { order } = await response.json();
  return { state: order.booking_status, order };
}

export default function HostReview() {
  const [{ state, order }, setReview] = useState({ state: "loading" });
  useEffect(() => {
    if (!window.location.hash) {
      setReview({ state: "unavailable" });
      return;
    }
    const controller = new AbortController();
    requestReview("preview", controller.signal).then(setReview).catch(() => {
      if (!controller.signal.aborted) setReview({ state: "error" });
    });
    return () => controller.abort();
  }, []);

  async function confirm() {
    setReview({ state: "saving", order });
    try {
      const result = await requestReview("confirm");
      setReview(result);
      window.history.replaceState(null, "", window.location.pathname);
    } catch {
      setReview({ state: "error" });
    }
  }

  const done = state === "confirmed";
  const titles = {
    loading: "正在读取预订…", needs_confirmation: "请核对预订", saving: "正在确认…",
    confirmed: "预订已确认", unavailable: "此链接已失效", error: "暂时无法读取订单",
  };
  return (
    <main className="order-page host-review" lang="zh-CN">
      <section className="order-detail-card" aria-live="polite">
        <p className="order-eyebrow">KV’S NEST · CHENGDU</p>
        <div className="order-detail-top">
          <h1>{titles[state]}</h1>
          {order && <span className="order-status is-paid">{order.stripe_mode === "test" ? "测试订单" : "已付款"}</span>}
        </div>
        {order && <>
          <div className="order-stay-dates">
            <div><span>入住</span><strong>{order.checkin_date}</strong></div>
            <span className="order-date-arrow">→</span>
            <div><span>退房</span><strong>{order.checkout_date}</strong></div>
          </div>
          <dl className="order-detail-grid">
            <div><dt>主要入住人</dt><dd>{order.primary_guest_name}</dd></div>
            <div><dt>入住安排</dt><dd>{order.guest_count} 人 · {order.nights} 晚</dd></div>
            <div><dt>实付金额</dt><dd>{formatMoney(order.amount_total, order.currency, "zh-CN")}</dd></div>
            <div><dt>订单号</dt><dd>{order.order_number}</dd></div>
          </dl>
          <p className="order-detail-note">{done ? "住客现在可以在订单详情中看到「已确认」。" : "请先核对房源和日期。确认后，住客的预订状态将更新为「已确认」。"}</p>
          {!done && <button disabled={state === "saving"} onClick={confirm}>{order.stripe_mode === "test" ? "确认测试预订" : "确认预订"}</button>}
        </>}
        {state === "unavailable" && <p>订单可能已处理、已退款，或链接已过期。请在 Supabase 的 orders 表中核对订单状态。</p>}
        {state === "error" && <><p>请重新加载，核对当前状态。</p><button onClick={() => window.location.reload()}>重新加载</button></>}
      </section>
    </main>
  );
}
