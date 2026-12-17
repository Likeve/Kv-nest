import { ALL_LOCALES, LANGUAGE_ALTERNATES, SITE_URL } from "./locales";

const LAST_MODIFIED = new Date("2026-12-17");

export default function sitemap() {
  return ALL_LOCALES.map((locale) => ({
    url: locale === "en" ? `${SITE_URL}/` : `${SITE_URL}/${locale}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: locale === "en" ? 1 : 0.9,
    alternates: { languages: LANGUAGE_ALTERNATES },
  }));
}
