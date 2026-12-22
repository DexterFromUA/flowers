import { describe, expect, it } from 'vitest';
import { parse, TYPE, type MessageFormatElement } from '@formatjs/icu-messageformat-parser';
import { localMessages } from './dictionaries';
import { routing } from './routing';

type MessageTree = { [key: string]: string | MessageTree };

function flattenMessages(tree: MessageTree, prefix = ''): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tree).flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return typeof value === 'string'
        ? [[path, value]]
        : Object.entries(flattenMessages(value, path));
    }),
  );
}

function messageSignature(elements: MessageFormatElement[]): string[] {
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
  return [...argumentsFound].sort();
}

describe('local dictionaries', () => {
  it('uses Ukrainian as the default and supports English', () => {
    expect(routing.defaultLocale).toBe('uk');
    expect(routing.locales).toEqual(['uk', 'en']);
  });

  it('keeps identical translation keys and ICU parameters in both languages', () => {
    const english = flattenMessages(localMessages.en);
    const ukrainian = flattenMessages(localMessages.uk);

    expect(Object.keys(ukrainian).sort()).toEqual(Object.keys(english).sort());

    for (const [key, message] of Object.entries(english)) {
      const translation = ukrainian[key];
      expect(message.trim(), key).not.toBe('');
      expect(translation?.trim(), key).toBeTruthy();
      expect(messageSignature(parse(translation ?? '')), key).toEqual(
        messageSignature(parse(message)),
      );
    }
  });
});
