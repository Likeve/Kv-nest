import { HOME_METADATA, LANGUAGE_ALTERNATES, SITE_URL } from "./locales";
import { faqEnglish } from "./localization";
import { getFaqDictionary } from "./home-body";

export const OG_IMAGE_PATH = "/images/og/kvnest-chengdu.jpg";
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;

const OG_IMAGE = {
  url: OG_IMAGE_URL,
  width: 1200,
  height: 630,
  alt: "Kv’s nest — short stay apartment and creative workspace in Chengdu",
};

const SERVICES = {
  en: ["Chengdu local guide", "Bilingual Chengdu tour guide", "Hospital visit assistance in Chengdu"],
  "zh-CN": ["成都地陪", "成都双语导游", "成都陪诊"],
  "zh-TW": ["成都地陪", "成都雙語導遊", "成都陪診"],
  ja: ["成都ローカルガイド", "成都バイリンガルガイド", "成都病院付き添いサービス"],
  ko: ["청두 현지 가이드", "청두 이중언어 가이드", "청두 병원 동행 서비스"],
  th: ["ไกด์ท้องถิ่นเฉิงตู", "ไกด์สองภาษาเฉิงตู", "บริการพาไปโรงพยาบาลเฉิงตู"],
  ms: ["Pemandu tempatan Chengdu", "Pemandu pelancong dwibahasa Chengdu", "Bantuan lawatan hospital Chengdu"],
  vi: ["Hướng dẫn viên địa phương Thành Đô", "Hướng dẫn viên song ngữ Thành Đô", "Dịch vụ đồng hành bệnh viện Thành Đô"],
  es: ["Guía local de Chengdu", "Guía turístico bilingüe de Chengdu", "Acompañamiento al hospital en Chengdu"],
  fr: ["Guide local de Chengdu", "Guide touristique bilingue de Chengdu", "Accompagnement à l’hôpital à Chengdu"],
};

export function buildHomeMetadata(locale) {
  const copy = HOME_METADATA[locale];
  if (!copy) return {};
  const path = locale === "en" ? "/" : `/${locale}`;
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: path, languages: LANGUAGE_ALTERNATES },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: locale === "en" ? `${SITE_URL}/` : `${SITE_URL}/${locale}`,
      siteName: "Kv’s nest",
      type: "website",
      locale: locale.replace("-", "_"),
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [OG_IMAGE_URL],
    },
  };
}

export function buildHomeJsonLd(locale) {
  const copy = HOME_METADATA[locale];
  if (!copy) return null;
  const pageUrl = locale === "en" ? `${SITE_URL}/` : `${SITE_URL}/${locale}`;
  const dict = getFaqDictionary(locale);
  const faqEntities = [];
  for (let i = 0; i + 1 < faqEnglish.length; i += 2) {
    faqEntities.push({
      "@type": "Question",
      name: dict[faqEnglish[i]] || faqEnglish[i],
      acceptedAnswer: {
        "@type": "Answer",
        text: dict[faqEnglish[i + 1]] || faqEnglish[i + 1],
      },
    });
  }

  const organization = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Kv’s nest",
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/images/logo-mark.png`,
  };

  const website = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Kv’s nest",
    url: `${SITE_URL}/`,
    inLanguage: locale,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  const lodging = {
    "@type": ["LodgingBusiness", "Apartment"],
    "@id": `${SITE_URL}/#lodging`,
    name: "Kv’s nest",
    description: copy.description,
    url: pageUrl,
    image: [OG_IMAGE_URL],
    logo: `${SITE_URL}/images/logo-mark.png`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Chengdu",
      addressRegion: "Sichuan",
      addressCountry: "CN",
    },
    areaServed: { "@type": "City", name: "Chengdu" },
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
  };

  const faqPage = {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    inLanguage: locale,
    mainEntity: faqEntities,
  };

  const services = (SERVICES[locale] || SERVICES.en).map((name, index) => ({
    "@type": "Service",
    "@id": `${SITE_URL}/#service-${index + 1}`,
    name,
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: { "@type": "City", name: "Chengdu" },
    availableLanguage: ["zh-CN", "zh-TW", "en"],
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [organization, website, lodging, faqPage, ...services],
  };
}
