import geirImage from "@/assets/geir-vinsand.jpg";
import havardImage from "@/assets/havard-moe.jpg";
import rogerImage from "@/assets/roger-antonsen.jpg";

export interface ExpertCV {
  intro: string;
  keyExperience: string[];
  education: string;
}

export interface Expert {
  id?: string;
  name: string;
  title: string;
  secondaryRole?: string;
  image: string;
  expertise: string[];
  description: string;
  cv?: ExpertCV;
  cvLink?: string;
  cvPdf?: string;
  phone?: string;
  email?: string;
}

export const experts: Expert[] = [
  {
    id: "havard-moe",
    name: "Håvard Moe",
    title: "Partner",
    secondaryRole: "Daglig leder",
    image: havardImage,
    expertise: [
      "Kommuneøkonomi og ressursbruk",
      "Organisasjonsgjennomgang",
      "Strategisk planlegging",
      "Økonomisk analyse og benchmarking",
    ],
    description:
      "Partner med 25 års erfaring innen kommunal økonomi, organisasjon og styring.",
    cv: {
      intro:
        "Håvard Moe har vært konsulent i kommunesektoren siden 2003, med 23 år i KS Konsulent før han ble daglig leder og partner i NIVI Analyse. Han har gjennomført oppdrag i over 300 kommuner direkte, og nådd enda flere gjennom nettverk og konferanser.",
      keyExperience: [
        "Oppdrag i 300+ kommuner med strategi, økonomi, omstilling og organisasjonsutvikling",
        "Spesialist på KOSTRA-analyse, kommune-kompass og benchmarking",
        "Programansvarlig og prosjektleder for KOMØK-konferansen (2009–2023) på oppdrag fra KS, KBN, NKK og NKRF",
        "Foredragsholder om bærekraftig kommuneøkonomi, demografi og arbeidskraft",
        "Toppledererfaring fra Oslo kommune",
        "3 år i KS Forskning",
        "Bred kompetanse innen organisasjons- og lederutvikling",
      ],
      education: "Cand.mag. Universitetet i Oslo, Master of Management BI",
    },
    cvPdf: "/cv/havard-moe-cv.pdf",
    phone: "+47 481 48 813",
    email: "hm@nivianalyse.no",
  },
  {
    id: "geir-vinsand",
    name: "Geir Vinsand",
    title: "Partner",
    secondaryRole: "Styreformann",
    image: geirImage,
    expertise: [
      "Interkommunalt samarbeid",
      "Kommunestruktur og -reform",
      "Offentlig forvaltning og styring",
      "Beredskap og samfunnssikkerhet",
    ],
    description:
      "Partner med over 30 års erfaring med analyse av kommunal utvikling, organisering og forvaltning.",
    cv: {
      intro:
        "Geir Vinsand er ressursøkonom fra NMBU og en av Norges mest erfarne eksperter på kommunestruktur og interkommunalt samarbeid. Han har bakgrunn fra Næringsdepartementet og Kommunaldepartementet, og har vært sentral i flere av de viktigste utredningene om norsk kommunesektor.",
      keyExperience: [
        "Hovedsekretær for Christiansenutvalget (NOU om kommune- og fylkesinndeling)",
        "Spesialist på kommunestruktur, interkommunalt samarbeid og nye kommunemodeller",
        "Utviklet kartleggingsmetodikk og kartlagt interkommunalt samarbeid i 200+ kommuner (etter 2019)",
        "Beredskap og samfunnssikkerhet: bidratt i utvikling av DSBs kommunebarometer",
        "Prosjektleder for Nasjonalt strålevernbarometer i 20+ år",
        "Arbeid med store hendelser og beredskapsplanlegging",
        "Omfattende foredragsvirksomhet om kommunereform og samarbeid",
      ],
      education: "Ressursøkonom, Norges miljø- og biovitenskapelige universitet (NMBU)",
    },
    cvPdf: "/cv/geir-vinsand-cv.pdf",
    phone: "+47 975 25 751",
    email: "gv@nivianalyse.no",
  },
  {
    id: "roger-antonsen",
    name: "Roger A. Antonsen",
    title: "Seniorrådgiver",
    image: rogerImage,
    expertise: [
      "Ledelse",
      "Kommuneøkonomi",
      "Omstilling",
      "Økonomistyring",
      "Management for hire",
    ],
    description:
      "Roger A. Antonsen har lang ledererfaring fra Forsvaret og kommunesektoren. Han har vært generalintendant i Forsvaret, kommunedirektør, kommunalsjef, økonomisjef og assisterende kommunedirektør. I NIVI Analyse bistår han kommuner med økonomistyring, omstilling, prioritering og utvikling av bærekraftige løsninger.",
    cv: {
      intro:
        "Roger A. Antonsen har lang og bred ledererfaring fra Forsvaret og kommunesektoren. Han har vært generalintendant i Forsvaret, kommunedirektør, kommunalsjef, økonomisjef og assisterende kommunedirektør. I NIVI Analyse bistår han kommuner med økonomistyring, omstilling, prioritering og utvikling av bærekraftige løsninger.",
      keyExperience: [
        "Generalintendant i Forsvaret – toppleder med ansvar for logistikk og økonomi",
        "Kommunedirektør, kommunalsjef og økonomisjef i kommunesektoren",
        "Assisterende kommunedirektør med ansvar for økonomi og organisasjon",
        "Omstilling, prioritering og økonomistyring i kommuner",
        "Management for hire – midlertidig ledelse og bistand i krevende situasjoner",
        "Utvikling av bærekraftige økonomiske løsninger for kommuner",
      ],
      education:
        "Utdannet fra Forsvarets stabsskole og Forsvarets høgskole, med videreutdanning i økonomi, ledelse og offentlig forvaltning",
    },
    cvPdf: "/docs/CV_Roger_Antonsen.pdf",
    phone: "+47 916 70 409",
    email: "ra@nivianalyse.no",
  },
];
