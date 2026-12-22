---
name: "Kōra Atelier — Design System"
description: "Warm editorial design system for Kōra Atelier, pairing deep espresso ink and warm ivory surfaces with dusty rose, soft blush, and muted sage accents."
---

## Overview

Kōra Atelier is a Kyoto-inspired ceramic and linen homeware studio and independent print journal for art and design collectors. The visual language balances tactile warmth with disciplined editorial structure—combining generous ivory breathing room, expressive serif headlines, and soft organic radii with crisp hairline dividers.

## Colors

The palette preserves the five signature studio tones verbatim and pairs them with accessible tonal companions from the warm neutral and espresso spreads:

- **Warm Ivory (`#F7F3ED`)**: Primary canvas surface, evoking raw unbleached washi paper.
- **Espresso (`#422B23`)**: Primary ink, primary action fills, and footer ground.
- **Dusty Rose (`#DBA1A2`)**: Signature warm accent for editorial highlights, active states, and badges.
- **Soft Blush (`#EFD8D6`)**: Tinted secondary container for featured callouts and newsletter bands.
- **Muted Sage (`#C2C6B9`)**: Calm botanical neutral for studio tags, material notes, and subtle tonal contrast.

```yaml
colors:
  warm-ivory: "#F7F3ED"
  dusty-rose: "#DBA1A2"
  soft-blush: "#EFD8D6"
  muted-sage: "#C2C6B9"
  espresso: "#422B23"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  light:
    primary: "#422B23"
    on-primary: "#F7F3ED"
    primary-container: "#5A4138"
    on-primary-container: "#FFEDE8"
    secondary: "#DBA1A2"
    on-secondary: "#2A160F"
    secondary-container: "#EFD8D6"
    on-secondary-container: "#422B23"
    tertiary: "#C2C6B9"
    on-tertiary: "#191D15"
    tertiary-container: "#E0E4D6"
    on-tertiary-container: "#2D3229"
    surface: "#F7F3ED"
    surface-container-low: "#FEFCF9"
    surface-container: "#F4F0EA"
    surface-container-high: "#E6E2DC"
    on-surface: "#422B23"
    on-surface-variant: "#685C58"
    outline: "#827470"
    outline-variant: "#D3C3BE"
  dark:
    primary: "#E3BFB3"
    on-primary: "#2A160F"
    primary-container: "#5A4138"
    on-primary-container: "#FFDBCF"
    secondary: "#DBA1A2"
    on-secondary: "#321113"
    secondary-container: "#4C2527"
    on-secondary-container: "#FFDADA"
    tertiary: "#C2C6B9"
    on-tertiary: "#191D15"
    tertiary-container: "#2D3229"
    on-tertiary-container: "#E0E4D6"
    surface: "#221A17"
    surface-container-low: "#2A160F"
    surface-container: "#382E2B"
    surface-container-high: "#504441"
    on-surface: "#F7F3ED"
    on-surface-variant: "#D3C3BE"
    outline: "#9C8E89"
    outline-variant: "#504441"
```

## Typography

**Fraunces** provides soft, expressive editorial authority for display and section headings. **DM Sans** handles all body copy, navigation, and UI controls with clean humanist legibility. **IBM Plex Mono** is reserved for edition numbers, dimensions, and studio metadata.

```yaml
typography:
  display-lg:
    fontFamily: "Fraunces"
    fontSize: 56px
    fontWeight: 500
    lineHeight: 62px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Fraunces"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Fraunces"
    fontSize: 36px
    fontWeight: 500
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Fraunces"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Fraunces"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 27px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "IBM Plex Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.6px
```

## Layout & Spacing

Desktop layouts use a **Fixed-Max-Width 12-Column Grid** (`1200px` max width, `24px` gutters, `48px` outer page margins) that collapses cleanly to a single-column fluid stack with `20px` margins on mobile. All spacing follows a strict `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 48px
```

## Elevation & Depth

Hierarchy relies on **tonal surface stepping** (`light-surface` → `light-surface-container-low` → `light-surface-container`) paired with crisp `1px` hairline borders (`light-outline-variant`). Heavy drop shadows and glassmorphism are avoided so imagery and typography remain grounded and tactile.

## Shapes

Soft organic geometry balances the editorial serif voice: cards and media frames use `12px` corners, editorial feature frames use `16px`, and primary action buttons and status tags use full pill radii (`9999px`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel calm and deliberate. Button and link state changes resolve in `150ms` with `ease-out`, while image scale reveals and drawer transitions ease smoothly over `280ms` using `cubic-bezier(0.2, 0, 0, 1)`. Only `transform`, `opacity`, and color properties animate, respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice**: Quiet, tactile, and unhurried. Concrete material details ("hand-thrown stoneware", "unbleached Belgian flax") replace marketing clichés.
- **Capitalisation**: Sentence case for headings, navigation links, and button labels; uppercase mono only for brief edition metadata.
- **Button and action labels**: Specific verb phrases ("Explore the collection", "Book a studio visit", "Subscribe to the journal").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
