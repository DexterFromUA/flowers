import { z } from 'zod';
import { MAX_LANGUAGE_PACK_SIZE, parseLanguagePack } from '@/shared/i18n/dictionaries';
import { localeSchema } from './common';

export const languagePackSchema = z.object({
  locale: localeSchema,
  messages: z
    .string()
    .max(MAX_LANGUAGE_PACK_SIZE, { error: 'languagePackTooLarge' })
    .refine((text) => parseLanguagePack(text) !== null, { error: 'invalidLanguagePack' }),
});

export type LanguagePackInput = z.input<typeof languagePackSchema>;
