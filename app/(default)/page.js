import HomePage from "../home-page";
import { buildHomeJsonLd, buildHomeMetadata } from "../seo";

export const metadata = buildHomeMetadata("en");

export default function Page() {
  const jsonLd = buildHomeJsonLd("en");
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <HomePage locale="en" />
    </>
  );
}
