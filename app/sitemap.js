import { ALL_LOCALES, LANGUAGE_ALTERNATES, SITE_URL } from "./locales";

export default function sitemap() {
  const lastModified = new Date();
  return ALL_LOCALES.map((locale) => ({
    url: locale === "en" ? `${SITE_URL}/` : `${SITE_URL}/${locale}`,
    lastModified,
    changeFrequency: "weekly",
    priority: locale === "en" ? 1 : 0.9,
    alternates: { languages: LANGUAGE_ALTERNATES },
  }));
}
