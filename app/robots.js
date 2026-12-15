const siteUrl = "https://kvnest.vercel.app";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/order/success"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
