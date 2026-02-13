import { WindowSize } from '../enums/window-size.js';

export interface EditRateEntry {
  key: string;
  count: number;
  rate: number; // edits per minute
}

export interface EditRateMetrics {
  window: WindowSize;
  timestamp: number;
  totalEdits: number;
  totalRate: number;
  byCountry: EditRateEntry[];
  byLanguage: EditRateEntry[];
  byProject: EditRateEntry[];
}

export interface EditorTypeMetrics {
  timestamp: number;
  window: WindowSize;
  anonymous: number;
  registered: number;
  bot: number;
  total: number;
}

export interface AggregatedMetrics {
  editRate: EditRateMetrics;
  editorTypes: EditorTypeMetrics;
}
