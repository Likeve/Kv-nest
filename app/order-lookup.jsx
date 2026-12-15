"use client";

import { useEffect, useRef, useState } from "react";

const COPY = {
  en: {
    title: "Find your booking",
    intro: "Enter your payment email and either the primary guest’s name or the order number. No email code is needed.",
    guestName: "Primary guest name",
    guestNamePlaceholder: "Name used for the booking",
    orderNumber: "Order number",
    orderPlaceholder: "KV- followed by 20 characters",
    paymentEmail: "Payment email",
    emailPlaceholder: "name@example.com",
    submit: "Find my booking",
    searching: "Looking up your booking…",
    close: "Close",
    notFound: "We couldn’t find a booking with those details. Check the guest name, order number, and payment email and try again.",
    proofRequired: "Enter your payment email and either the primary guest’s name or the order number.",
    notConfigured: "Online order lookup is being set up. Please contact KV for help with your booking.",
    failed: "We couldn’t look up your booking just now. Please try again in a moment.",
    payment: "Payment",
    reservation: "Reservation",
    checkin: "Check-in",
    checkout: "Check-out",
    guests: "Guests",
    nights: "Nights",
    total: "Total paid",
    email: "Payment email",
    placedAt: "Order placed",
    ordersCount: "{count} of your bookings",
    details: "Details",
    statuses: { unpaid: "Awaiting payment", processing: "Processing", paid: "Paid", failed: "Payment failed", expired: "Expired", refunded: "Refunded", partially_refunded: "Partially refunded", awaiting_payment: "Awaiting payment", needs_confirmation: "Awaiting host confirmation", confirmed: "Confirmed", cancelled: "Cancelled", completed: "Completed" },
  },
  "zh-CN": {
    title: "查询订单",
    intro: "请输入付款邮箱，以及主要入住人姓名或订单号。无需邮箱验证码。",
    guestName: "主要入住人姓名",
    guestNamePlaceholder: "预订时填写的姓名",
    orderNumber: "订单号",
    orderPlaceholder: "KV- 开头的 20 位字符",
    paymentEmail: "付款邮箱",
    emailPlaceholder: "name@example.com",
    submit: "查询订单",
    searching: "正在查询…",
    close: "关闭",
    notFound: "没有找到匹配的订单。请核对入住人姓名、订单号和付款邮箱后重试。",
    proofRequired: "请输入付款邮箱，并填写主要入住人姓名或订单号。",
    notConfigured: "订单查询功能正在配置中。如需查询，请直接联系 KV。",
    failed: "暂时无法查询订单，请稍后再试。",
    payment: "付款状态",
    reservation: "预订状态",
    checkin: "入住日期",
    checkout: "退房日期",
    guests: "入住人数",
    nights: "入住晚数",
    total: "实付金额",
    email: "付款邮箱",
    placedAt: "下单时间",
    ordersCount: "{count} 个您的订单",
    details: "详情",
    statuses: { unpaid: "待付款", processing: "处理中", paid: "已付款", failed: "付款失败", expired: "已过期", refunded: "已退款", partially_refunded: "部分退款", awaiting_payment: "待付款", needs_confirmation: "待房东确认", confirmed: "已确认", cancelled: "已取消", completed: "已完成" },
  },
  "zh-TW": {
    title: "查詢訂單",
    intro: "請輸入付款電子郵件，以及主要入住人姓名或訂單編號。無需電子郵件驗證碼。",
    guestName: "主要入住人姓名",
    guestNamePlaceholder: "預訂時填寫的姓名",
    orderNumber: "訂單編號",
    orderPlaceholder: "以 KV- 開頭的 20 個字元",
    paymentEmail: "付款電子郵件",
    emailPlaceholder: "name@example.com",
    submit: "查詢訂單",
    searching: "正在查詢…",
    close: "關閉",
    notFound: "找不到符合資料的訂單。請確認入住人姓名、訂單編號和付款電子郵件後再試一次。",
    proofRequired: "請輸入付款電子郵件，並填寫主要入住人姓名或訂單編號。",
    notConfigured: "訂單查詢功能正在設定中。如需協助，請直接聯絡 KV。",
    failed: "目前無法查詢訂單，請稍後再試。",
    payment: "付款狀態",
    reservation: "預訂狀態",
    checkin: "入住日期",
    checkout: "退房日期",
    guests: "入住人數",
    nights: "入住晚數",
    total: "實付金額",
    email: "付款電子郵件",
    placedAt: "下單時間",
    ordersCount: "{count} 個您的訂單",
    details: "詳情",
    statuses: { unpaid: "待付款", processing: "處理中", paid: "已付款", failed: "付款失敗", expired: "已逾期", refunded: "已退款", partially_refunded: "部分退款", awaiting_payment: "待付款", needs_confirmation: "待房東確認", confirmed: "已確認", cancelled: "已取消", completed: "已完成" },
  },
  ja: {
    title: "予約を確認",
    intro: "お支払い時のメールアドレスに加えて、代表宿泊者名または注文番号を入力してください。メール認証コードは不要です。",
    guestName: "代表宿泊者名",
    guestNamePlaceholder: "予約時に登録した氏名",
    orderNumber: "注文番号",
    orderPlaceholder: "KV- から始まる20文字",
    paymentEmail: "お支払い時のメールアドレス",
    emailPlaceholder: "name@example.com",
    submit: "予約を検索",
    searching: "予約を確認しています…",
    close: "閉じる",
    notFound: "該当する予約が見つかりません。宿泊者名、注文番号、メールアドレスをご確認のうえ、もう一度お試しください。",
    proofRequired: "メールアドレスと、代表宿泊者名または注文番号を入力してください。",
    notConfigured: "予約検索を準備中です。お急ぎの場合はKVまでお問い合わせください。",
    failed: "ただいま予約を確認できません。少し待ってからもう一度お試しください。",
    payment: "お支払い状況",
    reservation: "予約状況",
    checkin: "チェックイン",
    checkout: "チェックアウト",
    guests: "人数",
    nights: "宿泊数",
    total: "お支払い金額",
    email: "お支払い時のメール",
    placedAt: "注文日時",
    ordersCount: "あなたの予約 {count} 件",
    details: "詳細",
    statuses: { unpaid: "お支払い待ち", processing: "処理中", paid: "支払い済み", failed: "支払い失敗", expired: "期限切れ", refunded: "返金済み", partially_refunded: "一部返金済み", awaiting_payment: "お支払い待ち", needs_confirmation: "ホストの確認待ち", confirmed: "予約確定", cancelled: "キャンセル済み", completed: "完了" },
  },
  ko: {
    title: "예약 조회",
    intro: "결제 이메일과 대표 투숙객 이름 또는 주문 번호를 입력해 주세요. 이메일 인증 코드는 필요하지 않아요.",
    guestName: "대표 투숙객 이름",
    guestNamePlaceholder: "예약에 사용한 이름",
    orderNumber: "주문 번호",
    orderPlaceholder: "KV-로 시작하는 20자 코드",
    paymentEmail: "결제 이메일",
    emailPlaceholder: "name@example.com",
    submit: "예약 조회하기",
    searching: "예약을 확인하고 있어요…",
    close: "닫기",
    notFound: "일치하는 예약을 찾을 수 없습니다. 투숙객 이름, 주문 번호, 결제 이메일을 확인한 뒤 다시 시도해 주세요.",
    proofRequired: "결제 이메일과 대표 투숙객 이름 또는 주문 번호를 입력해 주세요.",
    notConfigured: "온라인 예약 조회를 준비 중입니다. 예약 확인이 필요하면 KV에게 문의해 주세요.",
    failed: "지금은 예약을 조회할 수 없습니다. 잠시 후 다시 시도해 주세요.",
    payment: "결제 상태",
    reservation: "예약 상태",
    checkin: "체크인",
    checkout: "체크아웃",
    guests: "인원",
    nights: "숙박 일수",
    total: "결제 금액",
    email: "결제 이메일",
    placedAt: "주문 시각",
    ordersCount: "내 예약 {count}건",
    details: "상세",
    statuses: { unpaid: "결제 대기", processing: "처리 중", paid: "결제 완료", failed: "결제 실패", expired: "만료됨", refunded: "환불 완료", partially_refunded: "일부 환불", awaiting_payment: "결제 대기", needs_confirmation: "호스트 확인 대기", confirmed: "예약 확정", cancelled: "취소됨", completed: "완료" },
  },
  th: {
    title: "ค้นหาการจอง",
    intro: "กรอกอีเมลที่ใช้ชำระเงิน พร้อมชื่อผู้เข้าพักหลักหรือหมายเลขคำสั่งซื้อ ไม่ต้องใช้รหัสยืนยันทางอีเมล",
    guestName: "ชื่อผู้เข้าพักหลัก",
    guestNamePlaceholder: "ชื่อที่ใช้ในการจอง",
    orderNumber: "หมายเลขคำสั่งซื้อ",
    orderPlaceholder: "รหัส 20 ตัวที่ขึ้นต้นด้วย KV-",
    paymentEmail: "อีเมลที่ใช้ชำระเงิน",
    emailPlaceholder: "name@example.com",
    submit: "ค้นหาการจอง",
    searching: "กำลังค้นหาการจอง…",
    close: "ปิด",
    notFound: "ไม่พบรายการจองนี้ โปรดตรวจสอบชื่อผู้เข้าพัก หมายเลขคำสั่งซื้อ และอีเมล แล้วลองอีกครั้ง",
    proofRequired: "กรอกอีเมลที่ใช้ชำระเงิน พร้อมชื่อผู้เข้าพักหลักหรือหมายเลขคำสั่งซื้อ",
    notConfigured: "ระบบค้นหาการจองออนไลน์กำลังตั้งค่า หากต้องการความช่วยเหลือ โปรดติดต่อ KV",
    failed: "ขณะนี้ยังค้นหารายการจองไม่ได้ โปรดลองอีกครั้งในภายหลัง",
    payment: "สถานะการชำระเงิน",
    reservation: "สถานะการจอง",
    checkin: "เช็กอิน",
    checkout: "เช็กเอาต์",
    guests: "จำนวนผู้เข้าพัก",
    nights: "จำนวนคืน",
    total: "ยอดชำระแล้ว",
    email: "อีเมลที่ใช้ชำระเงิน",
    placedAt: "เวลาสั่งจอง",
    ordersCount: "การจองของคุณ {count} รายการ",
    details: "รายละเอียด",
    statuses: { unpaid: "รอชำระเงิน", processing: "กำลังดำเนินการ", paid: "ชำระแล้ว", failed: "ชำระเงินไม่สำเร็จ", expired: "หมดอายุ", refunded: "คืนเงินแล้ว", partially_refunded: "คืนเงินบางส่วน", awaiting_payment: "รอชำระเงิน", needs_confirmation: "รอที่พักยืนยัน", confirmed: "ยืนยันแล้ว", cancelled: "ยกเลิกแล้ว", completed: "เสร็จสิ้น" },
  },
  ms: {
    title: "Semak tempahan",
    intro: "Masukkan e-mel pembayaran dan sama ada nama tetamu utama atau nombor pesanan. Kod pengesahan e-mel tidak diperlukan.",
    guestName: "Nama tetamu utama",
    guestNamePlaceholder: "Nama yang digunakan untuk tempahan",
    orderNumber: "Nombor pesanan",
    orderPlaceholder: "Kod 20 aksara bermula dengan KV-",
    paymentEmail: "E-mel pembayaran",
    emailPlaceholder: "name@example.com",
    submit: "Cari tempahan",
    searching: "Sedang menyemak tempahan…",
    close: "Tutup",
    notFound: "Tempahan tidak ditemui. Semak nama tetamu, nombor pesanan dan e-mel pembayaran, kemudian cuba lagi.",
    proofRequired: "Masukkan e-mel pembayaran dan sama ada nama tetamu utama atau nombor pesanan.",
    notConfigured: "Semakan tempahan dalam talian sedang disediakan. Hubungi KV jika anda perlukan bantuan.",
    failed: "Tempahan tidak dapat disemak sekarang. Cuba sebentar lagi.",
    payment: "Status bayaran",
    reservation: "Status tempahan",
    checkin: "Daftar masuk",
    checkout: "Daftar keluar",
    guests: "Tetamu",
    nights: "Malam",
    total: "Jumlah dibayar",
    email: "E-mel pembayaran",
    placedAt: "Masa tempahan",
    ordersCount: "{count} tempahan anda",
    details: "Butiran",
    statuses: { unpaid: "Menunggu bayaran", processing: "Sedang diproses", paid: "Dibayar", failed: "Bayaran gagal", expired: "Tamat tempoh", refunded: "Dikembalikan", partially_refunded: "Dikembalikan sebahagian", awaiting_payment: "Menunggu bayaran", needs_confirmation: "Menunggu pengesahan hos", confirmed: "Disahkan", cancelled: "Dibatalkan", completed: "Selesai" },
  },
  vi: {
    title: "Tra cứu đặt phòng",
    intro: "Nhập email thanh toán cùng với họ tên người lưu trú chính hoặc mã đơn hàng. Bạn không cần mã xác minh qua email.",
    guestName: "Họ tên người lưu trú chính",
    guestNamePlaceholder: "Họ tên dùng khi đặt phòng",
    orderNumber: "Mã đơn hàng",
    orderPlaceholder: "Mã 20 ký tự bắt đầu bằng KV-",
    paymentEmail: "Email thanh toán",
    emailPlaceholder: "name@example.com",
    submit: "Tra cứu đặt phòng",
    searching: "Đang tìm đơn hàng…",
    close: "Đóng",
    notFound: "Không tìm thấy đơn phù hợp. Hãy kiểm tra họ tên khách, mã đơn hàng và email thanh toán rồi thử lại.",
    proofRequired: "Nhập email thanh toán cùng với họ tên người lưu trú chính hoặc mã đơn hàng.",
    notConfigured: "Chức năng tra cứu đơn hàng đang được thiết lập. Nếu cần hỗ trợ, hãy liên hệ KV.",
    failed: "Hiện chưa thể tra cứu đơn hàng. Vui lòng thử lại sau ít phút.",
    payment: "Trạng thái thanh toán",
    reservation: "Trạng thái đặt phòng",
    checkin: "Nhận phòng",
    checkout: "Trả phòng",
    guests: "Số khách",
    nights: "Số đêm",
    total: "Tổng đã thanh toán",
    email: "Email thanh toán",
    placedAt: "Thời gian đặt",
    ordersCount: "{count} đơn đặt phòng của bạn",
    details: "Chi tiết",
    statuses: { unpaid: "Chờ thanh toán", processing: "Đang xử lý", paid: "Đã thanh toán", failed: "Thanh toán thất bại", expired: "Đã hết hạn", refunded: "Đã hoàn tiền", partially_refunded: "Đã hoàn tiền một phần", awaiting_payment: "Chờ thanh toán", needs_confirmation: "Chờ chủ nhà xác nhận", confirmed: "Đã xác nhận", cancelled: "Đã hủy", completed: "Hoàn tất" },
  },
  es: {
    title: "Consultar reserva",
    intro: "Introduce el correo del pago y el nombre del huésped principal o el número de pedido. No necesitas un código por correo.",
    guestName: "Nombre del huésped principal",
    guestNamePlaceholder: "Nombre usado en la reserva",
    orderNumber: "Número de pedido",
    orderPlaceholder: "Código de 20 caracteres que empieza por KV-",
    paymentEmail: "Correo del pago",
    emailPlaceholder: "name@example.com",
    submit: "Buscar reserva",
    searching: "Buscando tu reserva…",
    close: "Cerrar",
    notFound: "No encontramos una reserva con esos datos. Revisa el nombre del huésped, el número de pedido y el correo del pago e inténtalo de nuevo.",
    proofRequired: "Introduce el correo del pago y el nombre del huésped principal o el número de pedido.",
    notConfigured: "La consulta de reservas está en preparación. Si necesitas ayuda, contacta con KV.",
    failed: "Ahora mismo no podemos consultar la reserva. Vuelve a intentarlo dentro de un momento.",
    payment: "Estado del pago",
    reservation: "Estado de la reserva",
    checkin: "Entrada",
    checkout: "Salida",
    guests: "Huéspedes",
    nights: "Noches",
    total: "Total pagado",
    email: "Correo del pago",
    placedAt: "Fecha del pedido",
    ordersCount: "{count} de tus reservas",
    details: "Detalles",
    statuses: { unpaid: "Pendiente de pago", processing: "En proceso", paid: "Pagado", failed: "Pago fallido", expired: "Caducado", refunded: "Reembolsado", partially_refunded: "Reembolso parcial", awaiting_payment: "Pendiente de pago", needs_confirmation: "Pendiente de confirmación del anfitrión", confirmed: "Confirmada", cancelled: "Cancelada", completed: "Completada" },
  },
  fr: {
    title: "Retrouver votre réservation",
    intro: "Saisissez l’e-mail de paiement ainsi que le nom du voyageur principal ou le numéro de commande. Aucun code reçu par e-mail n’est nécessaire.",
    guestName: "Nom du voyageur principal",
    guestNamePlaceholder: "Nom utilisé pour la réservation",
    orderNumber: "Numéro de commande",
    orderPlaceholder: "Code de 20 caractères commençant par KV-",
    paymentEmail: "E-mail du paiement",
    emailPlaceholder: "name@example.com",
    submit: "Rechercher",
    searching: "Recherche de votre réservation…",
    close: "Fermer",
    notFound: "Aucune réservation ne correspond à ces informations. Vérifiez le nom du voyageur, le numéro de commande et l’e-mail de paiement, puis réessayez.",
    proofRequired: "Saisissez l’e-mail de paiement et le nom du voyageur principal ou le numéro de commande.",
    notConfigured: "La consultation des réservations est en cours de configuration. Pour obtenir de l’aide, contactez KV.",
    failed: "Impossible de consulter la réservation pour le moment. Veuillez réessayer dans un instant.",
    payment: "État du paiement",
    reservation: "État de la réservation",
    checkin: "Arrivée",
    checkout: "Départ",
    guests: "Voyageurs",
    nights: "Nuits",
    total: "Total payé",
    email: "E-mail du paiement",
    placedAt: "Date de commande",
    ordersCount: "{count} de vos réservations",
    details: "Détails",
    statuses: { unpaid: "En attente de paiement", processing: "En cours de traitement", paid: "Payé", failed: "Échec du paiement", expired: "Expiré", refunded: "Remboursé", partially_refunded: "Partiellement remboursé", awaiting_payment: "En attente de paiement", needs_confirmation: "En attente de confirmation de l’hôte", confirmed: "Confirmée", cancelled: "Annulée", completed: "Terminée" },
  },
};

const ZERO_DECIMAL = new Set(["jpy", "krw", "vnd"]);
const ORDER_PATTERN = /^KV-[0-9A-F]{20}$/;

function localizedCopy(language) {
  return COPY[language] || COPY.en;
}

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

function formatMoney(amount, currency, language) {
  if (!Number.isFinite(Number(amount))) return "—";
  const code = String(currency || "cny").toUpperCase();
  const divisor = ZERO_DECIMAL.has(code.toLowerCase()) ? 1 : 100;
  try {
    return new Intl.NumberFormat(language || "en", { style: "currency", currency: code }).format(Number(amount) / divisor);
  } catch {
    return `${(Number(amount) / divisor).toFixed(2)} ${code}`;
  }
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
          <label className="order-lookup-label" htmlFor="order-lookup-email">{copy.paymentEmail}</label>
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
          <label className="order-lookup-label" htmlFor="order-lookup-guest-name">{copy.guestName}</label>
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
          <label className="order-lookup-label" htmlFor="order-lookup-number">{copy.orderNumber}</label>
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
                  <a className="order-lookup-detail-link" href={`/order/success?order=${encodeURIComponent(order.orderNumber)}`}>{copy.details}</a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </dialog>
  );
}
