# AJ World — ajworld.ai

The public-facing portal for **AJ World**, powered by **AJOS v2.0**: an executive operating system organized around six pillars.

## What's on the site

- **Six pillars** — Wellness & Discipline, Operations, Venture Capital, Legal & Governance, Network, and Personal CRM.
- **Command Preview** — an interactive showcase using illustrative sample items only.
- **Low-Energy Mode** — narrows the preview to the 1–2 highest-leverage items.
- **Private Command Access** — a notice explaining that live operational data stays private and is never served from this site.

This is a zero-dependency static site: plain `index.html`, `styles.css`, and `app.js`.

## Privacy

This repository is public. It contains no operational, personal, financial, or legal data.

## Deployment (GitHub Pages)

- Source: `main` branch, root (`/`)
- `CNAME` sets the custom domain to `ajworld.ai`
- `.nojekyll` serves the files as-is, without Jekyll processing
- Custom domain DNS is configured at the domain registrar; HTTPS enforcement becomes available once DNS resolves to GitHub Pages
