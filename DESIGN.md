# Folio design

## Named aesthetic: Pressroom

Folio looks like a working print studio: cool newsprint, steel rules, and one vermillion stamp. Pages feel set, not floated. The product is a tool for making pages, so the chrome stays quiet and the preview is the brightest sheet on the desk.

## Color tokens

| Token | Value | Role |
| --- | --- | --- |
| `--paper` | `#d7e0e6` | App background, newsprint |
| `--sheet` | `#f3f6f8` | Raised surfaces, preview mat |
| `--ink` | `#1c2833` | Text, rules, primary buttons |
| `--plate` | `#3d5a6c` | Secondary text, steel UI |
| `--rule` | `#b4c2cb` | Borders, dividers |
| `--stamp` | `#c4452d` | The only accent: CTAs, live marks, focus |

No second accent. Status uses ink, plate, or stamp.

## Type

- **Fraunces** — display and marketing headlines. Optical size on, tight but not crushed.
- **Source Sans 3** — UI, body, forms, tables.

Body measure stays near 68ch on marketing pages. Dashboard numbers use tabular figures.

## Spacing

8px base. Scale: 8, 16, 24, 32, 48, 64, 96.

## Radius and shadow

- Radius: `4px` controls, `8px` sheets, `0` rules and the preview frame.
- Shadow: `0 1px 0 rgba(28, 40, 51, 0.06), 0 12px 28px -18px rgba(28, 40, 51, 0.45)` — offset, ink-tinted, never a grey puff.

## Motion

Honor `prefers-reduced-motion: reduce` by cutting movement to instant state changes.

1. **Set the line** — landing headline settles 8px with a short ease-out on first paint.
2. **Ink the proof** — editor preview opacity rises when a generation lands.
3. **Stamp publish** — the publish control scales from 0.98 and the live mark appears.

## Ban list

- Inter, Roboto, Open Sans, Lato, Arial, system-ui, Space Grotesk
- Purple-on-white gradients
- Three identical rounded cards as a page structure
- Soft grey shadows
- ALL-CAPS eyebrows
- Lorem ipsum
- Cream-with-terracotta
- Near-black with a single acid-green accent
- Gradient text, decorative glass, emoji icons

## States

Every data view has loading, empty, and error copy that names the problem and the next action. Focus rings use `--stamp`. Selection uses a wash of `--stamp` at low opacity.
