import { notFound } from "next/navigation";
import { SiteShell, siteMetadata, viewport } from "../site-shell";
import { LOCALES } from "../locales";

export const metadata = siteMetadata;
export { viewport };

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!LOCALES.includes(locale)) notFound();
  return <SiteShell lang={locale}>{children}</SiteShell>;
}
