// Media content types for I media section

export type MediaType = "article" | "video" | "debate" | "podcast" | "other";

export interface MediaEntry {
  id: number;
  title: string;
  slug: string;
  type: MediaType;
  source: string;
  date?: string; // ISO format, optional for podcasts
  excerpt: string;
  introduction?: string; // Detaljside-innledning (faller tilbake til excerpt)
  shortSummary?: string; // Kort oppsummert-boks (faller tilbake til excerpt)
  keyPointsHeading?: string; // Egen overskrift for nøkkelpunktene (standard: «Nøkkelpunkter»)
  keyPoints: string[];
  externalUrl?: string;
  externalLabel?: string; // Egen knappetekst for externalUrl (standard: «Les originalen»)
  pdfUrl?: string;
  embedUrl?: string;
  featured: boolean;
  tags: string[];
}

export const mediaTypeLabels: Record<MediaType, string> = {
  article: "Artikkel",
  video: "TV & video",
  debate: "Debatt",
  podcast: "Podkast",
  other: "Annet"
};
