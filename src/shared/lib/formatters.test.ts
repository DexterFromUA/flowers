import { describe, expect, it } from 'vitest';
import { formatCalendarDate, formatDateTime, formatMoney, normalizePhone } from './formatters';

describe('regional formatting', () => {
  it('formats money from integer minor units for different currencies', () => {
    expect(formatMoney(12345, 'en', 'USD')).toBe('$123.45');
    expect(formatMoney(12345, 'en', 'JPY')).toContain('12,345');
    expect(() => formatMoney(1.5)).toThrow(RangeError);
  });

  it('formats batch costs beyond safe number precision exactly', () => {
    expect(formatMoney(900719925474099301n, 'en', 'USD')).toBe('$9,007,199,254,740,993.01');
    expect(formatMoney(-1n, 'en', 'USD')).toBe('-$0.01');
    expect(formatMoney(12345n, 'en', 'JPY')).toContain('12,345');
  });

  it('uses the hryvnia symbol for Ukrainian monetary values', () => {
    expect(formatMoney(125000, 'uk', 'UAH')).toBe('1\u00a0250,00\u00a0₴');
  });

  it('uses the store time zone for instants and preserves calendar dates', () => {
    expect(
      formatDateTime('2026-01-01T00:30:00Z', 'en', {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }),
    ).toBe('02:30');
    expect(formatCalendarDate('2026-01-01', 'en')).toContain('Jan 1');
    expect(() => formatCalendarDate('2026-02-30')).toThrow(RangeError);
  });

  it('normalizes Ukrainian phone numbers and rejects invalid numbers', () => {
    expect(normalizePhone('067 123 45 67')).toBe('+380671234567');
    expect(normalizePhone('123')).toBeNull();
  });
});
