import { previewBouquets } from '@/shop/catalog/previewBouquets';
import type {
  BouquetPresentation,
  BouquetSize,
} from '@/shop/catalog/BouquetOptions/previewOptions';

// Illustrative options and amounts used by the Stitch-style visual preview.
export const builderMoods = {
  blush: { image: previewBouquets.blush.image, tone: 'rose' },
  sage: { image: previewBouquets.sage.image, tone: 'sage' },
  rosewood: { image: previewBouquets.garden.image, tone: 'tobago' },
  ivory: { image: previewBouquets.dried.image, tone: 'ivory' },
} as const;

export const builderBlooms = {
  peony: 35000,
  rose: 30000,
  ranunculus: 22500,
  cosmos: 20000,
  strawflower: 18000,
} as const;

export const builderFoliage = {
  eucalyptus: 15000,
  olive: 17500,
  sweetPea: 20000,
} as const;

export const builderSizePrices = {
  petite: 32500,
  standard: 50000,
  grand: 80000,
} as const satisfies Record<BouquetSize, number>;

export type BuilderMood = keyof typeof builderMoods;
export type BuilderBloom = keyof typeof builderBlooms;
export type BuilderFoliage = keyof typeof builderFoliage;

export interface BuilderPreviewSelection {
  mood: BuilderMood;
  blooms: BuilderBloom[];
  foliage: BuilderFoliage[];
  size: BouquetSize;
  presentation: BouquetPresentation;
}

export const builderPresets: Record<BuilderMood, BuilderPreviewSelection> = {
  blush: {
    mood: 'blush',
    blooms: ['peony', 'rose'],
    foliage: ['eucalyptus'],
    size: 'standard',
    presentation: 'wrap',
  },
  sage: {
    mood: 'sage',
    blooms: ['cosmos'],
    foliage: ['olive', 'eucalyptus'],
    size: 'petite',
    presentation: 'vase',
  },
  rosewood: {
    mood: 'rosewood',
    blooms: ['rose', 'ranunculus'],
    foliage: ['sweetPea'],
    size: 'grand',
    presentation: 'vase',
  },
  ivory: {
    mood: 'ivory',
    blooms: ['strawflower'],
    foliage: ['eucalyptus'],
    size: 'standard',
    presentation: 'wrap',
  },
};
