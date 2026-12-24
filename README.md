# ManShield

**Your safety. Your privacy. Your control.**

ManShield is an open-source, privacy-first personal safety toolkit initially designed for India (with verified Pune, Maharashtra and national resources), built to help people experiencing harassment, abuse, stalking, threats, cyber blackmail, and personal safety concerns.

## Core Capabilities

- **Emergency Assistance:** Immediate access to `112` (ERSS), `14416` (Tele-MANAS), and `1930` / `cybercrime.gov.in` without auto-dialing.
- **Safety Center:** Actionable guides for immediate danger, domestic abuse, online harassment, cyber blackmail, stalking, threats & intimidation, and personal safety planning.
- **Encrypted Incident Journal:** On-device chronological documentation encrypted with Web Crypto (`PBKDF2-SHA256` + `AES-256-GCM`) and stored in `IndexedDB`, with `jsPDF` report export and encrypted JSON backup/restore.
- **Legal Guides:** Plain-language Indian legal awareness referencing BNS 2023, IT Act 2000, and BSA 2023, clearly distinguishing general information from individual legal advice.
- **Verified Support Directory:** Searchable directory of verified Pune, Maharashtra and India-wide emergency, mental health, counselling, NGO, and legal aid resources.
- **Offline PWA Support:** Cached routes and local storage work even without network connectivity.

## Tech Stack

- Next.js (App Router), React, TypeScript, Tailwind CSS
- Framer Motion, Lucide React
- Web Crypto API & IndexedDB
- jsPDF
- Vitest, React Testing Library, Playwright

## Local Development

```bash
npm install
npm run dev
```

## Testing

```bash
npm run test:run
npm run build
```

## License

MIT — see [LICENSE](./LICENSE).
