'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { PlaybookTheme } from './Playbook';
import styles from './Playbook.module.css';

const brandColors = [
  { label: 'Fantasy', token: '--palette-fantasy' },
  { label: 'Rose', token: '--palette-rose' },
  { label: 'Vanilla Ice', token: '--palette-vanilla-ice' },
  { label: 'Silver Sand', token: '--palette-silver-sand' },
  { label: 'Tobago', token: '--palette-tobago' },
] as const;

const semanticColors = [
  { label: 'background', token: '--color-background' },
  { label: 'surface', token: '--color-surface' },
  { label: 'muted', token: '--color-surface-muted' },
  { label: 'raised', token: '--color-surface-raised' },
  { label: 'alternate', token: '--color-surface-alternate' },
  { label: 'alternateSoft', token: '--color-surface-alternate-soft' },
  { label: 'text', token: '--color-text-primary' },
  { label: 'secondaryText', token: '--color-text-secondary' },
  { label: 'accent', token: '--color-accent' },
  { label: 'accentHover', token: '--color-accent-hover' },
  { label: 'highlight', token: '--color-highlight' },
  { label: 'highlightSoft', token: '--color-highlight-soft' },
  { label: 'border', token: '--color-border' },
  { label: 'borderStrong', token: '--color-border-strong' },
  { label: 'focus', token: '--color-focus-ring' },
  { label: 'footer', token: '--color-footer' },
  { label: 'footerText', token: '--color-footer-text' },
  { label: 'footerSecondary', token: '--color-footer-secondary' },
  { label: 'footerAccent', token: '--color-footer-accent' },
  { label: 'footerBorder', token: '--color-footer-border' },
  { label: 'success', token: '--color-success' },
  { label: 'warning', token: '--color-warning' },
  { label: 'danger', token: '--color-danger' },
  { label: 'info', token: '--color-info' },
] as const;

const spacingTokens = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24].map((size) => `--space-${size}`);
const radiusTokens = [
  '--radius-none',
  '--radius-sm',
  '--radius-base',
  '--radius-md',
  '--radius-lg',
  '--radius-xl',
  '--radius-full',
];
const shadowTokens = ['--shadow-none', '--shadow-sm', '--shadow-md', '--shadow-lg'];
const fontTokens = [
  '--font-size-display',
  '--font-size-headline',
  '--font-size-5xl',
  '--font-size-4xl',
  '--font-size-3xl',
  '--font-size-2xl',
  '--font-size-xl',
  '--font-size-lg',
  '--font-size-md',
  '--font-size-sm',
  '--font-size-xs',
];
const motionTokens = [
  '--duration-fast',
  '--duration-normal',
  '--duration-surface-exit',
  '--duration-slow',
  '--duration-spinner',
  '--easing-standard',
  '--easing-enter',
  '--easing-exit',
];
const layerTokens = [
  '--layer-base',
  '--layer-sticky',
  '--layer-dropdown',
  '--layer-overlay',
  '--layer-modal',
  '--layer-toast',
  '--layer-tooltip',
];
const layoutTokens = [
  '--layout-shop-max-width',
  '--layout-crm-max-width',
  '--layout-crm-sidebar-width',
  '--layout-crm-logo-width',
  '--layout-crm-gutter',
  '--layout-gutter',
  '--layout-section-gap',
  '--layout-card-padding',
  '--layout-grid-gutter',
  '--layout-header-height',
  '--layout-navigation-dropdown-width',
  '--layout-brand-logo-width',
  '--layout-control-height-sm',
  '--layout-control-height',
  '--layout-control-height-lg',
  '--layout-dialog-width',
  '--layout-auth-width',
  '--layout-drawer-width',
  '--layout-toast-width',
  '--layout-icon-size',
  '--layout-thumbnail-size',
  '--layout-stepper-button-size',
  '--layout-text-max-width',
  '--border-width',
  '--focus-ring-width',
];
const typographyTokens = [
  '--font-weight-regular',
  '--font-weight-medium',
  '--font-weight-semibold',
  '--font-weight-bold',
  '--line-height-display',
  '--line-height-headline',
  '--line-height-headline-md',
  '--line-height-title',
  '--line-height-label',
  '--line-height-metadata',
  '--line-height-tight',
  '--line-height-normal',
  '--line-height-relaxed',
  '--letter-spacing-tight',
  '--letter-spacing-display',
  '--letter-spacing-headline',
  '--letter-spacing-label',
  '--letter-spacing-normal',
  '--letter-spacing-wide',
];
const allTokens = [
  ...brandColors.map(({ token }) => token),
  ...semanticColors.map(({ token }) => token),
  ...spacingTokens,
  ...radiusTokens,
  ...shadowTokens,
  ...fontTokens,
  ...motionTokens,
  ...layerTokens,
  ...layoutTokens,
  ...typographyTokens,
  '--font-family-brand',
  '--font-family-display',
  '--font-family-body',
  '--font-family-mono',
];

function readableValue(value?: string) {
  return value?.startsWith('#') ? value.toUpperCase() : value;
}

function TokenList({ tokens, values }: { tokens: string[]; values: Record<string, string> }) {
  return (
    <dl className={styles.tokenList}>
      {tokens.map((token) => (
        <div key={token}>
          <dt>
            <code>{token}</code>
          </dt>
          <dd>{readableValue(values[token]) ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TokenShowcase({ theme }: { theme: PlaybookTheme }) {
  const t = useTranslations('playbook');
  const ref = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    let frame = 0;
    function updateValues() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!ref.current) return;
        const computed = getComputedStyle(ref.current);
        setValues(
          Object.fromEntries(
            allTokens.map((token) => [token, computed.getPropertyValue(token).trim()]),
          ),
        );
      });
    }
    updateValues();
    window.addEventListener('resize', updateValues);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateValues);
    };
  }, [theme]);

  return (
    <div ref={ref} className={styles.tokenSections}>
      <section id="palette" className={styles.section}>
        <div className={styles.sectionHeading}>
          <h2>{t('sections.palette')}</h2>
          <p>{t('palette.description')}</p>
        </div>
        <div className={styles.brandPalette}>
          {brandColors.map(({ label, token }) => (
            <div
              key={token}
              className={styles.brandSwatch}
              style={{
                backgroundColor: `var(${token})`,
                color:
                  token === '--palette-tobago' ? 'var(--palette-fantasy)' : 'var(--palette-tobago)',
              }}
            >
              <div className={styles.brandSwatchInfo}>
                <span className={styles.swatchName}>{label}</span>
                <code>{readableValue(values[token]) ?? token}</code>
              </div>
              <code className={styles.swatchToken}>{token}</code>
            </div>
          ))}
        </div>
        <h3 className={styles.subheading}>{t('palette.semantic')}</h3>
        <div className={styles.semanticGrid}>
          {semanticColors.map(({ label, token }) => (
            <div key={token} className={styles.semanticSwatch}>
              <span
                className={styles.semanticChip}
                style={{ backgroundColor: `var(${token})` }}
                aria-hidden="true"
              />
              <div>
                <span className={styles.semanticName}>{t(`palette.colors.${label}`)}</span>
                <code>{token}</code>
                <small>{readableValue(values[token])}</small>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section id="typography" className={styles.section}>
        <div className={styles.sectionHeading}>
          <h2>{t('sections.typography')}</h2>
          <p>{t('typography.description')}</p>
        </div>
        <div className={styles.typeGrid}>
          <div className={`${styles.panel} ${styles.typePanel}`}>
            <div className={styles.specimenLabels}>
              <span>{t('typography.display')}</span>
              <code>--font-family-display</code>
            </div>
            <div className={styles.displaySpecimen}>{t('typography.displaySample')}</div>
            <p className={styles.fontName}>
              {values['--font-family-display']?.split(',').slice(0, 2).join(' · ') ?? '—'}
            </p>
          </div>
          <div className={`${styles.panel} ${styles.typePanel}`}>
            <div className={styles.specimenLabels}>
              <span>{t('typography.body')}</span>
              <code>--font-family-body</code>
            </div>
            <div className={styles.bodySpecimen}>{t('typography.bodySample')}</div>
            <p className={styles.fontName}>
              {values['--font-family-body']?.split(',').slice(0, 2).join(' · ') ?? '—'}
            </p>
          </div>
        </div>
        <div className={styles.typeScale}>
          {fontTokens.map((token) => (
            <div
              className={styles.typeRow}
              data-family={
                [
                  '--font-size-display',
                  '--font-size-headline',
                  '--font-size-5xl',
                  '--font-size-4xl',
                  '--font-size-3xl',
                  '--font-size-2xl',
                ].includes(token)
                  ? 'display'
                  : 'body'
              }
              key={token}
            >
              <code>{token}</code>
              <span style={{ fontSize: `var(${token})` }}>{t('typography.scaleSample')}</span>
              <small>{values[token]}</small>
            </div>
          ))}
        </div>
        <div className={styles.panel}>
          <h3>{t('typography.weights')}</h3>
          <TokenList tokens={typographyTokens} values={values} />
        </div>
      </section>
      <section id="measurements" className={styles.section}>
        <div className={styles.sectionHeading}>
          <h2>{t('sections.measurements')}</h2>
          <p>{t('measurements.description')}</p>
        </div>
        <div className={styles.twoColumns}>
          <div className={styles.panel}>
            <h3>{t('measurements.spacing')}</h3>
            <div className={styles.spacingList}>
              {spacingTokens.map((token) => (
                <div key={token} className={styles.spacingRow}>
                  <code>{token}</code>
                  <div className={styles.spacingTrack}>
                    <span style={{ inlineSize: `var(${token})` }} />
                  </div>
                  <small>{values[token]}</small>
                </div>
              ))}
            </div>
          </div>
          <div className={styles.panel}>
            <h3>{t('measurements.radius')}</h3>
            <div className={styles.radiusGrid}>
              {radiusTokens.map((token) => (
                <div key={token} className={styles.radiusExample}>
                  <div style={{ borderRadius: `var(${token})` }} aria-hidden="true" />
                  <code>{token}</code>
                  <small>{values[token]}</small>
                </div>
              ))}
            </div>
            <h3>{t('measurements.shadows')}</h3>
            <div className={styles.shadowGrid}>
              {shadowTokens.map((token) => (
                <div
                  key={token}
                  className={styles.shadowExample}
                  style={{ boxShadow: `var(${token})` }}
                >
                  <code>{token}</code>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.twoColumns}>
          <div className={styles.panel}>
            <h3>{t('measurements.layout')}</h3>
            <TokenList tokens={layoutTokens} values={values} />
          </div>
          <div className={styles.panel}>
            <h3>{t('measurements.motion')}</h3>
            <TokenList tokens={motionTokens} values={values} />
            <h3>{t('measurements.layers')}</h3>
            <TokenList tokens={layerTokens} values={values} />
          </div>
        </div>
      </section>
    </div>
  );
}
