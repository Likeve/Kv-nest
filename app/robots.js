import { SITE_URL } from "./locales";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/order/success"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
