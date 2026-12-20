import { describe, expect, it } from 'vitest';
import { localMessages, mergeLanguagePack, parseLanguagePack } from './dictionaries';
import { routing } from './routing';

describe('language packs', () => {
  it('uses Ukrainian as the default and validates the bundled dictionaries', () => {
    expect(routing.defaultLocale).toBe('uk');
    expect(parseLanguagePack(JSON.stringify(localMessages.uk))).toEqual(localMessages.uk);
    expect(parseLanguagePack(JSON.stringify(localMessages.en))).toEqual(localMessages.en);
  });

  it('overlays a partial dictionary and retains missing translations', () => {
    const messages = mergeLanguagePack('uk', { common: { close: 'Готово' } });
    expect(messages.common.close).toBe('Готово');
    expect(messages.common.retry).toBe(localMessages.uk.common.retry);
  });

  it('rejects unknown keys, broken ICU syntax and unexpected interpolation arguments', () => {
    expect(parseLanguagePack('{"common":{"unknown":"abc"}}')).toBeNull();
    expect(parseLanguagePack('{"common":{"close":"{broken"}}')).toBeNull();
    expect(parseLanguagePack('{"common":{"close":"{name}"}}')).toBeNull();
  });

  it('falls back if a stored translation is invalid after a schema change', () => {
    const messages = mergeLanguagePack('en', { common: { close: '{name}', unknown: 'old' } });
    expect(messages).toEqual(localMessages.en);
  });
});
