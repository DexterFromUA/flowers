'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { ChoiceChip } from '@/shared/ui/ChoiceChip';
import { Input } from '@/shared/ui/Input';
import { OptionCard } from '@/shared/ui/OptionCard';
import { Section } from '@/shared/ui/Section';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { useToast } from '@/shared/ui/Toast';
import { formatMoney } from '@/shared/lib/formatters';
import {
  BouquetPresentationChoices,
  BouquetSizeChoices,
  previewVasePrice,
} from '@/shop/catalog/BouquetOptions';
import {
  builderBlooms,
  builderFoliage,
  builderMoods,
  builderPresets,
  builderSizePrices,
  type BuilderBloom,
  type BuilderFoliage,
  type BuilderMood,
  type BuilderPreviewSelection,
} from './builderPreviewData';
import { BuilderPreview } from './BuilderPreview';
import styles from './BouquetBuilder.module.css';

const moods = Object.keys(builderMoods) as BuilderMood[];
const blooms = Object.keys(builderBlooms) as BuilderBloom[];
const foliage = Object.keys(builderFoliage) as BuilderFoliage[];

function toggle<T>(items: T[], item: T): T[] {
  return items.includes(item) ? items.filter((value) => value !== item) : [...items, item];
}

export function BouquetBuilderPage() {
  const t = useTranslations('shop.builder');
  const detail = useTranslations('shop.bouquetDetail');
  const cart = useTranslations('shop.layout.cart');
  const locale = useLocale();
  const showToast = useToast();
  const [selection, setSelection] = useState<BuilderPreviewSelection>(builderPresets.blush);

  // These amounts only demonstrate the live summary in the supplied design.
  const previewTotal =
    builderSizePrices[selection.size] +
    selection.blooms.reduce((sum, id) => sum + builderBlooms[id], 0) +
    selection.foliage.reduce((sum, id) => sum + builderFoliage[id], 0) +
    (selection.presentation === 'vase' ? previewVasePrice : 0);
  const priceLabel = formatMoney(previewTotal, locale);
  const extra = (price: number) => `+${formatMoney(price, locale)}`;

  function surprise() {
    const alternatives = moods.filter((mood) => mood !== selection.mood);
    const picked = alternatives[Math.floor(Math.random() * alternatives.length)] ?? 'blush';
    setSelection(builderPresets[picked]);
  }

  return (
    <main id="top">
      <Section className={styles.introSection} aria-labelledby="builder-title">
        <div className={styles.intro}>
          <div className={styles.introCopy}>
            <Badge variant="botanical">{t('label')}</Badge>
            <h1 id="builder-title" className={styles.title}>
              {t('title')}
            </h1>
            <p>{t('description')}</p>
          </div>
          <Button variant="secondary" size="lg" onClick={surprise}>
            <Sparkles className={styles.icon} aria-hidden="true" />
            {t('surprise')}
          </Button>
        </div>
      </Section>

      <Section className={styles.builderSection} aria-label={t('controlsLabel')}>
        <SplitLayout
          ratio="secondary-wide"
          className={styles.builderSplit}
          primary={<BuilderPreview selection={selection} priceLabel={priceLabel} />}
          secondary={
            <div className={styles.controls}>
              <fieldset className={styles.step}>
                <legend className={styles.stepHeading}>
                  <span>{t('steps.mood.title')}</span>
                  <span className={styles.stepHint}>{t('steps.mood.hint')}</span>
                </legend>
                <div className={styles.moodGrid}>
                  {moods.map((mood) => (
                    <OptionCard
                      key={mood}
                      name="builder-mood"
                      value={mood}
                      checked={selection.mood === mood}
                      onChange={() => setSelection((current) => ({ ...current, mood }))}
                      label={t(`moods.${mood}.title`)}
                      description={t(`moods.${mood}.description`)}
                      leading={
                        <span className={styles.moodSwatch} data-tone={builderMoods[mood].tone} />
                      }
                      className={styles.moodChoice}
                    />
                  ))}
                </div>
              </fieldset>

              <fieldset className={styles.step}>
                <legend className={styles.stepHeading}>
                  <span>{t('steps.blooms.title')}</span>
                  <span className={styles.stepHint}>{t('steps.blooms.hint')}</span>
                </legend>
                <div className={styles.chips}>
                  {blooms.map((id) => (
                    <ChoiceChip
                      key={id}
                      selected={selection.blooms.includes(id)}
                      onClick={() =>
                        setSelection((current) => ({
                          ...current,
                          blooms: toggle(current.blooms, id),
                        }))
                      }
                    >
                      {t(`blooms.${id}`)} ({extra(builderBlooms[id])})
                    </ChoiceChip>
                  ))}
                </div>
              </fieldset>

              <fieldset className={styles.step}>
                <legend className={styles.stepHeading}>
                  <span>{t('steps.foliage.title')}</span>
                  <span className={styles.stepHint}>{t('steps.foliage.hint')}</span>
                </legend>
                <div className={styles.chips}>
                  {foliage.map((id) => (
                    <ChoiceChip
                      key={id}
                      tone="sage"
                      selected={selection.foliage.includes(id)}
                      onClick={() =>
                        setSelection((current) => ({
                          ...current,
                          foliage: toggle(current.foliage, id),
                        }))
                      }
                    >
                      {t(`foliage.${id}`)} ({extra(builderFoliage[id])})
                    </ChoiceChip>
                  ))}
                </div>
              </fieldset>

              <fieldset className={styles.step}>
                <legend className={styles.stepHeading}>{t('steps.format.title')}</legend>
                <div className={styles.formatChoices}>
                  <BouquetSizeChoices
                    name="builder-size"
                    value={selection.size}
                    onChange={(size) => setSelection((current) => ({ ...current, size }))}
                    priceLabels={{
                      petite: extra(builderSizePrices.petite),
                      standard: extra(builderSizePrices.standard),
                      grand: extra(builderSizePrices.grand),
                    }}
                  />
                  <BouquetPresentationChoices
                    name="builder-presentation"
                    value={selection.presentation}
                    onChange={(presentation) =>
                      setSelection((current) => ({ ...current, presentation }))
                    }
                    vasePriceLabel={extra(previewVasePrice)}
                  />
                </div>
              </fieldset>

              <div className={styles.purchase}>
                <Input
                  label={detail('noteLabel')}
                  placeholder={t('notePlaceholder')}
                  className={styles.note}
                />
                <Button
                  size="lg"
                  onClick={() => showToast({ variant: 'info', message: cart('previewMessage') })}
                >
                  {t('addToCart', { price: priceLabel })}
                </Button>
              </div>
            </div>
          }
        />
      </Section>
    </main>
  );
}
