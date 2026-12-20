import { z } from 'zod';
import { region, type Locale } from '@/shared/config/region';
import { requiredTextSchema } from '@/shared/validation/common';

export const productTranslationSchema = z.object({
  name: requiredTextSchema,
  description: z.string().trim(),
});

export const localizedProductContentSchema = z.object({
  uk: productTranslationSchema,
  en: productTranslationSchema.optional(),
});

export type LocalizedProductContent = z.infer<typeof localizedProductContentSchema>;

export function getProductTranslation(content: LocalizedProductContent, locale: Locale) {
  return content[locale] ?? content[region.defaultLocale];
}
