# Kv-nest

A multilingual Next.js site for Kv’s nest in Chengdu.

## Order lookup setup

1. Apply all SQL migrations in `supabase/migrations/` to the Supabase project, in filename order.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server. Keep the service-role key private; never expose it through a `NEXT_PUBLIC_` variable.
3. In Stripe, create webhook endpoints for both Test and Live modes at `https://<your-domain>/api/stripe-webhook`. Subscribe each endpoint to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, and `charge.refunded`.
4. Set their signing secrets in Vercel Production as `STRIPE_WEBHOOK_SECRET_TEST` and `STRIPE_WEBHOOK_SECRET_LIVE`. The legacy `STRIPE_WEBHOOK_SECRET` remains a fallback for a single endpoint. The webhook accepts both mode-specific secrets and records `stripe_mode` as `test` or `live` in Supabase.

The navigation search icon opens the order lookup. Customers enter their payment email and either the primary guest name or the order number. If all three are entered, all three must match; no email verification code is sent. The checkout form collects the primary guest name and payment email, and pre-fills the Stripe checkout email. Order timestamps remain absolute instants; Supabase sessions display them in Asia/Shanghai, while the order lookup displays the placed time in the customer’s time zone captured during checkout. Payment status is synced from Stripe webhooks; reservation confirmation remains a separate host-confirmed status.

## Google Search Console and Analytics

- Add `NEXT_PUBLIC_GA_ID` in Vercel Production with the GA4 measurement ID (`G-...`). Page views are tracked on client-side navigation. Analytics page URLs intentionally omit query strings so checkout session IDs and other query data are never sent to Google.
- In Google Search Console, add the `https://kvnest.vercel.app/` URL-prefix property. Copy its HTML tag verification token (the value of `content`, not the full tag) into the Vercel Production variable `GOOGLE_SITE_VERIFICATION`.
- Redeploy after setting either variable. Then complete verification in Search Console and submit `https://kvnest.vercel.app/sitemap.xml` under Sitemaps. The sitemap lists the public homepage; robots.txt keeps API endpoints and order confirmation URLs out of search indexing.

## 付款通知与房东确认

1. 在 Supabase → SQL Editor 中运行 [新增迁移](supabase/migrations/20261215000500_booking_notifications.sql)（已有 orders 表且之前迁移均已执行时，仅需这一份）。先执行迁移再部署代码。
2. 在 [Resend Domains](https://resend.com/domains) 添加 `kvnest.life`，按面板提供的记录在域名 DNS 服务商处验证发信域名。建议关闭点击追踪，以保留房东确认链接中的私密片段。然后在 [API Keys](https://resend.com/api-keys) 创建仅发信的密钥。
3. 在 Vercel → 项目 → Settings → Environment Variables 设置以下服务端变量，选择 Production，部署新代码。不要加 NEXT_PUBLIC_ 前缀。本地调试时写到 .env.local 并重启服务。

| 变量 | 值 |
| --- | --- |
| RESEND_API_KEY | Resend 的发送密钥 |
| BOOKING_FROM_EMAIL | KV’s Nest <bookings@kvnest.life>（必须与验证过的发信域名匹配） |
| BOOKING_HOST_EMAIL | 你实际收件的个人邮箱 |
| BOOKING_TEST_GUEST_EMAIL | 可选。测试模式的住客邮件仅寄到此地址，留空则寄到房东邮箱 |
| BOOKING_SITE_URL | 可选。默认 https://www.kvnest.life ，本地可用 http://localhost:3000 |

4. 在 [Stripe Webhooks](https://dashboard.stripe.com/webhooks) 核对 Test 和 Live 的目标地址 `https://www.kvnest.life/api/stripe-webhook`，订阅前文所列事件。用测试付款验证：两封 [TEST] 通知、打开房东专属链接、核对日期、点击「确认测试预订」，住客详情应在约 15 秒内更新。正式订单发往 Stripe 的实际付款邮箱。
5. 在 Supabase 的 orders 核对 `guest_email_sent_at`、`host_email_sent_at`（Resend 接受请求的时间，实际送达请看 Resend 日志）及 `confirmed_at`。发信失败时订单已保存，Webhook 返回错误，让 Stripe 重试；修复配置后也可在 Stripe 重新发送该订单的付款成功事件。已记录发送时间的邮件不会重复发送。

仅向房东发送一次性确认链接，有效期从数据库记录付款起算 7 天。不要转发链接。若过期，在 Supabase 核对订单号、房态、付款和退款状态后，仅将已付款且待确认的对应行的 booking_status 改为 confirmed，数据库会自动记录确认时间。住客订单页会自动更新。确认不会再次扣款。

本地回归：Node.js 22.18+ 执行 `node --test tests/booking-mail.test.mjs`。使用模拟服务验证部分发信失败、重试、收件人隔离及确认流程，不会发送真实邮件。
