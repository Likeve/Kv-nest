import "./globals.css";
import "./hero.css";
import "./content-width.css";
import "./welcome.css";
import "./apartment.css";
import "./entrance.css";
import GoogleAnalytics from "./google-analytics";
import { SITE_URL } from "./locales";

const siteVerification = {
  google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
  other: Object.fromEntries(
    Object.entries({
      "msvalidate.01": process.env.BING_SITE_VERIFICATION,
      "baidu-site-verification": process.env.BAIDU_SITE_VERIFICATION,
    }).filter(([, value]) => Boolean(value)),
  ),
};

export const siteMetadata = {
  metadataBase: new URL(SITE_URL),
  verification:
    siteVerification.google || Object.keys(siteVerification.other).length
      ? siteVerification
      : undefined,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport = {
  themeColor: "#eee5d9",
  width: 'device-width',
  initialScale: 1,
};

export function SiteShell({ lang = "en", children }) {
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@500&family=Manrope:wght@400;500;600;700&family=Libre+Bodoni:ital,wght@0,400;0,700;1,400&family=BM+Jua&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
        <GoogleAnalytics measurementId={process.env.NEXT_PUBLIC_GA_ID} />
      </body>
    </html>
  );
}
