// Single consent-controlled gate for Google Analytics 4.
// Nothing from GA (script, dataLayer, gtag, cookies) exists until the visitor
// has explicitly granted statistics; a withdrawal stops measurement at once.

export const CONSENT_KEY = "nivi_consent_v1";
export const GA_MEASUREMENT_ID = "G-RLRQ8X3374";
export const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

const GA_SCRIPT_ID = "nivi-ga4";
const GA_DISABLE_KEY = `ga-disable-${GA_MEASUREMENT_ID}`;
const GA_COOKIE = /^(_ga|_gid|_gat)$|^(_ga_|_gat_|_gac_)/;

export interface ConsentPreferences {
  necessary: boolean;
  statistics: boolean;
  marketing: boolean;
  timestamp: number;
}

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
} & Record<string, unknown>;

let granted = false;
let configured = false;

/** Strict validation of a stored answer: exact shape, real timestamp, at most one year old. */
export function parseConsent(raw: string | null, now: number = Date.now()): ConsentPreferences | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const necessary = record["necessary"];
  const statistics = record["statistics"];
  const marketing = record["marketing"];
  const timestamp = record["timestamp"];
  if (necessary !== true) return null;
  if (typeof statistics !== "boolean" || typeof marketing !== "boolean") return null;
  if (typeof timestamp !== "number" || !Number.isFinite(timestamp) || timestamp <= 0) return null;
  if (timestamp > now || now - timestamp > CONSENT_MAX_AGE_MS) return null;
  return { necessary: true, statistics, marketing, timestamp };
}

/** Reads the stored answer; invalid or expired answers are removed and treated as no answer. */
export function readStoredConsent(now: number = Date.now()): ConsentPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    const consent = parseConsent(raw, now);
    if (raw !== null && consent === null) window.localStorage.removeItem(CONSENT_KEY);
    return consent;
  } catch {
    return null;
  }
}

/** Stores the answer; returns false when storage is unavailable. */
export function writeStoredConsent(consent: ConsentPreferences): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    return true;
  } catch {
    return false;
  }
}

function cookieDomains(hostname: string): string[] {
  const parts = hostname.split(".").filter(Boolean);
  const domains: string[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const domain = parts.slice(i).join(".");
    domains.push(domain, `.${domain}`);
  }
  return domains;
}

/** Deletes GA cookies on the host and every parent domain level. */
export function clearAnalyticsCookies(): void {
  if (typeof document === "undefined") return;
  let names: string[];
  try {
    names = document.cookie
      .split(";")
      .map((part) => part.split("=")[0]?.trim() ?? "")
      .filter((name) => GA_COOKIE.test(name));
  } catch {
    return;
  }
  const expired = "expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/";
  const domains = cookieDomains(window.location.hostname);
  for (const name of names) {
    document.cookie = `${name}=; ${expired}`;
    for (const domain of domains) {
      document.cookie = `${name}=; ${expired}; domain=${domain}`;
    }
  }
}

function enableAnalytics(): void {
  const w = window as unknown as GtagWindow;
  granted = true;
  w[GA_DISABLE_KEY] = false;
  const dataLayer = (w.dataLayer = w.dataLayer ?? []);
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params -- gtag.js needs the Arguments object
    dataLayer.push(arguments);
  };
  if (!configured) {
    configured = true;
    w.gtag("js", new Date());
    w.gtag("config", GA_MEASUREMENT_ID);
  }
  if (!document.getElementById(GA_SCRIPT_ID)) {
    const script = document.createElement("script");
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }
}

function disableAnalytics(): void {
  const w = window as unknown as GtagWindow;
  granted = false;
  // Stops an already loaded (or still loading) gtag.js from sending anything.
  w[GA_DISABLE_KEY] = true;
  delete w.gtag;
  clearAnalyticsCookies();
}

/** The one place that turns measurement on or off. Safe to call repeatedly. */
export function applyAnalyticsConsent(statistics: boolean): void {
  if (typeof window === "undefined") return;
  if (statistics === true) enableAnalytics();
  else disableAnalytics();
}

export function isAnalyticsGranted(): boolean {
  return granted;
}

/** Sends a GA event only while statistics consent is granted. */
export function trackEvent(name: string, params?: Record<string, unknown>): void {
  if (typeof window === "undefined" || !granted) return;
  const w = window as unknown as GtagWindow;
  if (typeof w.gtag === "function") w.gtag("event", name, params ?? {});
}

/** Page start: applies the stored answer, or no consent when there is none. */
export function initAnalyticsConsent(now: number = Date.now()): ConsentPreferences | null {
  const stored = readStoredConsent(now);
  applyAnalyticsConsent(stored?.statistics === true);
  return stored;
}

/** A choice made in the banner or settings: stored, then applied at once. */
export function saveConsentChoice(
  choice: { statistics: boolean; marketing: boolean },
  now: number = Date.now(),
): ConsentPreferences {
  const consent: ConsentPreferences = {
    necessary: true,
    statistics: choice.statistics === true,
    marketing: choice.marketing === true,
    timestamp: now,
  };
  writeStoredConsent(consent);
  applyAnalyticsConsent(consent.statistics);
  return consent;
}

/** Follows a consent change made in another tab. */
export function watchConsentChanges(onChange: (consent: ConsentPreferences | null) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (event: StorageEvent) => {
    if (event.key !== null && event.key !== CONSENT_KEY) return;
    const consent = readStoredConsent();
    applyAnalyticsConsent(consent?.statistics === true);
    onChange(consent);
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}

/** Test helper: forget in-memory state. */
export function resetAnalyticsStateForTests(): void {
  granted = false;
  configured = false;
}
