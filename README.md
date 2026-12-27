# Transcheck

**Transcheck** is a modern, simple, and accessible mobile-first web application (PWA) focused on **public document translation checklists**.

## Features

- **4-Tab Mobile Experience** — Home overview, Browse Templates, My Docs, and plain-language Translation Guide.
- **9 Public Document Templates** — Birth Certificate, Marriage Certificate, Diploma & Transcript, Police Clearance, Passport & National ID, Driver's License, Power of Attorney / Affidavit, Medical & Vaccination Record, and Visa & Residency Packet.
- **Interactive Checklists** — Track progress with required/conditional/optional tags, section grouping (`Before Translation`, `Accuracy & Format`, `Certification & Legalization`, `Final Submission Review`), expandable `"Why this matters"` help tips, notes, and custom steps.
- **Custom Checklists** — Create and save custom document checklists with language pairs and receiving office metadata.
- **Export & Print** — Copy a clean plain-text summary or print / save as PDF.
- **Accessibility & Offline Support** — Standard / Large Text readability toggle, high-contrast UI, `localStorage` persistence, PWA manifest, and service worker shell caching.

## Tech Stack

- React 19 + TypeScript
- Vite
- Lucide Icons
- Vanilla CSS Design System (mobile-first responsive PWA)

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Disclaimer

Transcheck provides general checklist guidance for organizing public document translations. Always confirm exact filing rules directly with the receiving authority.
