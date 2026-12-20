import type { Locale } from '@/shared/config/region';
import { parse, TYPE, type MessageFormatElement } from '@formatjs/icu-messageformat-parser';
import en from './messages/en.json';
import uk from './messages/uk.json';

export type Messages = typeof en;
export type MessageTree = { [key: string]: string | MessageTree };

export const localMessages: Record<Locale, Messages> = { en, uk };
export const MAX_LANGUAGE_PACK_SIZE = 128 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function messageSignature(elements: MessageFormatElement[]): string {
  const argumentsFound = new Set<string>();

  function visit(items: MessageFormatElement[]) {
    for (const item of items) {
      if (item.type === TYPE.literal || item.type === TYPE.pound) continue;
      argumentsFound.add(`${item.type}:${item.value}`);

      if (item.type === TYPE.plural || item.type === TYPE.select) {
        for (const option of Object.values(item.options)) visit(option.value);
      } else if (item.type === TYPE.tag) {
        visit(item.children);
      }
    }
  }

  visit(elements);
  return [...argumentsFound].sort().join('|');
}

function isValidMessage(source: string, translation: unknown): translation is string {
  if (typeof translation !== 'string' || !translation.trim()) return false;

  try {
    return messageSignature(parse(source)) === messageSignature(parse(translation));
  } catch {
    return false;
  }
}

function isKnownPack(base: MessageTree, candidate: unknown): candidate is MessageTree {
  if (!isRecord(candidate)) return false;

  return Object.entries(candidate).every(([key, value]) => {
    if (!Object.hasOwn(base, key)) return false;
    const original = base[key];
    return typeof original === 'string'
      ? isValidMessage(original, value)
      : original !== undefined && isKnownPack(original, value);
  });
}

export function parseLanguagePack(text: string): MessageTree | null {
  if (new TextEncoder().encode(text).byteLength > MAX_LANGUAGE_PACK_SIZE) return null;

  try {
    const value: unknown = JSON.parse(text);
    return isKnownPack(en, value) && Object.keys(value).length > 0 ? value : null;
  } catch {
    return null;
  }
}

function mergeTree(base: MessageTree, overrides: unknown): MessageTree {
  const source = isRecord(overrides) ? overrides : {};

  return Object.fromEntries(
    Object.entries(base).map(([key, value]) => {
      const override = Object.hasOwn(source, key) ? source[key] : undefined;
      if (typeof value === 'string') {
        return [key, isValidMessage(value, override) ? override : value];
      }

      return [key, mergeTree(value, override)];
    }),
  );
}

export function mergeLanguagePack(locale: Locale, overrides: unknown): Messages {
  // The traversal follows the local schema, so the merged result has every typed key.
  return mergeTree(localMessages[locale], overrides) as Messages;
}
