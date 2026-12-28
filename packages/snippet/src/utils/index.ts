/**
 * Utility functions for the Search Snippet Library
 */

import { AISearchClient } from '../api/ai-search.ts';
import { interpolate, mergeTranslations } from '../i18n/index.ts';
import type { Translations } from '../i18n/index.ts';
import type { SearchResult, SearchSnippetProps } from '../types/index.ts';

export { LOADING_MESSAGE_INTERVAL_MS, LOADING_MESSAGES } from './loading-messages.ts';

/**
 * Debounce function to limit API calls
 */
export type DebouncedFn<T extends (...args: unknown[]) => unknown> = ((
  ...args: Parameters<T>
) => void) & { cancel: () => void };

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): DebouncedFn<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  function executedFunction(...args: Parameters<T>) {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  }

  executedFunction.cancel = () => clearTimeout(timeout);

  return executedFunction;
}

/**
 * Sanitize HTML to prevent XSS attacks
 */
export function sanitizeHTML(html: string): string {
  return escapeHTML(html);
}

/**
 * Escape HTML entities. Safe for both element content and quoted
 * attribute values (encodes `"` and `'` in addition to `&`, `<`, `>`).
 */
export function escapeHTML(text: string): string {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Decode percent-encoded URLs for display
 */
export function formatDisplayUrl(url: string): string {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}

/**
 * Decode HTML entities (e.g., &#38; -> &, &amp; -> &)
 */
export function decodeHTMLEntities(text: string): string {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  return doc.documentElement.textContent || '';
}

/**
 * Format timestamp to readable date.
 *
 * Accepts an optional `Translations` map (or a `Required<Translations>`
 * already merged with defaults) so relative-time strings can be localized.
 * Falls back to built-in English if no translations are provided.
 */
export function formatTimestamp(timestamp: number, translations?: Translations): string {
  const t = mergeTranslations(translations);
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  // Less than a minute
  if (diff < 60000) {
    return t.justNow;
  }

  // Less than an hour
  if (diff < 3600000) {
    const minutes = Math.floor(diff / 60000);
    const template = minutes === 1 ? t.minuteAgo : t.minutesAgo;
    return interpolate(template, { n: minutes });
  }

  // Less than a day
  if (diff < 86400000) {
    const hours = Math.floor(diff / 3600000);
    const template = hours === 1 ? t.hourAgo : t.hoursAgo;
    return interpolate(template, { n: hours });
  }

  // Format as date
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Generate unique ID
 */
export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/**
 * Parse attributes from element
 */
export function parseAttribute(value: string | null, defaultValue: string): string {
  return value !== null ? value : defaultValue;
}

export function parseBooleanAttribute(value: string | null, defaultValue: boolean): boolean {
  if (value === null) return defaultValue;
  return value === 'true' || value === '';
}

export function parseNumberAttribute(value: string | null, defaultValue: number): number {
  if (value === null) return defaultValue;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? defaultValue : parsed;
}

/** Render a metadata-driven result icon when its slug is safe for a part token. */
export function renderResultIcon(value: unknown): string {
  if (typeof value !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return '';

  return `<span class="result-icon" part="result-icon result-icon-${value}" aria-hidden="true"></span>`;
}

/**
 * Parse the `chat-query-rewrite` attribute payload (a JSON object) into a
 * `SearchSnippetProps['chatQueryRewrite']`. Returns `undefined` when the
 * attribute is absent or invalid; logs a warning on invalid JSON or on
 * unknown shapes so misconfigurations surface during development.
 */
export function parseChatQueryRewriteAttribute(
  value: string | null,
  componentName: string
): SearchSnippetProps['chatQueryRewrite'] {
  if (value === null || value === '') {
    return undefined;
  }

  try {
    const parsed = JSON.parse(value) as unknown;
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('chat-query-rewrite must be a JSON object');
    }

    const candidate = parsed as Record<string, unknown>;
    const result: SearchSnippetProps['chatQueryRewrite'] = {};

    if (typeof candidate.enabled === 'boolean') {
      result.enabled = candidate.enabled;
    }
    if (typeof candidate.model === 'string') {
      result.model = candidate.model;
    }
    if (typeof candidate.rewritePrompt === 'string') {
      result.rewritePrompt = candidate.rewritePrompt;
    }

    return result;
  } catch (error) {
    console.error(`${componentName}: invalid chat-query-rewrite attribute`, error);
    return undefined;
  }
}

/**
 * Create custom event
 */
export function createCustomEvent<T>(name: string, detail: T): CustomEvent<T> {
  return new CustomEvent(name, {
    detail,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
}

interface ResultGroup {
  key: string;
  results: SearchResult[];
}

/** Group results by a metadata value while preserving first-seen order. */
export function groupResultsByMetadata(
  results: SearchResult[],
  field: string,
  otherLabel = 'Other'
): ResultGroup[] {
  const groups = new Map<string, SearchResult[]>();

  for (const result of results) {
    const raw = result.metadata?.[field];
    const key =
      raw === undefined || raw === null || String(raw).trim() === '' ? otherLabel : String(raw);
    const group = groups.get(key);
    if (group) group.push(result);
    else groups.set(key, [result]);
  }

  return [...groups].map(([key, groupedResults]) => ({ key, results: groupedResults }));
}

/** Render grouped results with indexes matching their displayed order. */
export function renderResultGroups(
  groups: ResultGroup[],
  renderResult: (result: SearchResult, index: number) => string
): string {
  let index = 0;
  return groups
    .map(
      (group, groupIndex) => `
        <div class="result-group" role="group" aria-labelledby="result-group-label-${groupIndex}">
          <div class="result-group-header" id="result-group-label-${groupIndex}" role="presentation">${escapeHTML(group.key)}</div>
          ${group.results.map((result) => renderResult(result, index++)).join('')}
        </div>
      `
    )
    .join('');
}

/**
 * Create API client
 */
export function createClient(apiUrl: string): AISearchClient {
  if (!apiUrl) {
    throw new Error('API URL is required');
  }

  return new AISearchClient(apiUrl);
}
