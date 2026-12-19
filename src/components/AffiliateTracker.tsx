
"use client";

import { useEffect } from "react";
import {
  AFFILIATE_COOKIE,
  AFFILIATE_COOKIE_MAX_AGE_SECONDS,
  AFFILIATE_QUERY_PARAM,
  normalizeAffiliateCode,
} from "@/lib/affiliates";

/** Stores the affiliate code from ?ref= for 30 days. Last click wins. */
export default function AffiliateTracker(): null {
  useEffect(() => {
    const code = normalizeAffiliateCode(
      new URLSearchParams(window.location.search).get(AFFILIATE_QUERY_PARAM),
    );
    if (!code) return;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${AFFILIATE_COOKIE}=${encodeURIComponent(code)}; Max-Age=${AFFILIATE_COOKIE_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
  }, []);

  return null;
}