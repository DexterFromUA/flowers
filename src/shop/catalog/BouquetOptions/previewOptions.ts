// Shared size and presentation values for the visual previews.
export const bouquetStemCounts = {
  petite: 12,
  standard: 18,
  grand: 26,
} as const;

export const bouquetSizes = ['petite', 'standard', 'grand'] as const;
export type BouquetSize = (typeof bouquetSizes)[number];

export const bouquetPresentations = ['wrap', 'vase'] as const;
export type BouquetPresentation = (typeof bouquetPresentations)[number];

export const previewVasePrice = 45000;
