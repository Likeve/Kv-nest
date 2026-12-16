import { notFound } from "next/navigation";
import HomePage from "../home-page";
import { HOME_METADATA, LANGUAGE_ALTERNATES, LOCALES } from "../locales";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const copy = HOME_METADATA[locale];
  if (!copy) return {};
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: `/${locale}`, languages: LANGUAGE_ALTERNATES },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: `/${locale}`,
      siteName: "Kv’s nest",
      type: "website",
      locale: locale.replace("-", "_"),
    },
  };
}

export default async function LocalePage({ params }) {
  const { locale } = await params;
  if (!LOCALES.includes(locale)) notFound();
  return <HomePage />;
}
