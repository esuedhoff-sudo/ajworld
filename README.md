# AJ World — ajworld.ai

The public-facing portal for **AJ World**, powered by **AJOS v2.0**: an executive operating system organized around six pillars.

## Routes

| Route | Page |
| --- | --- |
| `/` | AJ World Home — executive landing, interactive Command Preview, and navigation to every route |
| `/pillars/` | AJOS v2.0 Architecture & Pillars — six pillars, T0/T1/T2 approval gates, Low-Energy Mode protocol, Zero Split-Brain principles |
| `/ventures/` | Ventures & Capital — public investment thesis, evaluation lens, process, and operating posture |
| `/ops/` | Operations Portal Preview — interactive operator task board prototype with sample items and To-Do / In Progress / Done filters |
| `/access/` | Private Command Access — how the live command center stays separate and private |
| `404.html` | Styled fallback for unknown routes |

Each route is a directory with its own `index.html`, so clean URLs load directly on GitHub Pages. All pages share `/styles.css` and `/app.js`, one navigation bar with active-route highlighting, and a mobile menu.

## The six pillars

Wellness & Discipline, Operations, Venture Capital, Legal & Governance, Network, and Personal CRM.

## Privacy

This repository is public. Every preview uses illustrative sample data only. It contains no operational, personal, financial, or legal data.

## Deployment (GitHub Pages)

- Source: `main` branch, root (`/`)
- `CNAME` sets the custom domain to `ajworld.ai`
- `.nojekyll` serves the files as-is, without Jekyll processing
- Custom domain DNS is configured at the domain registrar; HTTPS enforcement becomes available once GitHub provisions the TLS certificate for the custom domain
