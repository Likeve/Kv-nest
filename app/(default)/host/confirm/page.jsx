import HostReview from "./review";
import "../../order/success/order-success.css";
import "./review.css";

export const metadata = {
  title: "确认预订 · KV’s Nest",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function HostConfirmationPage() {
  return <HostReview />;
}
