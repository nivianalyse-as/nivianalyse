// @vitest-environment node
import { describe, expect, it } from "vitest";
import { mediaEntries, getMediaBySlug } from "./media";

describe("Hole media publication date", () => {
  it("uses the original publication date, not the update or upload date", () => {
    const entry = getMediaBySlug("ringerikes-blad-hole-27-arbeidspakker");
    expect(entry?.date).toBe("2026-10-22T00:00:00");
    const sorted = [...mediaEntries].sort((a, b) => new Date(b.date ?? "").getTime() - new Date(a.date ?? "").getTime());
    expect(sorted[1]?.slug).toBe("nrk-geir-vinsand-okonomiske-forskjeller-kommuner");
    expect(sorted[2]?.slug).toBe("nrk-orsta-volda-kommunesammenslaing");
    expect(sorted[3]?.slug).toBe("ringerikes-blad-hole-27-arbeidspakker");
    expect(sorted[4]?.slug).toBe("tvedestrandsposten-ga-knallhard-beskjed");
  });
});

describe("NRK Lørdagsrevyen broadcast date", () => {
  it("uses the broadcast date confirmed by NRK, Saturday 12 December 2026", () => {
    const entry = getMediaBySlug("nrk-geir-vinsand-okonomiske-forskjeller-kommuner");
    expect(entry?.date).toBe("2026-12-12T19:00:00");
    expect(entry?.excerpt).toContain("lørdag 12. desember");
    expect(entry?.pdfUrl).toBeUndefined();
  });
});

describe("Juristen publication date", () => {
  it("uses the original publication date and sorts first, with the original PDF attachment", () => {
    const entry = getMediaBySlug("nivi-analyse-juristhyl-kommune-norge");
    expect(entry?.date).toBe("2026-12-18T09:22:00");
    expect(entry?.pdfUrl).toBe("/docs/Juristen_4-26_side_32-35.pdf");
    const sorted = [...mediaEntries].sort((a, b) => new Date(b.date ?? "").getTime() - new Date(a.date ?? "").getTime());
    expect(sorted[0]?.slug).toBe("nivi-analyse-juristhyl-kommune-norge");
  });
});
