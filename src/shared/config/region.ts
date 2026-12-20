export const locales = ['uk', 'en'] as const;

export type Locale = (typeof locales)[number];

export const region = {
  defaultLocale: 'uk',
  currency: 'UAH',
  timeZone: 'Europe/Kyiv',
  country: 'UA',
} as const satisfies {
  defaultLocale: Locale;
  currency: string;
  timeZone: string;
  country: string;
};

export const localeNames: Record<Locale, string> = {
  uk: 'Українська',
  en: 'English',
};

export const openGraphLocales: Record<Locale, string> = {
  uk: 'uk_UA',
  en: 'en_GB',
};
