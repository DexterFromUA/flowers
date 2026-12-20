import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import * as rootParams from 'next/root-params';
import { region } from '@/shared/config/region';
import { getLocalizedMessages } from './messages.server';
import { routing } from './routing';

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());
  const validLocale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale: validLocale,
    messages: await getLocalizedMessages(validLocale),
    timeZone: region.timeZone,
  };
});
