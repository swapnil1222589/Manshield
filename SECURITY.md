# Security Policy

## Privacy & Cryptographic Guarantees 
  
ManShield is a zero-backend, local-first personal safety toolkit:
 
- **No accounts & no cloud storage:** Incident Journal entries and My Safety Plan data remain inside the user's browser IndexedDB.
- **Encryption:** Records are encrypted on-device with `AES-256-GCM` using a non-extractable `CryptoKey` derived via `PBKDF2-SHA256` (310,000 iterations, random 16-byte salt).
- **Passphrase handling:** Raw passphrases and derived keys are never written to `localStorage`, `sessionStorage`, cookies, or `IndexedDB`.
- **Integrity:** Encrypted backups include a `SHA-256` integrity checksum verified prior to decryption. 

## Reporting a Vulnerability 

If you discover a security or privacy issue, please do not disclose it publicly in an issue until maintainers have reviewed and patched it. Contact the maintainers privately with reproduction details, affected files, and impact. 
