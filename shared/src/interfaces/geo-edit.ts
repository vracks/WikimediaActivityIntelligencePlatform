export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GeoEdit {
  id: string;
  timestamp: number;
  title: string;
  wiki: string;
  user: string;
  location: GeoPoint;
  country: string;
  city?: string;
  weight: number;
}

export interface HeatmapData {
  timestamp: number;
  points: GeoEdit[];
}
