export interface CountryCentroid {
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
}

/**
 * Maps wiki language codes to the primary country centroid.
 * Used as a geographic proxy for registered users.
 */
export const WIKI_LANGUAGE_MAP: Record<string, CountryCentroid> = {
  en: { country: 'United States', countryCode: 'US', lat: 39.83, lng: -98.58 },
  de: { country: 'Germany', countryCode: 'DE', lat: 51.17, lng: 10.45 },
  fr: { country: 'France', countryCode: 'FR', lat: 46.23, lng: 2.21 },
  es: { country: 'Spain', countryCode: 'ES', lat: 40.46, lng: -3.75 },
  it: { country: 'Italy', countryCode: 'IT', lat: 41.87, lng: 12.57 },
  pt: { country: 'Brazil', countryCode: 'BR', lat: -14.24, lng: -51.93 },
  ru: { country: 'Russia', countryCode: 'RU', lat: 61.52, lng: 105.32 },
  ja: { country: 'Japan', countryCode: 'JP', lat: 36.20, lng: 138.25 },
  zh: { country: 'China', countryCode: 'CN', lat: 35.86, lng: 104.20 },
  ko: { country: 'South Korea', countryCode: 'KR', lat: 35.91, lng: 127.77 },
  ar: { country: 'Egypt', countryCode: 'EG', lat: 26.82, lng: 30.80 },
  hi: { country: 'India', countryCode: 'IN', lat: 20.59, lng: 78.96 },
  bn: { country: 'Bangladesh', countryCode: 'BD', lat: 23.68, lng: 90.36 },
  nl: { country: 'Netherlands', countryCode: 'NL', lat: 52.13, lng: 5.29 },
  sv: { country: 'Sweden', countryCode: 'SE', lat: 60.13, lng: 18.64 },
  pl: { country: 'Poland', countryCode: 'PL', lat: 51.92, lng: 19.15 },
  uk: { country: 'Ukraine', countryCode: 'UA', lat: 48.38, lng: 31.17 },
  fa: { country: 'Iran', countryCode: 'IR', lat: 32.43, lng: 53.69 },
  ca: { country: 'Spain', countryCode: 'ES', lat: 41.59, lng: 1.52 },
  no: { country: 'Norway', countryCode: 'NO', lat: 60.47, lng: 8.47 },
  fi: { country: 'Finland', countryCode: 'FI', lat: 61.92, lng: 25.75 },
  cs: { country: 'Czech Republic', countryCode: 'CZ', lat: 49.82, lng: 15.47 },
  hu: { country: 'Hungary', countryCode: 'HU', lat: 47.16, lng: 19.50 },
  tr: { country: 'Turkey', countryCode: 'TR', lat: 38.96, lng: 35.24 },
  ro: { country: 'Romania', countryCode: 'RO', lat: 45.94, lng: 24.97 },
  el: { country: 'Greece', countryCode: 'GR', lat: 39.07, lng: 21.82 },
  da: { country: 'Denmark', countryCode: 'DK', lat: 56.26, lng: 9.50 },
  th: { country: 'Thailand', countryCode: 'TH', lat: 15.87, lng: 100.99 },
  vi: { country: 'Vietnam', countryCode: 'VN', lat: 14.06, lng: 108.28 },
  id: { country: 'Indonesia', countryCode: 'ID', lat: -0.79, lng: 113.92 },
  he: { country: 'Israel', countryCode: 'IL', lat: 31.05, lng: 34.85 },
  ms: { country: 'Malaysia', countryCode: 'MY', lat: 4.21, lng: 101.98 },
  tl: { country: 'Philippines', countryCode: 'PH', lat: 12.88, lng: 121.77 },
  sr: { country: 'Serbia', countryCode: 'RS', lat: 44.02, lng: 21.01 },
  bg: { country: 'Bulgaria', countryCode: 'BG', lat: 42.73, lng: 25.49 },
  sk: { country: 'Slovakia', countryCode: 'SK', lat: 48.67, lng: 19.70 },
  hr: { country: 'Croatia', countryCode: 'HR', lat: 45.10, lng: 15.20 },
  lt: { country: 'Lithuania', countryCode: 'LT', lat: 55.17, lng: 23.88 },
  sl: { country: 'Slovenia', countryCode: 'SI', lat: 46.15, lng: 14.99 },
  et: { country: 'Estonia', countryCode: 'EE', lat: 58.60, lng: 25.01 },
  lv: { country: 'Latvia', countryCode: 'LV', lat: 56.88, lng: 24.60 },
  gl: { country: 'Spain', countryCode: 'ES', lat: 42.57, lng: -8.13 },
  eu: { country: 'Spain', countryCode: 'ES', lat: 43.26, lng: -2.93 },
  ka: { country: 'Georgia', countryCode: 'GE', lat: 42.32, lng: 43.36 },
  az: { country: 'Azerbaijan', countryCode: 'AZ', lat: 40.14, lng: 47.58 },
  ur: { country: 'Pakistan', countryCode: 'PK', lat: 30.38, lng: 69.35 },
  ta: { country: 'India', countryCode: 'IN', lat: 11.13, lng: 78.66 },
  te: { country: 'India', countryCode: 'IN', lat: 15.91, lng: 79.74 },
  ml: { country: 'India', countryCode: 'IN', lat: 10.85, lng: 76.27 },
  kn: { country: 'India', countryCode: 'IN', lat: 15.32, lng: 75.71 },
  mr: { country: 'India', countryCode: 'IN', lat: 19.75, lng: 75.71 },
  sw: { country: 'Tanzania', countryCode: 'TZ', lat: -6.37, lng: 34.89 },
  simple: { country: 'United States', countryCode: 'US', lat: 39.83, lng: -98.58 },
  commons: { country: 'United States', countryCode: 'US', lat: 39.83, lng: -98.58 },
  wikidata: { country: 'United States', countryCode: 'US', lat: 39.83, lng: -98.58 },
  meta: { country: 'United States', countryCode: 'US', lat: 39.83, lng: -98.58 },
};
