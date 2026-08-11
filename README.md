# ScamShield AI — Design System & Mockup Deck

A complete visual identity and product mockup set for **ScamShield AI**, an AI-powered
message-fraud detector. The deck is a single-page HTML/CSS/JS application that renders the
whole identity — foundations, six product screens, and a presentation mode — from **one
design system**, so every screen is consistent by construction.

Built from `Downloads/ScamShield-AI-Freebuff-Prompt.md` (the original creative brief).

---

## Quick start

```bash
node serve.mjs        # serves on http://localhost:8123
```

Open **http://localhost:8123** in a browser. No build step, no dependencies — the deck
loads three fonts from Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) and
everything else is self-contained.

### File structure

| File | Purpose |
|---|---|
| `index.html` | Markup for all seven sections + SVG icon symbols + present-mode overlay |
| `styles.css` | The design system: tokens, type scale, all component styles |
| `app.js` | Interactions: tabs, gauges, analyzer, previews, dashboard animations, icon export, present mode |
| `serve.mjs` | Tiny zero-dependency static server (dev-only) |

---

## Design tokens

All tokens live in `:root` in `styles.css`. **Never hardcode a color or font outside the
token system** — that is what keeps the six screens looking like one product.

### Surfaces

| Token | Value | Use |
|---|---|---|
| `--bg-0` | `#0B1220` | Deepest background (ink navy) |
| `--bg-1` | `#0F1A2B` | Console surface |
| `--panel` | `#141F33` | Cards & containers (slate panel) |
| `--panel-2` | `#182640` | Raised / hover |
| `--line` | `rgba(135,146,162,.16)` | Hairline borders & dividers |
| `--line-strong` | `rgba(135,146,162,.30)` | Emphasis borders |

Depth is conveyed through subtle tonal contrast between these layers, not harsh borders.

### Text

| Token | Value | Use |
|---|---|---|
| `--text` | `#EDEEF0` | Primary content (soft off-white) |
| `--muted` | `#8792A2` | Labels, captions, secondary copy |

### Signature accent (interactive only)

| Token | Value | Use |
|---|---|---|
| `--accent` | `#3FD6C6` | Interactive elements, active states, scan animation, shield mark |
| `--accent-ink` | `#0B1220` | Text on accent fills |
| `--accent-dim` | `rgba(63,214,198,.10)` | Accent tint backgrounds |
| `--accent-line` | `rgba(63,214,198,.35)` | Accent borders |

The cyan is the **only** accent in the system and is reserved for interaction — it is
never used to decorate static content.

### Verdict semantics (never decorative)

| Token | Value | Meaning |
|---|---|---|
| `--safe` | `#2E9B6B` | **Safe** — calm emerald |
| `--warn` | `#E0A23B` | **Suspicious** — warm amber |
| `--scam` | `#E15252` | **Scam** — controlled coral-red (an alert, not a danger siren) |

Each token has `-dim` and `-line` companions for tinted fills and borders. The three
verdict colors appear **only** where a verdict is being expressed: gauges, headlines,
warning lists, state cards, donut segments, architecture branch pills, and the metric
sparklines on the dashboard. They are never used decoratively.

### Radii, shadow, width

| Token | Value |
|---|---|
| `--radius` | `14px` (cards) |
| `--radius-sm` | `9px` (inputs, buttons, chips) |
| `--shadow` | `0 18px 50px rgba(0,0,0,.35)` |
| `--maxw` | `1120px` (content column) |

---

## Type scale

Three faces, one per job — the **human / machine split**. One glance tells you whether
you are looking at human explanation (labels, buttons, copy) or machine output (scores,
raw text, system state).

| Face | Token | Job |
|---|---|---|
| **Space Grotesk** | `--font-display` | Headlines & data titles (technical, condensed) |
| **Inter** | `--font-body` | Body copy & UI labels (humanist, legible) |
| **JetBrains Mono** | `--font-mono` | Raw data & system output (machine) |

### Display — Space Grotesk (600)

| Element | Size |
|---|---|
| Hero headline `.hero-title` | `clamp(2.1rem, 5.4vw, 3.6rem)` |
| Section title `.sec-title` | `clamp(1.7rem, 3.4vw, 2.4rem)` |
| Gauge number (large) `.gauge.lg .gauge-num` | `3rem` |
| Dashboard stat `.stat-num` | `2rem` |
| Wordmark `.brand-word` / `.xl` | `1.15rem` / `2rem` |
| Typography specimen `.type-sample.display` | `1.5rem` |
| Pipeline stage `.p-name` | `1.05rem` |
| Verdict headline `.verdict-label` | `1.05rem` |

### Body — Inter (400/500/600)

| Element | Size |
|---|---|
| Base | `16px` (1rem) |
| Hero supporting `.hero-sub` | `1.08rem` |
| Section intro `.sec-sub` | `1.02rem` |
| Body specimen `.type-sample.body` | `0.98rem` |
| Primary button `.btn-primary` | `0.95rem` |
| Captions `.caption` | `0.85rem` |
| Footnotes `.footnote` | `0.78rem` |

### Data — JetBrains Mono

| Element | Size |
|---|---|
| Default `.mono` | `0.72rem`, `0.08em` tracking |
| Dashboard stat `.stat-num` | `2rem` (bold) |
| Analyzer input `.msg-input` | `0.92rem` |
| Data specimen `.type-sample.data` | `0.85rem` |
| Phone analyzed text `.phone-msg` | `0.62rem` |
| Micro labels (chips, captions, hex) | `0.5rem – 0.68rem` |

---

## Screen → brief mapping

The brief's six screens plus the master prompt map to the deck's seven sections:

| Brief part | Deck section | Present ratio |
|---|---|---|
| Master prompt (identity, color, type) | **01 · Foundations** | 16:9 |
| Screen 1 — Landing / Hero | **02 · Landing** | 16:9 |
| Screen 2 — Message Analysis Input | **03 · Analyze** | 16:9 |
| Screen 3 — Result Panel (gauge & verdict) | **04 · Verdicts** | 4:5 |
| Screen 4 — Analytics Dashboard | **05 · Dashboard** | 1:1 |
| Screen 5 — System Architecture | **06 · Architecture** | 16:9 |
| Screen 6 — App Icon & Favicon | **07 · App Icon** | 1:1 |
| Closing notes (consistency, ratios) | Present mode + token system | — |

Ratios follow the brief: Screens 1, 2, 5 at **16:9** (pitch-deck slide), Screens 3, 4, 6
at **4:5 / 1:1** (mobile screenshot / social card).

---

## Interactions

| Area | Behavior |
|---|---|
| Nav tabs | Scroll-spy highlights the active section; clicking scrolls smoothly |
| Hero | Risk gauge counts up to 94% on load; packet dots travel the flow lines |
| Analyze | Type or pick a sample chip, hit **Analyze Message** — the scan-line goes `idle → ready → active`, status lines cycle, then the Verdict panel updates and the page scrolls to it. An empty input shows a self-clearing amber warning |
| Verdicts | Preview buttons (Analyzed / Scam / Suspicious / Safe) switch gauge color, score, tier marker, panel lighting, and warning list together |
| Dashboard | Stat numbers count up and model bars grow when scrolled into view; the date pill cycles 7/30/90 days |
| Architecture | Connectors show a subtle marching-dash data flow |
| App Icon | **SVG** and **PNG 1024** buttons download real icon assets for both variants |

All motion respects `prefers-reduced-motion`.

---

## Present mode

Click **Present** in the nav (cyan pill, right of the tabs) to enter a fullscreen slide
deck. Each screen renders at its target aspect ratio, scaled to fit the viewport with
letterboxed navy framing. Slides are the **real interactive sections** — gauges animate
and verdict previews work inside the frame.

| Control | Action |
|---|---|
| `←` / `→` (or `↑` / `↓`) | Previous / next slide |
| `Esc` | Exit presentation |
| **Prev / Next** buttons | Navigate |
| **✕** (top right) | Exit |
| Counter (bottom) | Current slide `n / 7` |
| Ratio chip (top) | `16:9 · PITCH DECK SLIDE` / `4:5 · MOBILE PREVIEW` / `1:1 · SOCIAL CARD` |

Screenshot the frame for a true-ratio asset. While presenting, the page behind is set
`inert`, body scroll is locked, a same-height spacer preserves the page scroll position,
and resizing re-fits the slide.

---

## Accessibility

- Semantic landmarks, real `<button>`/`<a>` elements, and `aria-live` regions on the
  verdict panel, warning list, consensus line, and scan status.
- Verdict panel and tier scale expose state via `data-tone` + `aria-label`.
- Full `prefers-reduced-motion` support (CSS + JS both gate animations).
- Present mode isolates focus with `inert` and supports full keyboard navigation.

---

## Asset export

The App Icon section generates downloadable assets on demand:

- **SVG** — 512×512 vector (navy tile, ~22% radius, shield at 62%, logo stroke weights).
- **PNG 1024** — 1024×1024 canvas render (rounded-rect clip, radial gradient, same geometry).

Both in calm-cyan and alert-coral variants. For real files on disk, the same geometry can
be written out from the deck (see the icon section's source paths `SHIELD_D` /
`CHECK_D` / `SCAN_D` in `app.js`).

---

*Design system v1.0 · HTML / CSS / JS · no build step · served by `serve.mjs` on port 8123.*
