export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  landing_path?: string;
}

const UTM_STORAGE_KEY = "kalpriti_utm_attribution";
const UTM_KEYS: (keyof UtmAttribution)[] = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];

// Explicit allowlist / blocklist for PII safety before forwarding to GA4
const BLOCKED_PII_KEYS = new Set([
  "name",
  "email",
  "phone",
  "company",
  "message",
  "feedback",
  "advocacy_feedback",
]);

declare global {
  interface Window {
    gtag?: (
      command: "event" | "config" | "js" | "set",
      targetOrAction: string | Date,
      params?: Record<string, unknown>
    ) => void;
    dataLayer?: unknown[];
  }
}

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
  process.env.NEXT_PUBLIC_GA_ID ||
  "";

/**
 * Captures UTM parameters from the URL on first visit in a browser session
 * and persists them in sessionStorage for cross-page / cross-deployment attribution.
 */
export function captureUtmAttribution(): UtmAttribution {
  if (typeof window === "undefined") return {};

  let stored: UtmAttribution = {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (raw) stored = JSON.parse(raw) as UtmAttribution;
  } catch {
    // Ignore storage access errors in restricted modes
  }

  const params = new URLSearchParams(window.location.search);
  const incoming: UtmAttribution = {};
  let hasIncomingUtm = false;

  for (const key of UTM_KEYS) {
    const val = params.get(key);
    if (val && val.trim()) {
      incoming[key] = val.trim();
      hasIncomingUtm = true;
    }
  }

  const merged: UtmAttribution = hasIncomingUtm
    ? {
        ...stored,
        ...incoming,
        landing_path: stored.landing_path || window.location.pathname,
      }
    : {
        ...stored,
        landing_path: stored.landing_path || window.location.pathname,
      };

  try {
    window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota / security errors
  }

  return merged;
}

export function getStoredUtmAttribution(): UtmAttribution {
  if (typeof window === "undefined") return {};
  return captureUtmAttribution();
}

/**
 * Appends stored UTM parameters to an outbound URL (e.g. keus-poc-tau.vercel.app)
 * without overwriting parameters already present on the destination URL.
 */
export function appendUtmParams(targetUrl: string): string {
  if (typeof window === "undefined") return targetUrl;
  const utms = getStoredUtmAttribution();
  try {
    const url = new URL(targetUrl, window.location.origin);
    for (const key of UTM_KEYS) {
      const val = utms[key];
      if (val && !url.searchParams.has(key)) {
        url.searchParams.set(key, val);
      }
    }
    return url.toString();
  } catch {
    return targetUrl;
  }
}

export type KalpRitiGAEvent =
  | "page_view"
  | "cta_clicked"
  | "interactive_demo_started"
  | "interactive_demo_choice"
  | "keus_poc_launched"
  | "contact_form_started"
  | "contact_form_submitted"
  | "contact_form_error"
  | "discovery_call_clicked"
  | "whatsapp_clicked"
  | "email_clicked"
  | "social_clicked";

const recentEvents = new Map<string, number>();

/**
 * Sends a PII-free analytics event to GA4 when NEXT_PUBLIC_GA_MEASUREMENT_ID is configured.
 * Deduplicates identical events emitted within 400ms (e.g. React StrictMode double-invocations).
 */
export function trackEvent(
  name: KalpRitiGAEvent,
  params: Record<string, string | number | boolean | undefined> = {}
) {
  if (typeof window === "undefined") return;

  const utms = getStoredUtmAttribution();
  const sanitized: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(params)) {
    if (BLOCKED_PII_KEYS.has(key.toLowerCase())) continue;
    if (value !== undefined && value !== "") {
      sanitized[key] = value;
    }
  }

  for (const key of UTM_KEYS) {
    const val = utms[key];
    if (val && sanitized[key] === undefined) {
      sanitized[key] = val;
    }
  }

  const dedupeKey = `${name}:${JSON.stringify(sanitized)}`;
  const now = Date.now();
  const prev = recentEvents.get(dedupeKey);
  if (prev && now - prev < 400) return;
  recentEvents.set(dedupeKey, now);

  if (typeof window.gtag === "function" && GA_MEASUREMENT_ID) {
    window.gtag("event", name, sanitized);
  } else if (process.env.NODE_ENV !== "production") {
    console.log(`[GA4 Event: ${name}]`, sanitized);
  }
}
