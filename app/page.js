import HomePage from "./home-page";
import { HOME_METADATA, LANGUAGE_ALTERNATES } from "./locales";

export const metadata = {
  title: HOME_METADATA.en.title,
  description: HOME_METADATA.en.description,
  alternates: { canonical: "/", languages: LANGUAGE_ALTERNATES },
  openGraph: {
    title: HOME_METADATA.en.title,
    description: HOME_METADATA.en.description,
    url: "/",
    siteName: "Kv’s nest",
    type: "website",
    locale: "en_US",
  },
};

export default function Page() {
  return <HomePage />;
}
