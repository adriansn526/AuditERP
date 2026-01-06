"use client";

import { useEffect } from "react";

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\\/\+^])/g, "\\$1") + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : null;
}

function getCategory(name: string): boolean {
  const v = getCookie("cookieyes-consent");
  if (!v) return false;
  const parts = v.split(/[;,]/).map((s) => s.trim().toLowerCase());
  for (const p of parts) {
    const [k, val] = p.split(/[:=]/).map((s) => s.trim());
    if (k === name) return val === "true" || val === "yes";
  }
  return false;
}

export default function GtmInit() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateConsent = () => {
      const analytics = getCategory("analytics");
      const ads = getCategory("advertisement");
      // Consent Mode v2
      (window as any).gtag?.("consent", "update", {
        analytics_storage: analytics ? "granted" : "denied",
        ad_storage: ads ? "granted" : "denied",
        ad_user_data: ads ? "granted" : "denied",
        ad_personalization: ads ? "granted" : "denied",
      });
    };

    // Initial update in case CookieYes already set
    updateConsent();

    // Listen for CookieYes updates
    const handler = () => updateConsent();
    window.addEventListener("cookieyes_consent_update", handler as EventListener);
    window.addEventListener("consentChanged", handler as EventListener);

    return () => {
      window.removeEventListener("cookieyes_consent_update", handler as EventListener);
      window.removeEventListener("consentChanged", handler as EventListener);
    };
  }, []);

  return null;
}
