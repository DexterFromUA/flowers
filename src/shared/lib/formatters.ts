import { parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js';
import { region, type Locale } from '@/shared/config/region';

export function formatMoney(
  minorUnits: number | bigint,
  locale: Locale = region.defaultLocale,
  currency: string = region.currency,
): string {
  if (typeof minorUnits === 'number' && !Number.isSafeInteger(minorUnits))
    throw new RangeError('Money must use integer minor units.');

  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    // Keep the hryvnia symbol identical between server and browser ICU data.
    currencyDisplay: currency.toUpperCase() === 'UAH' ? 'narrowSymbol' : 'symbol',
  });
  const digits = formatter.resolvedOptions().maximumFractionDigits;
  if (typeof minorUnits === 'number') return formatter.format(minorUnits / 10 ** (digits ?? 0));
  const scale = 10n ** BigInt(digits ?? 0);
  const absolute = minorUnits < 0n ? -minorUnits : minorUnits;
  const whole = absolute / scale;
  const signedWhole = minorUnits < 0n ? (whole === 0n ? -0 : -whole) : whole;
  const fraction = String(absolute % scale).padStart(digits ?? 0, '0');
  return formatter
    .formatToParts(signedWhole)
    .map((part) => (part.type === 'fraction' ? fraction : part.value))
    .join('');
}

export function formatNumber(
  value: number,
  locale: Locale = region.defaultLocale,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

export function formatDateTime(
  value: Date | string,
  locale: Locale = region.defaultLocale,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeStyle: 'short' },
  timeZone: string = region.timeZone,
): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(new Date(value));
}

export function formatCalendarDate(value: string, locale: Locale = region.defaultLocale): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Expected an ISO calendar date.');

  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new RangeError('Invalid calendar date.');
  }

  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}

export function normalizePhone(
  value: string,
  country: CountryCode = region.country,
): string | null {
  const phone = parsePhoneNumberFromString(value, country);
  return phone?.isValid() ? phone.number : null;
}

export function formatPhone(value: string, country: CountryCode = region.country): string {
  const phone = parsePhoneNumberFromString(value, country);
  return phone?.isValid() ? phone.formatInternational() : value;
}
