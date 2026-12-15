"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function GoogleAnalytics({ measurementId }) {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/host/confirm" || !measurementId || window.__kvnestGaInitialized) return;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", measurementId, { send_page_view: false });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
    window.__kvnestGaInitialized = true;
  }, [measurementId, pathname]);

  useEffect(() => {
    if (pathname === "/host/confirm" || !measurementId || !window.gtag) return;
    window.gtag("event", "page_view", {
      page_title: document.title,
      // Do not send query strings, which can contain private checkout session IDs.
      page_location: `${window.location.origin}${pathname}`,
      page_path: pathname,
    });
  }, [measurementId, pathname]);

  return null;
}
