import type { Locale } from '@/shared/config/region';
import en from './messages/en.json';
import uk from './messages/uk.json';

export type Messages = typeof en;

export const localMessages: Record<Locale, Messages> = { en, uk };
