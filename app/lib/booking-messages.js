const messages = {
  en: {
    title: "We’ve received your payment",
    pending: "Thanks for booking with KV’s Nest. KV will check your dates and confirm your stay. You can follow the status in your order details.",
    confirmed: "KV has confirmed your stay. See you in Chengdu!",
  },
  "zh-CN": {
    title: "付款成功，预订已提交",
    pending: "感谢你选择 KV’s Nest。KV 正在核对入住日期，你可以随时在订单详情中查看确认进度。",
    confirmed: "KV 已确认你的预订，成都见！",
  },
  "zh-TW": {
    title: "付款成功，已收到你的預訂",
    pending: "謝謝你選擇 KV’s Nest。KV 正在核對入住日期，你可以隨時在訂單詳情查看確認進度。",
    confirmed: "KV 已確認你的預訂，成都見！",
  },
  ja: {
    title: "お支払いが完了しました",
    pending: "KV’s Nest にご予約いただきありがとうございます。現在、KV が宿泊日程を確認しています。予約状況はご予約の詳細ページでご覧いただけます。",
    confirmed: "ご予約が確定しました。成都でお会いできるのを楽しみにしています！",
  },
  ko: {
    title: "결제가 완료되었습니다",
    pending: "KV’s Nest를 예약해 주셔서 감사합니다. KV가 숙박 일정을 확인하고 있어요. 예약 확정 여부는 주문 상세 페이지에서 확인하실 수 있습니다.",
    confirmed: "예약이 확정됐어요. 청두에서 만나요!",
  },
  th: {
    title: "เราได้รับชำระเงินแล้ว",
    pending: "ขอบคุณที่เลือกพักที่ KV’s Nest ตอนนี้ KV กำลังตรวจสอบวันเข้าพัก คุณสามารถติดตามสถานะการยืนยันได้ในหน้ารายละเอียดการจอง",
    confirmed: "KV ยืนยันการจองของคุณแล้ว แล้วพบกันที่เฉิงตูนะ!",
  },
  ms: {
    title: "Bayaran anda telah diterima",
    pending: "Terima kasih kerana memilih KV’s Nest. KV sedang menyemak tarikh penginapan anda. Lihat butiran tempahan untuk menyemak status pengesahan.",
    confirmed: "KV telah mengesahkan tempahan anda. Jumpa di Chengdu!",
  },
  vi: {
    title: "Thanh toán thành công",
    pending: "Cảm ơn bạn đã chọn KV’s Nest. KV đang kiểm tra ngày lưu trú của bạn. Bạn có thể theo dõi trạng thái xác nhận trong phần chi tiết đơn đặt phòng.",
    confirmed: "KV đã xác nhận đặt phòng của bạn. Hẹn gặp bạn ở Thành Đô!",
  },
  es: {
    title: "Hemos recibido tu pago",
    pending: "Gracias por elegir KV’s Nest. KV está revisando las fechas de tu estancia. Puedes consultar el estado de la reserva en los detalles del pedido.",
    confirmed: "KV ha confirmado tu reserva. ¡Nos vemos en Chengdú!",
  },
  fr: {
    title: "Nous avons bien reçu votre paiement",
    pending: "Merci d’avoir choisi KV’s Nest. KV vérifie les dates de votre séjour. Vous pouvez suivre l’état de votre réservation dans le détail de votre commande.",
    confirmed: "KV a confirmé votre réservation. À bientôt à Chengdu !",
  },
};

export function bookingMessages(locale) {
  return Object.hasOwn(messages, locale) ? messages[locale] : messages.en;
}
