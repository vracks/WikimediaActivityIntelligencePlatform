export interface BurstAlert {
  id: string;
  title: string;
  wiki: string;
  wikiLanguage: string;
  currentRate: number;   // edits per minute
  baselineRate: number;  // edits per minute (5-min avg)
  multiplier: number;    // currentRate / baselineRate
  startedAt: number;
  lastEditAt: number;
  editCount: number;
  topEditors: string[];
  url: string;
}

export interface BurstAlertUpdate {
  timestamp: number;
  alerts: BurstAlert[];
}
