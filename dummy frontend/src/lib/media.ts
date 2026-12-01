import React from "react";

/**
 * Curated high-resolution photography for CivicSolve Madhya Pradesh
 * Depicting rural India landscapes, water handpumps, village roads, agriculture,
 * sanitation, rural healthcare, and engineering students doing fieldwork.
 */
export const CIVIC_PHOTOS = {
  // Hero & Banner backgrounds
  heroRuralMP:
    "https://images.unsplash.com/photo-1788976865016-23f3a922e8f2?auto=format&fit=crop&w=1800&q=85",
  heroFieldEngineers:
    "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=85",
  collegeLabBanner:
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1600&q=85",
  campusFieldwork:
    "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=1200&q=80",

  // 5 Citizen Problem Categories + Other
  WATER:
    "https://images.unsplash.com/photo-1556742212-5b321f3c261b?auto=format&fit=crop&w=1200&q=80",
  WATER_ALT:
    "https://images.unsplash.com/photo-1613679358839-d897e8dc1437?auto=format&fit=crop&w=1200&q=80",
  ROAD_INFRASTRUCTURE:
    "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1200&q=80",
  ROAD_AFTER:
    "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1200&q=80",
  SANITATION:
    "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80",
  AGRICULTURE:
    "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80",
  PUBLIC_HEALTH:
    "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80",
  OTHER:
    "https://images.unsplash.com/photo-1788976865016-23f3a922e8f2?auto=format&fit=crop&w=1200&q=80",
  POWER:
    "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
  DEFAULT_INFRA:
    "https://images.unsplash.com/photo-1788976865016-23f3a922e8f2?auto=format&fit=crop&w=1200&q=80",
  CLEAN_WATER_AFTER:
    "https://images.unsplash.com/photo-1613679358839-d897e8dc1437?auto=format&fit=crop&w=1200&q=80",
  SOLAR_MICROGRID:
    "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
};

export function getCategoryImage(domain?: string): string {
  if (!domain) return CIVIC_PHOTOS.WATER;
  const upper = domain.toUpperCase();
  if (upper.includes("WATER")) return CIVIC_PHOTOS.WATER;
  if (upper.includes("ROAD") || upper.includes("INFRA")) return CIVIC_PHOTOS.ROAD_INFRASTRUCTURE;
  if (upper.includes("SANITATION") || upper.includes("WASTE")) return CIVIC_PHOTOS.SANITATION;
  if (upper.includes("AGRI") || upper.includes("FARM") || upper.includes("CROP")) return CIVIC_PHOTOS.AGRICULTURE;
  if (upper.includes("HEALTH") || upper.includes("MEDICAL")) return CIVIC_PHOTOS.PUBLIC_HEALTH;
  if (upper.includes("OTHER")) return CIVIC_PHOTOS.OTHER;
  if (upper.includes("POWER") || upper.includes("SOLAR") || upper.includes("ENERGY")) return CIVIC_PHOTOS.POWER;
  return CIVIC_PHOTOS.DEFAULT_INFRA;
}

export function getChallengeThumbnail(item: { evidenceUrls?: string[]; domain?: string }): string {
  if (item.evidenceUrls && item.evidenceUrls.length > 0 && item.evidenceUrls[0]) {
    return item.evidenceUrls[0];
  }
  return getCategoryImage(item.domain);
}

/**
 * Deterministic inline SVG data URI fallback so images never display broken icons
 * even in offline environments.
 */
export function buildFallbackSvg(label = "CivicSolve MP"): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1B4332"/>
        <stop offset="100%" stop-color="#2D6A4F"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/>
    <circle cx="680" cy="110" r="95" fill="#F4A261" opacity="0.22"/>
    <path d="M0 390 Q 220 320 440 370 T 800 340 L 800 500 L 0 500 Z" fill="#143326" opacity="0.8"/>
    <text x="48" y="438" fill="#F4A261" font-family="sans-serif" font-size="16" font-weight="700" letter-spacing="3">CIVICSOLVE MADHYA PRADESH</text>
    <text x="48" y="468" fill="#FFFFFF" font-family="sans-serif" font-size="24" font-weight="700">${label.replace(/[<>&"]/g, "")}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function handleImageError(
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  label = "Field Documentation"
) {
  const img = e.currentTarget;
  if (img.dataset["fallbackApplied"] === "true") return;
  img.dataset["fallbackApplied"] = "true";
  img.src = buildFallbackSvg(label);
}

export interface EditorialCaseStudy {
  id: number;
  challengeId: number;
  tagHi: string;
  tagEn: string;
  titleHi: string;
  titleEn: string;
  summaryHi: string;
  summaryEn: string;
  metricBadge: string;
  college: string;
  studentTeam: string;
  image: string;
  afterImage: string;
}

export const EDITORIAL_CASE_STUDIES: EditorialCaseStudy[] = [
  {
    id: 1,
    challengeId: 1,
    tagHi: "रामपुर • जल शोधन",
    tagEn: "RAMPUR • WATER REPAIR",
    titleHi: "सौर ऊर्जा से चलने वाले आर्सेनिक फ़िल्टर ने 3,500 ग्रामीणों को सुरक्षित पेयजल दिया",
    titleEn: "Solar Electro-Coagulation Filter Restores Safe Drinking Water for 3,500 Villagers",
    summaryHi:
      "आईआईटी इंदौर की छात्र टीम ने 14 दिनों में कम लागत वाला 5,000 लीटर/घंटा फ़िल्टर स्थापित कर आर्सेनिक को 95% तक घटाया।",
    summaryEn:
      "IIT Indore students engineered a 5,000 LPH solar bio-filtration unit in 14 days, cutting toxic arsenic by 95% within WHO standards.",
    metricBadge: "95% Arsenic Drop",
    college: "IIT Indore · Environmental Lab",
    studentTeam: "Rahul Verma, Priya Soni & Dr. S. K. Sahu",
    image: CIVIC_PHOTOS.WATER,
    afterImage: CIVIC_PHOTOS.CLEAN_WATER_AFTER,
  },
  {
    id: 2,
    challengeId: 2,
    tagHi: "बदनावर • पुलिया निर्माण",
    tagEn: "BADNAWAR • CULVERT BUILD",
    titleHi: "बारिश में कटने वाले गाँव के मार्ग पर बारहमासी बॉक्स कल्वर्ट से एम्बुलेंस राह खुली",
    titleEn: "All-Weather Precast Box Culvert Ends Monsoon Isolation for 2,100 Residents",
    summaryHi:
      "एसजीएसआईटीएस सिविल इंजीनियरिंग छात्रों ने हाइड्रोलॉजिकल मॉडलिंग से दोहरे बॉक्स कल्वर्ट का डिज़ाइन तैयार कर 8 मिनट में सफ़र संभव बनाया।",
    summaryEn:
      "SGSITS Civil Engineering students replaced a silted causeway with a dual reinforced box culvert, slashing emergency detour time by 82%.",
    metricBadge: "82% Faster Transit",
    college: "SGSITS Indore · Civil Engg",
    studentTeam: "Ankit Joshi, Neha Patidar & Prof. V. Tare",
    image: CIVIC_PHOTOS.ROAD_INFRASTRUCTURE,
    afterImage: CIVIC_PHOTOS.ROAD_AFTER,
  },
  {
    id: 3,
    challengeId: 5,
    tagHi: "पाटी ब्लॉक • सौर स्वास्थ्य केंद्र",
    tagEn: "PATI BLOCK • SOLAR HEALTH",
    titleHi: "आदिवासी प्राथमिक स्वास्थ्य केंद्र में 24×7 सोलर कोल्ड-चेन से 5,400 लोगों के टीके सुरक्षित",
    titleEn: "Solar-Hybrid Vaccine Cold Chain Protects 14 Tribal Hamlets From Grid Outages",
    summaryHi:
      "मैनिट भोपाल की इलेक्ट्रिकल लैब ने IoT तापमान सेंसर युक्त 2.4 kWp सोलर फ्रिज बैकअप लगाया जिससे 90 दिनों में शून्य वैक्सीन खराब हुई।",
    summaryEn:
      "MANIT Bhopal engineers deployed a 2.4 kWp solar-hybrid ILR unit with GSM telemetry, achieving 100% 2–8°C compliance over 90 days.",
    metricBadge: "100% Zero Spoilage",
    college: "MANIT Bhopal · Energy Center",
    studentTeam: "Aman Tiwari, Riya Patel & Dr. R. Verma",
    image: CIVIC_PHOTOS.POWER,
    afterImage: CIVIC_PHOTOS.PUBLIC_HEALTH,
  },
];
