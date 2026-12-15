const siteUrl = "https://www.kvnest.life";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/order/success"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
