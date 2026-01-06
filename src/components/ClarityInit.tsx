"use client";

import { useEffect } from "react";
import Clarity from "@microsoft/clarity";

const CLARITY_PROJECT_ID = "t1fsg16zi5"; // provided by user

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\\/\+^])/g, "\\$1") + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : null;
}

function isAnalyticsConsented(): boolean {
  // CookieYes stores a consent cookie typically named 'cookieyes-consent'
  const v = getCookie("cookieyes-consent");
  if (!v) return false;
  // The value commonly contains semicolon-delimited key=value pairs including 'analytics:true|false'
  // Example: "consentid:...,consent:true;necessary:true;analytics:false;functional:false;advertisement:false"
  // Handle both semicolon and comma separators defensively
  const parts = v.split(/[;,]/).map(s => s.trim());
  for (const p of parts) {
    const [k, val] = p.split(/[:=]/).map(s => s.trim().toLowerCase());
    if (k === "analytics") return val === "true" || val === "yes";
  }
  return false;
}

export default function ClarityInit() {
  useEffect(() => {
    // Only initialize in the browser and avoid re-init on Fast Refresh
    if (typeof window === "undefined") return;

    // Optional: only run in production – comment out if you want it in dev too
    // if (process.env.NODE_ENV !== "production") return;

    try {
      // Prevent duplicate initialization
      const anyWindow = window as any;
      if (!anyWindow.__clarityInitialized) {
        // Apply CookieYes consent before init
        try { Clarity.consent(isAnalyticsConsented()); } catch {}

        Clarity.init(CLARITY_PROJECT_ID);
        anyWindow.__clarityInitialized = true;

        // Listen for CookieYes consent updates and propagate to Clarity
        const handler = () => {
          try { Clarity.consent(isAnalyticsConsented()); } catch {}
        };
        // CookieYes dispatches a window event on updates; use a common name defensively
        window.addEventListener("cookieyes_consent_update", handler as EventListener);
        // Fallback: also listen to generic 'consentChanged' if provider emits it
        window.addEventListener("consentChanged", handler as EventListener);
        anyWindow.__clarityConsentHandler = handler;
      }
    } catch (e) {
      // Fail silently – analytics should never break the app
      // console.warn("Clarity init failed", e);
    }

    return () => {
      const anyWindow = window as any;
      const handler = anyWindow.__clarityConsentHandler as EventListener | undefined;
      if (handler) {
        window.removeEventListener("cookieyes_consent_update", handler);
        window.removeEventListener("consentChanged", handler);
      }
    };
  }, []);

  return null;
}
