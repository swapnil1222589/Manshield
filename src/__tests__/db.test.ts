import { beforeEach, describe, expect, it } from "vitest";
import {
  clearAllLocalData,
  DEFAULT_PREFERENCES,
  deleteEncryptedIncident,
  getPreferences,
  getStorageDiagnostics,
  getVaultMeta,
  listActivityEntries,
  listEncryptedIncidents,
  listSavedResources,
  putEncryptedIncident,
  putSavedResource,
  recordActivityEntry,
  removeSavedResource,
  savePreferences,
  saveVaultMeta,
} from "@/lib/db";

describe("ManShield IndexedDB storage layer", () => {
  beforeEach(async () => {
    await clearAllLocalData();
  });

  it("persists and clears vault metadata and encrypted incidents", async () => {
    await saveVaultMeta({
      id: "primary",
      version: 1,
      salt: "c2FsdA==",
      iterations: 310000,
      verifier: { iv: "aXY=", ciphertext: "Y2lwaGVy" },
      createdAt: "2026-12-24T04:00:00.000Z",
      lastBackupAt: null,
    });

    await putEncryptedIncident({
      id: "rec-1",
      updatedAt: "2026-12-24T04:05:00.000Z",
      payload: { iv: "aXY=", ciphertext: "ZW5jcnlwdGVk" },
    }); 

    const meta = await getVaultMeta();
    expect(meta?.version).toBe(1);

    const list = await listEncryptedIncidents();
    expect(list).toHaveLength(1);

    const diag = await getStorageDiagnostics();
    expect(diag.encryptedIncidentCount).toBe(1);
    expect(diag.estimatedBytes).toBeGreaterThan(0);

    await deleteEncryptedIncident("rec-1");
    expect(await listEncryptedIncidents()).toHaveLength(0);

    await clearAllLocalData();
    expect(await getVaultMeta()).toBeNull();
  });

  it("persists user preferences, saved resources, and user-authorised activity", async () => {
    await savePreferences({
      ...DEFAULT_PREFERENCES,
      theme: "dark",
      autoLockMinutes: 5,
    });

    const prefs = await getPreferences();
    expect(prefs.theme).toBe("dark");
    expect(prefs.autoLockMinutes).toBe(5);

    await putSavedResource({
      id: "dir-erss-112",
      type: "directory",
      title: "ERSS 112",
      subtitle: "Emergency",
      savedAt: "2026-12-24T05:00:00.000Z",
    });
    expect(await listSavedResources()).toHaveLength(1);

    await removeSavedResource("dir-erss-112");
    expect(await listSavedResources()).toHaveLength(0);

    await recordActivityEntry({
      id: "act-1",
      action: "vault_created",
      summary: "Local vault created",
      timestamp: "2026-12-24T05:00:00.000Z",
    });
    const acts = await listActivityEntries();
    expect(acts).toHaveLength(1);
    expect(acts[0].summary).toBe("Local vault created");
  });
});
