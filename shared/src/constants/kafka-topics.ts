export const KAFKA_TOPICS = {
  RAW_EDITS: 'wikimedia.raw.edits',
  RAW_ALL: 'wikimedia.raw.all',
  ENRICHED_GEO: 'wikimedia.enriched.geo',
  AGGREGATED_RATES: 'wikimedia.aggregated.rates',
  ALERTS_BURSTS: 'wikimedia.alerts.bursts',
} as const;

export const KAFKA_CONSUMER_GROUPS = {
  EDIT_AGGREGATOR: 'wai-edit-aggregator',
  TRENDING: 'wai-trending',
  BURST_DETECTOR: 'wai-burst-detector',
  GEO_RESOLVER: 'wai-geo-resolver',
} as const;
