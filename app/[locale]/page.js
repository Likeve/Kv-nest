import { notFound } from "next/navigation";
import HomePage from "../home-page";
import { LOCALES } from "../locales";
import { buildHomeJsonLd, buildHomeMetadata } from "../seo";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return buildHomeMetadata(locale);
}

export default async function LocalePage({ params }) {
  const { locale } = await params;
  if (!LOCALES.includes(locale)) notFound();
  const jsonLd = buildHomeJsonLd(locale);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <HomePage locale={locale} />
    </>
  );
}
