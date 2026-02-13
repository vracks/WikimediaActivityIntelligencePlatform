import { EditorType } from '../enums/editor-type.js';
import { EventType } from '../enums/event-type.js';

/** Raw event from Wikimedia EventStreams */
export interface WikimediaRawEvent {
  $schema: string;
  meta: {
    uri: string;
    request_id: string;
    id: string;
    dt: string;
    domain: string;
    stream: string;
    topic: string;
    partition: number;
    offset: number;
  };
  id: number;
  type: string;
  namespace: number;
  title: string;
  title_url: string;
  comment: string;
  timestamp: number;
  user: string;
  bot: boolean;
  notify_url: string;
  minor: boolean;
  patrolled: boolean;
  length?: { old: number | null; new: number | null };
  revision?: { old: number | null; new: number | null };
  server_url: string;
  server_name: string;
  server_script_path: string;
  wiki: string;
  parsedcomment: string;
}

/** Enriched event after classification */
export interface EnrichedEditEvent {
  id: string;
  timestamp: number;
  type: EventType;
  title: string;
  wiki: string;
  wikiProject: string;
  wikiLanguage: string;
  user: string;
  editorType: EditorType;
  bot: boolean;
  minor: boolean;
  byteDiff: number;
  comment: string;
  serverUrl: string;
  namespace: number;
}
