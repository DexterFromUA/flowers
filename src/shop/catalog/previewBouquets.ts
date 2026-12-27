import type { StaticImageData } from 'next/image';
import type { BouquetPresentation } from './BouquetOptions/previewOptions';
import blushPhoto from '../../../design/stitch/images/bouquet_blush_peony.jpg';
import sagePhoto from '../../../design/stitch/images/bouquet_sage_meadow.jpg';
import driedPhoto from '../../../design/stitch/images/bouquet_dried_wreath.jpg';
import gardenPhoto from '../../../design/stitch/images/hero_floral_bouquet.jpg';
import ivoryPhoto from '../../../design/stitch/images/bouquet_ivory_ranunculus.jpg';
import terracottaPhoto from '../../../design/stitch/images/bouquet_terracotta_dahlia.jpg';

export type PreviewBouquetId = 'blush' | 'sage' | 'dried' | 'garden' | 'ivory' | 'terracotta';
export type PreviewBouquetCategory = 'hand-tied' | 'vase' | 'dried';

export interface PreviewBouquet {
  id: PreviewBouquetId;
  image: StaticImageData;
  price: number;
  petitePrice: number;
  grandPrice: number;
  presentation: BouquetPresentation;
  category: PreviewBouquetCategory;
  availability: 'ready' | 'readyVase' | 'limitedVase' | 'daily';
}

// Local visual examples from the Stitch reference.
export const previewBouquets = {
  blush: {
    id: 'blush',
    image: blushPhoto,
    price: 125000,
    petitePrice: 95000,
    grandPrice: 175000,
    presentation: 'wrap',
    category: 'hand-tied',
    availability: 'ready',
  },
  sage: {
    id: 'sage',
    image: sagePhoto,
    price: 155000,
    petitePrice: 115000,
    grandPrice: 205000,
    presentation: 'vase',
    category: 'vase',
    availability: 'readyVase',
  },
  dried: {
    id: 'dried',
    image: driedPhoto,
    price: 105000,
    petitePrice: 85000,
    grandPrice: 145000,
    presentation: 'wrap',
    category: 'dried',
    availability: 'daily',
  },
  garden: {
    id: 'garden',
    image: gardenPhoto,
    price: 185000,
    petitePrice: 145000,
    grandPrice: 245000,
    presentation: 'vase',
    category: 'vase',
    availability: 'readyVase',
  },
  ivory: {
    id: 'ivory',
    image: ivoryPhoto,
    price: 120000,
    petitePrice: 95000,
    grandPrice: 165000,
    presentation: 'wrap',
    category: 'hand-tied',
    availability: 'ready',
  },
  terracotta: {
    id: 'terracotta',
    image: terracottaPhoto,
    price: 195000,
    petitePrice: 155000,
    grandPrice: 255000,
    presentation: 'vase',
    category: 'vase',
    availability: 'limitedVase',
  },
} as const satisfies Record<PreviewBouquetId, PreviewBouquet>;

export const catalogPreviewBouquets = [
  previewBouquets.blush,
  previewBouquets.garden,
  previewBouquets.sage,
  previewBouquets.ivory,
  previewBouquets.terracotta,
  previewBouquets.dried,
] as const;

export function isPreviewBouquetId(id: string): id is PreviewBouquetId {
  return Object.hasOwn(previewBouquets, id);
}

export function previewBouquetHref(id: PreviewBouquetId) {
  return `/bouquets/${id}`;
}

// Local product associations for the existing catalog design examples.
export const previewMenuBouquets: Record<string, readonly PreviewBouquetId[]> = {
  signature: ['blush', 'garden', 'terracotta'],
  mono: ['blush', 'ivory'],
  vases: ['garden', 'sage', 'terracotta'],
  dried: ['dried'],
};
