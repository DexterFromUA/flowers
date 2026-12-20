import { z } from 'zod';
import { normalizePhone } from '@/shared/lib/formatters';
import { locales } from '@/shared/config/region';

export const requiredTextSchema = z.string().trim().min(1, { error: 'required' });
export const emailSchema = z.email({ error: 'invalidEmail' });
export const localeSchema = z.enum(locales, { error: 'invalidLocale' });
export const phoneSchema = z.string().transform((value, context) => {
  const phone = normalizePhone(value);
  if (phone) return phone;
  context.addIssue({ code: 'custom', message: 'invalidPhone' });
  return z.NEVER;
});
