export const locales = ['uk', 'en'] as const;

export type Locale = (typeof locales)[number];

export const region = {
  defaultLocale: 'uk',
  currency: 'UAH',
  timeZone: 'Europe/Kyiv',
  country: 'UA',
  callingCode: '+380',
} as const satisfies {
  defaultLocale: Locale;
  currency: string;
  timeZone: string;
  country: string;
  callingCode: string;
};

export const localeNames: Record<Locale, string> = {
  uk: 'Українська',
  en: 'English',
};

export const openGraphLocales: Record<Locale, string> = {
  uk: 'uk_UA',
  en: 'en_GB',
};
