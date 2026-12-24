import { describe, expect, it } from "vitest";
import {
  createEncryptedBackup,
  createVaultVerifier,
  decryptJson,
  deriveVaultKey,
  encryptJson,
  evaluatePassphraseStrength,
  randomBytes,
  restoreEncryptedBackup,
  sha256Hex,
  verifyVaultKey,
} from "@/lib/crypto";
import type { IncidentRecord } from "@/types/manshield";

describe("ManShield Web Crypto utilities", () => {
  it("derives non-extractable AES-256-GCM keys and encrypts/decrypts JSON", async () => {
    const salt = randomBytes(16);
    const key = await deriveVaultKey("strong-passphrase-123", salt, 10_000);
    expect(key.extractable).toBe(false);
    expect(key.algorithm.name).toBe("AES-GCM");

    const sample = { title: "Private Note", count: 3 };
    const payload = await encryptJson(sample, key);

    expect(payload.ciphertext).not.toContain("Private Note");
    const decrypted = await decryptJson<typeof sample>(payload, key);
    expect(decrypted).toEqual(sample);
  });

  it("verifies vault keys accurately and rejects wrong passphrases", async () => {
    const salt = randomBytes(16);
    const rightKey = await deriveVaultKey("correct-horse-battery", salt, 10_000);
    const wrongKey = await deriveVaultKey("incorrect-passphrase", salt, 10_000);

    const verifier = await createVaultVerifier(rightKey);
    expect(await verifyVaultKey(verifier, rightKey)).toBe(true);
    expect(await verifyVaultKey(verifier, wrongKey)).toBe(false);
  });

  it("creates and restores encrypted backups and detects tampering", async () => {
    const sampleIncident: IncidentRecord = {
      id: "inc-1",
      title: "Threatening message",
      occurredAt: "2026-12-20T10:00:00.000Z",
      category: "Threats",
      description: "Received extortion message on messaging app.",
      attachments: [],
      createdAt: "2026-12-20T10:05:00.000Z",
      updatedAt: "2026-12-20T10:05:00.000Z",
    };

    const envelope = await createEncryptedBackup(
      { incidents: [sampleIncident], safetyPlan: null },
      "backup-secret-99"
    );

    const restored = await restoreEncryptedBackup(envelope, "backup-secret-99");
    expect(restored.incidents).toHaveLength(1);
    expect(restored.incidents[0].title).toBe("Threatening message");

    // Tamper check
    const tampered = {
      ...envelope,
      cipher: { ...envelope.cipher, ciphertext: envelope.cipher.ciphertext + "AA" },
    };
    await expect(
      restoreEncryptedBackup(tampered, "backup-secret-99")
    ).rejects.toThrow(/integrity/i);
  });

  it("computes deterministic SHA-256 digests and passphrase strength", async () => {
    const digest = await sha256Hex("manshield");
    expect(digest).toHaveLength(64);
    expect(await sha256Hex("manshield")).toBe(digest);

    expect(evaluatePassphraseStrength("").score).toBe(0);
    expect(evaluatePassphraseStrength("Abcdef12!@xy").score).toBeGreaterThanOrEqual(3);
  });
});
