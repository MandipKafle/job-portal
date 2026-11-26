# HireWave — Design System

**Direction:** Editorial recruiting desk. Warm paper, ink, one terracotta accent,
a serif display face, and hairline structure. It should read like a publication
that happens to hire, not like a SaaS template.

This document is the source of truth for every screen. If a value is not here,
use the closest token rather than inventing a new one.

---

## 1. Design principles

1. **One accent.** Terracotta is the only chromatic brand colour. Semantic
   colours (success, warning, danger, info) appear only in small status text,
   never as page decoration or large fills.
2. **Structure with hairlines and whitespace, not boxes.** Use borders,
   alignment, and spacing to group content. A card must earn its border because
   the thing inside is independently actionable.
3. **Typography carries hierarchy.** Serif display for titles and numbers,
   sans for UI, mono for eyebrows, labels, and metadata. Do not use size,
   colour, and weight all at once to shout.
4. **Flat surfaces.** No gradients, glows, blurred blobs, glassmorphism, or
   decorative shadows. Elevation is a hairline or a single soft shadow on
   overlays only.
5. **Restrained motion.** 150–200 ms colour/border transitions. No hover scale,
   no floating cards, no pulsing status dots.
6. **Real content over decoration.** No fake stats, no meaningless dots, no
   emoji used as iconography. If data is unavailable, say so.

## 2. Vibe-coded patterns we explicitly reject

- Neon or multi-colour palettes competing for attention.
- Dark mode with aurora/glow effects that carry no meaning.
- Emojis as icons, bullets, or navigation.
- Purple/indigo gradients used as a shortcut for “modern”.
- Cards inside cards inside cards.
- A different coloured side tab on every content block.
- Status dots without a defined state and label.
- Gradient text, gradient buttons, `rounded-3xl` everything, `hover:scale`,
  `animate-pulse`, and “premium” copy.

## 3. Colour tokens

Light is the default brand experience. Dark mode is a supported alternate, not
the default.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--background` | `#F7F3EC` | `#151412` | Page canvas |
| `--foreground` | `#1C1B18` | `#F3EEE6` | Primary ink |
| `--card` | `#FFFDF9` | `#1D1B18` | Raised surface |
| `--card-secondary` | `#EFE9DF` | `#25221E` | Hover / soft fill |
| `--sidebar` | `#F2EDE4` | `#191714` | App shell |
| `--border` | `#E2DBD0` | `#34302A` | Hairline |
| `--border-strong` | `#C9BFB0` | `#4A443B` | Input / control border |
| `--primary` | `#A8472A` | `#D08A67` | Brand accent |
| `--primary-hover` | `#8F3B22` | `#E0A184` | Accent hover |
| `--on-primary` | `#FFFDF9` | `#1C1B18` | Text on accent |
| `--text-muted` | `#6B675E` | `#A39C90` | Secondary text |
| `--text-secondary` | `#4A463F` | `#D6D0C6` | Body emphasis |
| `--success` | `#2F6B4F` | `#7FBF9A` | Positive state |
| `--warning` | `#8A641F` | `#D9A85C` | Pending state |
| `--error` | `#A33A32` | `#E08A80` | Negative state |
| `--info` | `#335C7D` | `#8FB3CE` | Informational state |
| `--contrast-surface` | `#1C1B18` | `#0F0E0C` | Footer / dark bands |
| `--contrast-foreground` | `#F7F3EC` | `#F3EEE6` | Text on contrast |
| `--contrast-muted` | `#B9B2A6` | `#A39C90` | Muted on contrast |

Rules:

- Accent is for primary actions, active nav indication, links, and one
  emphasis per section. It is not a background wash.
- Never put two semantic colours next to each other unless both states are real
  and labelled.
- Status colour is always paired with text. A dot alone is not a status.

## 4. Typography

| Role | Family | Size | Weight | Notes |
|---|---|---|---|---|
| Hero | Newsreader (serif) | 48–64 px | 400 | `tracking-[-0.03em]`, line-height ~1.02 |
| Page title | Newsreader | 30–36 px | 400 | `tracking-[-0.02em]` |
| Section title | Newsreader | 24–28 px | 400 | |
| Item title | Newsreader | 18–20 px | 400 | Job / role names |
| Body | Geist Sans | 14–15 px | 400 | line-height 1.6 |
| UI label | Geist Sans | 13 px | 500 | Buttons, nav |
| Eyebrow / meta | Geist Mono | 10–11 px | 400 | uppercase, `tracking-[0.14em]` |
| Numbers / code | Geist Mono | 12–13 px | 400 | |

- Serif is never bold. Hierarchy comes from size and whitespace.
- Eyebrows are uppercase mono, muted. They are not decorative; they label a
  section.
- Do not use emoji anywhere in the interface.

## 5. Spacing, radius, elevation

- Base unit: 4 px. Use 4/8/12/16/24/32/48/64/96.
- Radii: `4px` badges/tags, `6px` buttons/inputs, `10px` panels, `9999px`
  only for avatars and count pills.
- Shadows: none for static surfaces. Overlays may use
  `0 8px 24px rgba(28,27,24,0.08)`.
- Page gutters: 24 px mobile, 32 px tablet, 48 px desktop. Max content width
  `1120–1200px` for marketing, `1280px` for app pages.

## 6. Components

### Buttons
- Height 38 px (default), 32 px (small), 44 px (large); radius 6 px.
- Primary: accent fill, `--on-primary` text. One per view.
- Secondary: transparent, `--border-strong` border, ink text.
- Ghost: no border, muted text; hover fills `--card-secondary`.
- Danger: transparent, error text/border. Never a solid red block.
- Disabled: 50% opacity, no pointer.

### Inputs
- 1 px `--border-strong`, `--card` background, 6 px radius, 40 px height.
- Focus: accent border plus a 3 px accent-tinted ring.
- Labels are visible, mono uppercase, 10 px. Placeholders are examples, not
  labels.

### Panels and lists
- `panel`: `--card` fill, 1 px hairline, 10 px radius, no shadow.
- Prefer a bordered list with `divide-y` over a grid of cards for homogeneous
  data (jobs, applications, users).
- Never nest a panel inside a panel. Use a section header and a rule.

### Tables
- Header: mono uppercase 10 px, muted, hairline bottom.
- Rows: 13 px, 1 px hairline, hover `--card-secondary`.
- Numeric/right-aligned columns use mono.

### Badges
- Mono uppercase 10 px, 1 px border, 4 px radius, tinted background.
- Tones: neutral, success, warning, danger, info.
- Status is always labelled. No pulsing.

### Navigation
- Sidebar: 240 px, `--sidebar`, hairline right border.
- Active item: `--card-secondary` fill and a 2 px accent left rule. One accent
  indicator only.
- Icons: Lucide, 16–18 px, 1.75 stroke, muted. Active icon may use accent.
- No per-item icon colours.

### Page header
- Eyebrow (optional), serif title, one-sentence description, actions on the
  right. Bottom hairline. This is the standard header for every app page.

## 7. Layout rhythm

- Marketing: alternate paper bands with one contrast band (stats or footer).
  No two decorative surfaces in a row.
- App: sidebar + top bar + content. Content uses a page header, optional stat
  strip, then panels/lists.
- Stat strip: one bordered row with dividers, serif values, mono labels. Not
  four separate cards.
- Auth: split screen — contrast panel with brand/editorial copy, form on paper.

## 8. Copy voice

- Plain, specific, calm. Short sentences.
- No “premium”, “seamless”, “elite”, “unlock”, “supercharge”, “next-gen”,
  “revolutionary”, “game-changing”.
- No exclamation marks. No emoji.
- Say what the screen does: “Applications”, “Matched roles”, “Job moderation”.
- Empty states explain the next action without scolding.

## 9. Accessibility

- Body text ≥ 4.5:1 in both themes; large text ≥ 3:1.
- Focus visible on every interactive element.
- Icon-only controls have `aria-label`; decorative icons are `aria-hidden`.
- Form fields have labels; errors are inline and announced.
- Motion respects `prefers-reduced-motion` (CSS only, no parallax).
- Touch targets ≥ 40 px; mobile nav must exist wherever the sidebar is hidden.

## 10. Definition of done for any screen

- [ ] Uses only tokens/utilities from this file.
- [ ] No gradients, glows, emoji, nested cards, rainbow accents, or fake data.
- [ ] One primary action; clear secondary/tertiary actions.
- [ ] Page header + consistent spacing.
- [ ] Light and dark both verified.
- [ ] Responsive at 375 px, 768 px, 1024 px, 1440 px.
- [ ] Loading, empty, and error states are designed, not raw text.
- [ ] `npm run lint` and `npx tsc --noEmit` pass.
