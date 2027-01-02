<div align="center"> 

<img src="public/icon.svg" alt="ManShield Logo" width="84" height="84" /> 
     
# ManShield  
 
**Your safety. Your privacy. Your control.**  

An open-source, privacy-first personal safety toolkit designed initially for India (with verified Pune, Maharashtra & national resources) and architected for global expansion.
 
[![License: MIT](https://img.shields.io/badge/License-MIT-2563EB.svg)](./LICENSE)  
[![Next.js](https://img.shields.io/badge/Next.js-16.5-172033?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3B82F6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/) 
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-14B8A6?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Zero Cloud Storage](https://img.shields.io/badge/Storage-100%25_Local_Encrypted-14B8A6.svg)](#privacy--encryption-architecture)

</div> 
 
----

## Overview 

**ManShield** supports individuals experiencing harassment, cyber blackmail, stalking, threats, intimidation, domestic abuse, or personal safety crises. 

Rather than relying on accounts or cloud uploads, ManShield runs as a calm, **macOS-inspired desktop & mobile Progressive Web App (PWA)** where sensitive personal records are encrypted directly in the browser before touching local storage.

### Design Principles 

- **Zero accounts, zero cloud uploads, zero telemetry:** No user profiles, trackers, or external font/API calls. 
- **macOS-inspired calm workspace:** Translucent glass panels, collapsible floating sidebar, slim top menu bar (`Dashboard`, `File`, `View`, `Help`), light & dark themes, and subtle Framer Motion transitions respecting `prefers-reduced-motion`. 
- **No fabricated data:** Only verified public helplines/organisations, accurate statutory notes, and user-authorised local activity logs.
- **Calm emergency access:** Verified emergency links (`112`, `14416`, `1930`) never auto-dial and exclude distracting animations.

----

## Screenshots

### Home Dashboard (Light & Dark Mode)

| Light Mode | Dark Mode | 
| :---: | :---: |
| ![ManShield Dashboard Light Mode](docs/screenshots/dashboard-light.png) | ![ManShield Dashboard Dark Mode](docs/screenshots/dashboard-dark.png) |
 
### Safety Center & Encrypted Incident Journal 

| Safety Center | Encrypted Incident Journal |
| :---: | :---: |
| ![ManShield Safety Center](docs/screenshots/safety-center.png) | ![ManShield Incident Journal](docs/screenshots/incident-journal.png) |

### Verified Support Directory & Mobile PWA

| Pune & India Support Directory | Mobile PWA View |
| :---: | :---: |
| ![ManShield Support Directory](docs/screenshots/support-directory.png) | <img src="docs/screenshots/mobile-home.png" alt="ManShield Mobile PWA View" width="260" /> |

---

## Core Features 

| Module | What It Provides |
| :--- | :--- |
| **Home Dashboard** (`/`) | Emergency Assistance (`112` ERSS, Tele-MANAS `14416`, Cybercrime `1930` / `cybercrime.gov.in`), Quick Access cards, live Privacy & Protection diagnostics, and local-only Recent Activity. |
| **Safety Center** (`/safety`) | 7 actionable guides: *Immediate danger*, *Domestic abuse*, *Online harassment*, *Cyber blackmail* (including `StopNCII.org`), *Stalking*, *Threats and intimidation*, and *Personal safety planning*, paired with a persistent emergency bar. |
| **Incident Journal** (`/journal`) | Apple Notes-inspired dual-pane timeline. Create, edit, filter, and delete incidents with file attachments (`SHA-256` checksummed), pre-export privacy warnings, `jsPDF` report generation, and encrypted `.json` backup/restore. |
| **Legal Guides** (`/guides`) | Plain-language Indian legal awareness covering rights, criminal intimidation (`BNS §351`), extortion (`BNS §308`), cybercrime reporting, online blackmail (`IT Act §66E/67/67A`), electronic record preservation (`BSA §63`), and legal aid (`NALSA 15100`). |
| **Support Directory** (`/directory`) | Searchable, filterable directory of verified emergency, mental health, counselling, NGO, and legal aid services focused on **Pune, Maharashtra** and pan-India helplines. |
| **My Safety Plan** (`/safety-plan`) | Locally encrypted workspace for trusted contacts, safe exit locations, preparedness checklists, and personal action notes. |
| **Saved Resources** (`/saved`) | Offline-accessible bookmarks pinned from Safety Guides, Legal Guides, and the Support Directory. |
| **Privacy & Security** (`/privacy`) | Inspect IndexedDB footprint, lock/unlock vault, rotate passphrase (re-encrypts all records with a fresh salt), export/restore backups, or permanently erase all local data. |
| **System Settings** (`/settings`) | macOS System Settings-style preferences (`General`, `Privacy`, `Security`, `About`) including theme switching, high-contrast/large-text/reduced-motion accessibility toggles, and configurable inactivity auto-lock. |

---

## Privacy & Encryption Architecture

```text
User Passphrase (never persisted)
        │
        ▼  PBKDF2-SHA256 (310,000 iterations + random 16-byte salt)
In-Memory CryptoKey (non-extractable AES-256-GCM)
        │
        ├──▶ Encrypts Incident Journal & Attachments ──▶ IndexedDB (manshield_vault_db)
        ├──▶ Encrypts My Safety Plan                 ──▶ IndexedDB (manshield_vault_db)
        └──▶ Auto-Lock / Manual Lock                 ──▶ Clears CryptoKey & decrypted state from RAM
````

- **Key Derivation & Cipher:** `PBKDF2` (`SHA-256`, `310,000` iterations, random 16-byte salt) derives a non-extractable `AES-GCM` (`256-bit`) `CryptoKey` via the browser Web Crypto API.
- **Passphrase Verification:** Uses an encrypted verification canary (`verifier`) in `vault_meta`; neither the raw passphrase nor key material is stored in `localStorage`, `sessionStorage`, cookies, or `IndexedDB`.
- **Portable Backups:** Encrypted backups include a `SHA-256` integrity digest verified before decryption.
- **Offline PWA:** [public/sw.js](./public/sw.js) precaches app routes and assets for offline access alongside local IndexedDB storage.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide React
- **Local Security & Storage:** Web Crypto API (`PBKDF2`, `AES-GCM`, `SHA-256`), IndexedDB
- **PDF Generation:** `jsPDF`
- **Testing:** Vitest, React Testing Library, `fake-indexeddb`, Playwright

---

## Project Structure

```text
Manshield/
├── public/
│   ├── icon.svg                    # App & PWA vector emblem
│   └── sw.js                       # Offline PWA service worker
├── e2e/
│   └── manshield.spec.ts           # Playwright end-to-end tests
├── src/
│   ├── app/
│   │   ├── page.tsx                # Home Dashboard
│   │   ├── safety/page.tsx         # Safety Center
│   │   ├── journal/page.tsx        # Encrypted Incident Journal
│   │   ├── guides/page.tsx         # Legal Guides
│   │   ├── directory/page.tsx      # Pune & India Support Directory
│   │   ├── safety-plan/page.tsx    # My Safety Plan
│   │   ├── saved/page.tsx          # Saved Resources
│   │   ├── privacy/page.tsx        # Privacy & Security Inspector
│   │   ├── settings/page.tsx       # System Settings
│   │   ├── about/page.tsx          # About ManShield
│   │   ├── manifest.ts             # Web App Manifest
│   │   ├── layout.tsx              # Root layout & providers
│   │   └── globals.css             # Theme tokens & glassmorphism utilities
│   ├── components/
│   │   ├── journal/VaultGate.tsx   # Passphrase setup & unlock gate
│   │   ├── shell/                  # TopMenuBar, Sidebar, MobileNav, DesktopShell, EmergencyModal
│   │   └── ui/                     # BrandLogo, EmergencyCard, GlassCard, Modal, ToastViewport
│   ├── context/
│   │   └── ManShieldContext.tsx    # In-memory vault state, auto-lock & preferences
│   ├── data/
│   │   ├── safetyGuides.ts         # 7 structured safety action guides
│   │   ├── legalGuides.ts          # India-specific legal awareness articles
│   │   └── supportDirectory.ts     # Verified Pune & national resources
│   ├── lib/
│   │   ├── crypto.ts               # Web Crypto PBKDF2 / AES-GCM / SHA-256 helpers
│   │   ├── db.ts                   # IndexedDB storage wrapper
│   │   ├── pdf.ts                  # jsPDF incident report builder
│   │   └── utils.ts                # Formatting & encoding utilities
│   ├── types/manshield.ts          # TypeScript domain models
│   └── __tests__/                  # Vitest unit & component tests
├── next.config.ts                  # Next.js & security headers config
├── vitest.config.mts               # Vitest configuration
├── playwright.config.ts            # Playwright configuration
├── SECURITY.md                     # Security & vulnerability disclosure policy
└── LICENSE                         # MIT License
```

---

## Getting Started

### Prerequisites

- **Node.js** `24.15+` (or compatible LTS) and `npm`

### Run Locally

```bash
git clone https://github.com/swapnil1222589/Manshield.git
cd Manshield
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

---

## Testing & Quality Checks

```bash
# Run unit & component tests (Vitest + React Testing Library + fake-indexeddb)
npm run test:run

# Run ESLint
npm run lint
```

### End-to-End Tests (Playwright)

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

---

## Legal & Safety Disclaimers

- **General Information Only:** Legal articles in ManShield provide plain-language awareness for India and **do not constitute individual legal advice**. India-specific legal content should be reviewed by a qualified advocate before relying on it in legal proceedings.
- **Statutory Scope Accuracy:** ManShield explicitly distinguishes gender-neutral provisions (such as BNS `§308` extortion, BNS `§351` criminal intimidation, and IT Act `§66E/67/67A`) from provisions framed specifically for women (such as BNS `§78` stalking or PWDVA 2005), which do not automatically apply to men.
- **Documentation ≠ Authenticated Court Evidence:** Records and PDFs created in the Incident Journal are private personal documentation and do not automatically satisfy electronic evidence certification requirements under Section 63 of the Bharatiya Sakshya Adhiniyam, 2023.

---
 
## Contributing & Roadmap

Contributions are welcome — especially:
- Advocate review of India-specific legal guides
- Verified regional support directories across additional Indian cities and global regions
- Community translations (Marathi, Hindi, and additional languages)
- Accessibility & security audits

Please read [SECURITY.md](./SECURITY.md) before reporting security vulnerabilities.

## License

Released under the [MIT License](./LICENSE).
