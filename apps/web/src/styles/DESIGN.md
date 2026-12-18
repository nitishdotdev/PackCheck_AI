# PackCheck AI design system

Status: working draft on branch `overlord/design-system`. Tokens live in `index.css`, under `:root`.

## Direction

PackCheck AI is an inspection tool used on phones in shops, warehouses and on supermarket shelves, often in glare, with one hand, and under time pressure. The interface is a paper-toned working surface with ink-dark type, one deep blue-teal brand colour, and a status language that never depends on colour. It is calm on purpose: no gradients, glows or decorative icons. Every outcome is written out in words.

Findings are described as **potential non-compliance**, **needs review** or **no issue found**. The interface never presents a finding as a legal verdict.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--color-canvas` | `#f3f2ee` | Page background |
| `--color-surface` | `#ffffff` | Cards, inputs, table rows |
| `--color-surface-ink` | `#15202b` | Header on phones, sidebar on desktop |
| `--color-ink` | `#151a21` | Primary text (15.6:1 on canvas) |
| `--color-ink-2` | `#3d4652` | Secondary text (8.5:1) |
| `--color-ink-3` | `#5a626e` | Captions and labels (5.5:1 on canvas) |
| `--color-line` | `#d6d4cc` | Decorative dividers and card borders |
| `--color-line-strong` | `#6f7786` | Control borders (4.5:1 on white, above the 3:1 non-text minimum) |
| `--color-brand` | `#0b4f6c` | Primary action, selected state, focus (8.9:1 with white text) |

### Status tokens

Each outcome has a glyph, a word and a tint. The glyph is added in CSS, so it is always present.

| Outcome | Glyph | Word | Ink on tint | Edge |
| --- | --- | --- | --- | --- |
| Potential non-compliance | ▲ | Potential non-compliance | `#9a2412` on `#fbe9e4` (6.8:1) | `#c2410c` |
| Needs review | ◆ | Needs review | `#6e4300` on `#fcf0d6` (7.5:1) | `#b45309` |
| No issue found | ✓ | No issue found | `#1b6640` on `#e4f3ea` (6.1:1) | `#15803d` |
| Pending or not applicable | ○ | Pending / Not applicable | `#3d4652` on `#e9ebef` (8.0:1) | `#6f7786` |

Rules that follow from this table:

- Colour is never the only signal. Every status has a glyph and a text label.
- Edge colours are decorative and always sit beside a labelled badge.
- Do not use the old label "NON-COMPLIANT" anywhere. Use "Potential non-compliance".

## Type

Font stack: the system UI font (`Segoe UI`, `system-ui`, `-apple-system`, Roboto). No web font is loaded, so pages render without a network round trip.

| Token | Size | Use |
| --- | --- | --- |
| `--text-xs` | 0.75rem | Badge text, captions, column labels on phones |
| `--text-sm` | 0.875rem | Secondary copy, table cells |
| `--text-base` | 1rem | Body and form inputs (inputs are 16px, so iOS does not zoom on focus) |
| `--text-lg` | 1.125rem | Card titles |
| `--text-xl` | 1.375rem | Section headings and the outcome title |
| `--text-2xl` | 1.75rem | Page titles |
| `--text-3xl` | 2.25rem | Stat values |

Line heights: `--leading-tight` 1.2 for headings, `--leading-body` 1.55 for text. References and rule codes use `--font-mono`.

## Spacing, radius, elevation

- Spacing: `--space-1` (4px) through `--space-7` (48px). Use these only, never ad hoc pixel values.
- Radius: `--radius-sm` 6px (small chips and code), `--radius-md` 10px (controls and rows), `--radius-lg` 14px (cards), `--radius-pill` (filter chips and badges).
- Elevation: `--elev-1` for cards and primary buttons, `--elev-2` for the review sheet. There are no other shadows.

## Touch and focus

- Every interactive control is at least 44px tall. Small buttons are 40px and sit only in lists.
- Focus: `:focus-visible` draws a 3px outline in `--color-focus`, offset by 2px. Focus is never removed.
- Inputs: each has a visible `<label>`. Placeholders are examples, not labels.

## Layout

- Phones (below 800px): a sticky header carries the brand, account and section tabs. Tables stack into labelled cards.
- Tablets (640px and up): two-column grids and a three-up preset row.
- Desktop (800px and up): a 248px sidebar, tables as tables.
- Wide desktop (1100px and up): the inspection detail splits into evidence and findings columns.

The camera and upload actions are the first thing on the new inspection screen. On phones they stack, and the first is "Take a photo", which opens the rear camera through `<input type="file" accept="image/*" capture="environment">`.

## Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-press` | 90ms | Button press |
| `--dur-fast` | 150ms | Hover and colour changes |
| `--dur-base` | 220ms | Backdrop fade and bounding box movement |
| `--dur-enter` | 280ms | Lists and sheets entering |
| `--ease-out` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | All transitions |
| `--stagger` | 40ms | Gap between rows and cards on entrance |

- `.reveal` gives a container's direct children a short rise-and-fade on load, staggered for the first few items.
- `.btn:active` and `.capture-card:active` sink by 1px and shrink slightly, so a press is visible on touch.
- The review dialog rises as a bottom sheet on phones.
- `prefers-reduced-motion: reduce` shortens every animation and transition to 1ms and removes the press transform. Content is still shown at its final state.

No animation library is used.

## Accessibility checklist

- Text contrast: every pair listed above is at least 4.5:1. Non-text control edges and focus indicators are at least 3:1. Checked with the WCAG formula.
- Status is never colour alone: glyph, word and tint.
- Headings follow the page structure, one `h1` per screen.
- Filter chips and specimen choices use `aria-pressed`. Findings select with a button, not a clickable box.
- Tables carry a caption and column headers. On phones the column names are shown through `data-label`.
- Skip link to the main content.

## Copy rules

- Do not state accuracy figures, rule verification or certification in the UI. The rule catalog shows the version status stored in the data.
- Avoid "compliant" and "violation" as outcomes. Use the three status words.
- Demo and unconfigured states are labelled in a banner on the page that shows them.
