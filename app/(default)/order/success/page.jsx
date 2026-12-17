import OrderConfirmation from "./view";
import "./order-success.css";
import "./order-success-effects.css";

export default async function OrderSuccessPage({ searchParams }) {
  const query = await searchParams;
  return <OrderConfirmation sessionId={query?.session_id || ""} orderNumber={String(query?.order || "").trim().toUpperCase()} />;
}
