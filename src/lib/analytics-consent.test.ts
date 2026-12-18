// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://www.nivianalyse.no/"}
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CONSENT_KEY,
  CONSENT_MAX_AGE_MS,
  GA_MEASUREMENT_ID,
  applyAnalyticsConsent,
  initAnalyticsConsent,
  parseConsent,
  readStoredConsent,
  resetAnalyticsStateForTests,
  saveConsentChoice,
  trackEvent,
  writeStoredConsent,
} from "./analytics-consent";

type W = Window & { dataLayer?: unknown[]; gtag?: unknown } & Record<string, unknown>;
const w = window as unknown as W;
const DISABLE = `ga-disable-${GA_MEASUREMENT_ID}`;
const NOW = 1_800_000_000_000;
const gaScripts = () => document.querySelectorAll('script[src*="googletagmanager.com"]');
const gaCookies = () => document.cookie.split(";").map((c) => c.trim()).filter((c) => /^_g(a|id|at|ac)/.test(c));
const events = () => (w.dataLayer ?? []).map((a) => Array.from(a as ArrayLike<unknown>)).filter((a) => a[0] === "event");
const valid = (over: Record<string, unknown> = {}) =>
  JSON.stringify({ necessary: true, statistics: true, marketing: false, timestamp: NOW - 1000, ...over });

beforeEach(() => {
  resetAnalyticsStateForTests();
  localStorage.clear();
  gaScripts().forEach((s) => s.remove());
  delete w.dataLayer;
  delete w.gtag;
  delete w[DISABLE];
});
afterEach(() => vi.restoreAllMocks());

describe("stored consent validation", () => {
  it("accepts a well-formed, recent answer", () => {
    expect(parseConsent(valid(), NOW)?.statistics).toBe(true);
  });
  it.each([
    ["missing", null],
    ["not JSON", "{oops"],
    ["null", "null"],
    ["array", "[]"],
    ["string flag", valid({ statistics: "true" })],
    ["numeric flag", valid({ statistics: 1 })],
    ["missing marketing", JSON.stringify({ necessary: true, statistics: true, timestamp: NOW - 1 })],
    ["necessary false", valid({ necessary: false })],
    ["no timestamp", JSON.stringify({ necessary: true, statistics: true, marketing: true })],
    ["zero timestamp", valid({ timestamp: 0 })],
    ["string timestamp", valid({ timestamp: String(NOW) })],
    ["future timestamp", valid({ timestamp: NOW + 60_000 })],
    ["older than one year", valid({ timestamp: NOW - CONSENT_MAX_AGE_MS - 1 })],
  ])("rejects %s", (_label, raw) => {
    expect(parseConsent(raw, NOW)).toBeNull();
  });
  it("accepts an answer exactly one year old", () => {
    expect(parseConsent(valid({ timestamp: NOW - CONSENT_MAX_AGE_MS }), NOW)).not.toBeNull();
  });
  it("removes an invalid or expired stored answer", () => {
    localStorage.setItem(CONSENT_KEY, valid({ timestamp: NOW - CONSENT_MAX_AGE_MS - 1 }));
    expect(readStoredConsent(NOW)).toBeNull();
    expect(localStorage.getItem(CONSENT_KEY)).toBeNull();
  });
  it("treats unavailable storage as no consent without throwing", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("denied"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("denied"); });
    expect(readStoredConsent(NOW)).toBeNull();
    expect(writeStoredConsent({ necessary: true, statistics: true, marketing: false, timestamp: NOW })).toBe(false);
  });
});

describe("GA4 consent gate", () => {
  it("creates no script, queue, gtag or events without consent", () => {
    applyAnalyticsConsent(false);
    trackEvent("form_submit", { form_name: "kontakt" });
    window.dispatchEvent(new Event("scroll"));
    document.body.click();
    expect(gaScripts().length).toBe(0);
    expect(w.dataLayer).toBeUndefined();
    expect(w.gtag).toBeUndefined();
    expect(w[DISABLE]).toBe(true);
  });
  it("only an explicit boolean true enables measurement", () => {
    applyAnalyticsConsent("true" as unknown as boolean);
    applyAnalyticsConsent(1 as unknown as boolean);
    expect(gaScripts().length).toBe(0);
    expect(w.dataLayer).toBeUndefined();
  });
  it("loads the script asynchronously exactly once on consent", () => {
    applyAnalyticsConsent(true);
    applyAnalyticsConsent(true);
    const scripts = gaScripts();
    expect(scripts.length).toBe(1);
    const script = scripts[0] as HTMLScriptElement;
    expect(script.async).toBe(true);
    expect(script.src).toBe(`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`);
    const calls = (w.dataLayer ?? []).map((a) => Array.from(a as ArrayLike<unknown>));
    expect(calls.filter((a) => a[0] === "config")).toEqual([["config", GA_MEASUREMENT_ID]]);
    expect(w[DISABLE]).toBe(false);
    trackEvent("form_submit", { form_name: "kontakt" });
    expect(events().length).toBe(1);
  });
  it("stops measurement immediately on withdrawal and clears GA cookies at domain level", () => {
    applyAnalyticsConsent(true);
    document.cookie = "_ga=GA1.1.1.1; path=/; domain=.nivianalyse.no";
    document.cookie = "_ga_RLRQ8X3374=GS1.1.1; path=/; domain=.nivianalyse.no";
    document.cookie = "_gid=GA1.2.3; path=/";
    document.cookie = "annen=behold; path=/";
    expect(gaCookies().length).toBe(3);

    applyAnalyticsConsent(false);
    expect(w[DISABLE]).toBe(true);
    expect(w.gtag).toBeUndefined();
    expect(gaCookies()).toEqual([]);
    expect(document.cookie).toContain("annen=behold");
    trackEvent("form_submit", { form_name: "kontakt" });
    expect(events().length).toBe(0);
  });
  it("handles renewed consent without duplicate script or config", () => {
    applyAnalyticsConsent(true);
    applyAnalyticsConsent(false);
    applyAnalyticsConsent(true);
    expect(gaScripts().length).toBe(1);
    const calls = (w.dataLayer ?? []).map((a) => Array.from(a as ArrayLike<unknown>));
    expect(calls.filter((a) => a[0] === "config").length).toBe(1);
    expect(calls.filter((a) => a[0] === "js").length).toBe(1);
    expect(w[DISABLE]).toBe(false);
    trackEvent("form_submit");
    expect(events().length).toBe(1);
  });
});

describe("banner choices and page start", () => {
  it("a refusal stores the answer and loads nothing, also after a form submission event", () => {
    const saved = saveConsentChoice({ statistics: false, marketing: false }, NOW);
    trackEvent("form_submit", { form_name: "kontakt" });
    expect(saved.statistics).toBe(false);
    expect(parseConsent(localStorage.getItem(CONSENT_KEY), NOW)?.statistics).toBe(false);
    expect(gaScripts().length).toBe(0);
    expect(w.dataLayer).toBeUndefined();
  });
  it("accepting stores a timestamped yes and loads once", () => {
    saveConsentChoice({ statistics: true, marketing: true }, NOW);
    expect(parseConsent(localStorage.getItem(CONSENT_KEY), NOW)?.timestamp).toBe(NOW);
    expect(gaScripts().length).toBe(1);
  });
  it("a valid stored yes loads once at page start", () => {
    localStorage.setItem(CONSENT_KEY, valid());
    expect(initAnalyticsConsent(NOW)?.statistics).toBe(true);
    initAnalyticsConsent(NOW);
    expect(gaScripts().length).toBe(1);
  });
  it.each([
    ["no stored answer", null],
    ["a stored no", valid({ statistics: false })],
    ["an expired yes", valid({ timestamp: NOW - CONSENT_MAX_AGE_MS - 1 })],
    ["a malformed yes", valid({ statistics: "yes" })],
  ])("%s loads nothing at page start and clears old GA cookies", (_label, raw) => {
    if (raw) localStorage.setItem(CONSENT_KEY, raw);
    document.cookie = "_ga=GA1.1.9.9; path=/; domain=.nivianalyse.no";
    initAnalyticsConsent(NOW);
    expect(gaScripts().length).toBe(0);
    expect(w.dataLayer).toBeUndefined();
    expect(gaCookies()).toEqual([]);
  });
  it("withdrawing a yes and accepting again keeps a single script", () => {
    saveConsentChoice({ statistics: true, marketing: false }, NOW);
    saveConsentChoice({ statistics: false, marketing: false }, NOW);
    expect(w[DISABLE]).toBe(true);
    saveConsentChoice({ statistics: true, marketing: false }, NOW);
    expect(w[DISABLE]).toBe(false);
    expect(gaScripts().length).toBe(1);
  });
  it("still honours an explicit yes for the visit when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("denied"); });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("denied"); });
    expect(initAnalyticsConsent(NOW)).toBeNull();
    expect(gaScripts().length).toBe(0);
    saveConsentChoice({ statistics: true, marketing: false }, NOW);
    expect(gaScripts().length).toBe(1);
  });
});
