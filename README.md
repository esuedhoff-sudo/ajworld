# AJ World — ajworld.ai

Public shell for **AJ World**: one human (AJ) at the center, six lanes around him, each owned by a specialist agent.
**Architecture demo:** every metric, task, entity and contact on this site is illustrative. Live data stays private and never touches this repository.

## Tabs

| Route | Tab | Mechanics |
| --- | --- | --- |
| `/` | AJ | Life-balance radar, top moves, 14-day streak, lane launch cards with live demo metrics |
| `/wellness/` | Wellness | Habit check-offs → live discipline score + streak ring, weekly adherence, Low-Energy survival protocol |
| `/warehouse/` | Warehouse | Operator board: kanban/list, status moves, progress, P1–P3 + Low-Energy focus filters, reset |
| `/chaos-capital/` | Chaos Capital | Anonymized pipeline with stage filters, clickable data-room completeness, allocation donut |
| `/legal/` | Legal | Anonymized matter tracker, evidence-readiness checklist, T0/T1/T2 approval gate simulator |
| `/network/` | Network | Tier A/B/C filter, follow-up cadence queue with Mark Touched, touchpoint score, warm-intro pipeline |
| `/social/` | Social | Isolated lane with Privacy Lock, energy budget, outing cadence planner, boundary rules |

Legacy routes `/pillars/`, `/ventures/`, `/ops/`, `/access/` redirect to `/`, `/chaos-capital/`, `/warehouse/`, `/legal/`.

## System

- `styles.css` — obsidian + champagne-gold surface system; Inter / JetBrains Mono / Instrument Serif
- `app.js` — ⌘K / Ctrl+K command palette (every tab and mechanic), Miami (ET) clock, persisted Low-Energy Mode, inline SVG charts, demo state in `localStorage`. No dependencies.
- `og-card.png` — 1200×630 social preview
- Static only: no backend, no cookies, no credentials.

## Deployment

GitHub Pages from `main` (root). `CNAME` → `ajworld.ai`; `.nojekyll` serves files as-is.
