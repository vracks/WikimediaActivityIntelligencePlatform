import { PROJECT_TYPES } from '../constants/project-types.js';

export interface ParsedWiki {
  language: string;
  project: string;
}

/**
 * Parses a wiki identifier like "enwiki", "dewiktionary", "commonswiki"
 * into its language and project components.
 */
export function parseWiki(wiki: string): ParsedWiki {
  for (const projectKey of Object.keys(PROJECT_TYPES)) {
    if (wiki.endsWith(projectKey)) {
      const language = wiki.slice(0, -projectKey.length) || projectKey;
      return { language, project: projectKey };
    }
  }

  // Special cases
  if (wiki.endsWith('wiki')) {
    const language = wiki.slice(0, -4);
    return { language: language || 'en', project: 'wikipedia' };
  }

  return { language: 'unknown', project: 'unknown' };
}

/**
 * Builds a URL for a wiki article given server URL and title.
 */
export function buildArticleUrl(serverUrl: string, title: string): string {
  return `${serverUrl}/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
}
