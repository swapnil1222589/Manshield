import { base64ToBytes, bytesToBase64 } from "./utils";
import type {
  EncryptedBackupEnvelope,
  EncryptedPayload,
  IncidentRecord,
  SafetyPlanData,
} from "@/types/manshield";

export const PBKDF2_ITERATIONS = 310_000;
const VERIFIER_MAGIC = "MANSHIELD_VAULT_VERIFIED_V1";

function requireSubtle(): SubtleCrypto {
  if (typeof globalThis.crypto === "undefined" || !globalThis.crypto.subtle) {
    throw new Error(
      "Web Crypto API is unavailable in this browser context. Please use HTTPS or localhost."
    );
  }
  return globalThis.crypto.subtle;
}

/** Generate a cryptographically random byte array of the requested length. */
export function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

/** Derive a non-extractable AES-256-GCM CryptoKey from a user passphrase and salt. */
export async function deriveVaultKey(
  passphrase: string,
  saltBytes: Uint8Array,
  iterations = PBKDF2_ITERATIONS
): Promise<CryptoKey> {
  const subtle = requireSubtle();
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBytes.slice().buffer,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    {
      name: "AES-GCM",
      length: 256,
    },
    false, // non-extractable: raw key material cannot be read out of memory
    ["encrypt", "decrypt"]
  );
}

/** Encrypt an arbitrary JSON-serializable object with AES-256-GCM. */
export async function encryptJson<T>(
  data: T,
  key: CryptoKey
): Promise<EncryptedPayload> {
  const subtle = requireSubtle();
  const iv = randomBytes(12);
  const plaintext = new TextEncoder().encode(JSON.stringify(data));
  const encryptedBuffer = await subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv.slice().buffer,
    },
    key,
    plaintext
  );

  return {
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
  };
}

/** Decrypt an AES-256-GCM EncryptedPayload back into its typed JSON value. */
export async function decryptJson<T>(
  payload: EncryptedPayload,
  key: CryptoKey
): Promise<T> {
  const subtle = requireSubtle();
  const iv = base64ToBytes(payload.iv);
  const ciphertext = base64ToBytes(payload.ciphertext);

  const decryptedBuffer = await subtle.decrypt(
    {
      name: "AES-GCM",
      iv: iv.slice().buffer,
    },
    key,
    ciphertext.slice().buffer
  );

  const jsonString = new TextDecoder().decode(decryptedBuffer);
  return JSON.parse(jsonString) as T;
}

/** Create an encrypted vault verification canary without storing the passphrase. */
export async function createVaultVerifier(
  key: CryptoKey
): Promise<EncryptedPayload> {
  return encryptJson({ magic: VERIFIER_MAGIC }, key);
}

/** Verify an unlocked CryptoKey against the stored vault canary. */
export async function verifyVaultKey(
  verifier: EncryptedPayload,
  key: CryptoKey
): Promise<boolean> {
  try {
    const result = await decryptJson<{ magic?: string }>(verifier, key);
    return result.magic === VERIFIER_MAGIC;
  } catch {
    return false;
  }
}

/** Compute a lowercase hexadecimal SHA-256 digest of text or binary bytes. */
export async function sha256Hex(input: string | Uint8Array): Promise<string> {
  const subtle = requireSubtle();
  const bytes =
    typeof input === "string"
      ? new TextEncoder().encode(input)
      : input.slice();
  const digest = await subtle.digest("SHA-256", bytes.buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export interface BackupContents {
  incidents: IncidentRecord[];
  safetyPlan: SafetyPlanData | null;
}

/** Create a self-contained encrypted backup envelope using a dedicated random salt. */
export async function createEncryptedBackup(
  contents: BackupContents,
  passphrase: string
): Promise<EncryptedBackupEnvelope> {
  const salt = randomBytes(16);
  const backupKey = await deriveVaultKey(passphrase, salt, PBKDF2_ITERATIONS);
  const cipher = await encryptJson(contents, backupKey);
  const integritySha256 = await sha256Hex(`${cipher.iv}.${cipher.ciphertext}`);

  return {
    format: "manshield-encrypted-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    kdf: {
      algorithm: "PBKDF2",
      hash: "SHA-256",
      iterations: PBKDF2_ITERATIONS,
      salt: bytesToBase64(salt),
    },
    cipher: {
      algorithm: "AES-GCM",
      iv: cipher.iv,
      ciphertext: cipher.ciphertext,
    },
    integritySha256,
  };
}

/** Verify integrity and decrypt a ManShield encrypted backup envelope. */
export async function restoreEncryptedBackup(
  envelope: EncryptedBackupEnvelope,
  passphrase: string
): Promise<BackupContents> {
  if (
    !envelope ||
    envelope.format !== "manshield-encrypted-backup" ||
    envelope.version !== 1
  ) {
    throw new Error("Unsupported or invalid ManShield backup file.");
  }

  const expectedIntegrity = await sha256Hex(
    `${envelope.cipher.iv}.${envelope.cipher.ciphertext}`
  );
  if (expectedIntegrity !== envelope.integritySha256) {
    throw new Error(
      "Backup integrity check failed. The file may have been modified or corrupted."
    );
  }

  const salt = base64ToBytes(envelope.kdf.salt);
  const key = await deriveVaultKey(
    passphrase,
    salt,
    envelope.kdf.iterations || PBKDF2_ITERATIONS
  );

  return decryptJson<BackupContents>(
    {
      iv: envelope.cipher.iv,
      ciphertext: envelope.cipher.ciphertext,
    },
    key
  );
}

/** Evaluate passphrase strength purely on-device for user guidance. */
export function evaluatePassphraseStrength(passphrase: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  feedback: string;
} {
  if (!passphrase) {
    return { score: 0, label: "Empty", feedback: "Enter at least 8 characters." };
  }
  let score = 0;
  if (passphrase.length >= 8) score += 1;
  if (passphrase.length >= 12) score += 1;
  if (/[A-Z]/.test(passphrase) && /[a-z]/.test(passphrase)) score += 1;
  if (/\d/.test(passphrase) && /[^A-Za-z0-9]/.test(passphrase)) score += 1;

  const clamped = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
  const labels = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];
  const feedbacks = [
    "Use at least 8 characters; a 4+ word passphrase is easiest to remember.",
    "Add length or mix uppercase, lowercase, numbers, or symbols.",
    "Good start. Adding a few more characters strengthens offline protection.",
    "Strong passphrase suitable for local AES-256-GCM encryption.",
    "Excellent passphrase strength.",
  ];
  return {
    score: clamped,
    label: labels[clamped],
    feedback: feedbacks[clamped],
  };
}
