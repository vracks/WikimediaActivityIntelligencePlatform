import {
  WikimediaRawEvent,
  EnrichedEditEvent,
  EventType,
  EditorType,
  parseWiki,
  isAnonymousUser,
  buildArticleUrl,
} from '@wai/shared';
import crypto from 'node:crypto';

function classifyEventType(type: string): EventType | null {
  switch (type) {
    case 'edit': return EventType.Edit;
    case 'new': return EventType.New;
    case 'log': return EventType.Log;
    case 'categorize': return EventType.Categorize;
    case 'external': return EventType.ExternalLink;
    default: return null;
  }
}

function classifyEditorType(user: string, bot: boolean): EditorType {
  if (bot) return EditorType.Bot;
  if (isAnonymousUser(user)) return EditorType.Anonymous;
  return EditorType.Registered;
}

export function enrichEvent(raw: WikimediaRawEvent): EnrichedEditEvent | null {
  const eventType = classifyEventType(raw.type);
  if (!eventType) return null;

  const parsed = parseWiki(raw.wiki);
  const byteDiff = (raw.length?.new ?? 0) - (raw.length?.old ?? 0);

  return {
    id: raw.meta?.id || crypto.randomUUID(),
    timestamp: raw.timestamp * 1000,
    type: eventType,
    title: raw.title,
    wiki: raw.wiki,
    wikiProject: parsed.project,
    wikiLanguage: parsed.language,
    user: raw.user,
    editorType: classifyEditorType(raw.user, raw.bot),
    bot: raw.bot,
    minor: raw.minor,
    byteDiff,
    comment: raw.comment || '',
    serverUrl: raw.server_url,
    namespace: raw.namespace,
  };
}

export function isEditOrNew(event: EnrichedEditEvent): boolean {
  return event.type === EventType.Edit || event.type === EventType.New;
}
