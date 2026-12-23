import { region, type Locale } from '@/shared/config/region';

export interface PreviewDeliveryDate {
  id: string;
  label: string;
  description: string;
}

// Calendar labels for the four visual delivery choices, in the shop time zone.
export function getPreviewDeliveryDates(
  locale: Locale,
  today: string,
  tomorrow: string,
): PreviewDeliveryDate[] {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: region.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const year = Number(parts.find(({ type }) => type === 'year')?.value);
  const month = Number(parts.find(({ type }) => type === 'month')?.value);
  const day = Number(parts.find(({ type }) => type === 'day')?.value);
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const weekdayFormatter = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });

  return Array.from({ length: 4 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1, day + index));
    const weekday = weekdayFormatter.format(date);
    const weekdayLabel = weekday.charAt(0).toLocaleUpperCase(locale) + weekday.slice(1);

    return {
      id: date.toISOString().slice(0, 10),
      label: index === 0 ? today : index === 1 ? tomorrow : weekdayLabel,
      description: dateFormatter.format(date),
    };
  });
}

export const previewDeliveryWindows = [
  { id: 'morning', time: '09:00–12:00' },
  { id: 'afternoon', time: '13:00–16:00' },
  { id: 'evening', time: '16:00–19:00' },
] as const;
