# AJ World — ajworld.ai

Public shell for **AJ World**, a founder life & empire operating system (AJOS v2.0).
**Architecture demo:** every metric, task and chart on this site is illustrative telemetry. No live or private data lives in this repository.

## Routes

| Route | Page |
| --- | --- |
| `/` | Command — founder HUD, 6-pillar operating radar, today's leverage, 14-day streak heatmap + velocity sparkline |
| `/pillars/` | OS blueprint, T0/T1/T2 Approval Gate Simulator, Zero Split-Brain diagram, Low-Energy protocol |
| `/ventures/` | Thesis grid, diligence pipeline architecture, allocation framework, operating discipline |
| `/ops/` | Operator portal prototype — kanban/list, status transitions, priority + Low-Energy focus filters |
| `/access/` | Public shell vs. private core security architecture |
| `404.html` | Recovery page with command palette |

## System

- `styles.css` — obsidian surface system, hairline borders, pointer spotlight, Inter / JetBrains Mono / Instrument Serif
- `app.js` — ⌘K / Ctrl+K command palette (fuzzy search, arrow keys), live Miami (ET) clock + daily rhythm, persisted Low-Energy Mode (`localStorage`), inline SVG visualizations, simulators. No dependencies.
- Static only: no backend, no cookies, no credentials.

## Deployment

GitHub Pages from `main` (root). `CNAME` → `ajworld.ai`; `.nojekyll` serves files as-is.
