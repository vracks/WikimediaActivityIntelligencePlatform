import { WIKI_LANGUAGE_MAP, CountryCentroid } from '@wai/shared';
import { GeoResult } from './geoip-resolver.js';

/**
 * Maps a wiki language code to a country centroid.
 * Used as a geographic proxy for registered users who don't expose IPs.
 */
export function mapLanguageToCountry(wikiLanguage: string): GeoResult | null {
  const mapping: CountryCentroid | undefined = WIKI_LANGUAGE_MAP[wikiLanguage];
  if (!mapping) return null;

  return {
    country: mapping.country,
    countryCode: mapping.countryCode,
    location: { lat: mapping.lat, lng: mapping.lng },
  };
}
