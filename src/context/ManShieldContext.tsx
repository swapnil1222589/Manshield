"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ActivityEntry,
  EncryptedBackupEnvelope,
  IncidentRecord,
  SafetyPlanData,
  SavedResourceRef,
  UserPreferences,
  VaultMeta,
} from "@/types/manshield";
import {
  clearAllLocalData,
  DEFAULT_PREFERENCES,
  deleteEncryptedIncident,
  getEncryptedSafetyPlan,
  getPreferences,
  getStorageDiagnostics,
  getVaultMeta,
  listActivityEntries,
  listEncryptedIncidents,
  listSavedResources,
  putEncryptedIncident,
  putEncryptedSafetyPlan,
  putSavedResource,
  recordActivityEntry,
  removeSavedResource,
  savePreferences,
  saveVaultMeta,
} from "@/lib/db";
import {
  createEncryptedBackup,
  createVaultVerifier,
  decryptJson,
  deriveVaultKey,
  encryptJson,
  PBKDF2_ITERATIONS,
  randomBytes,
  restoreEncryptedBackup,
  verifyVaultKey,
} from "@/lib/crypto";
import { bytesToBase64, base64ToBytes, createId } from "@/lib/utils";
import { downloadIncidentJournalPdf } from "@/lib/pdf";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: "info" | "success" | "warning" | "error";
}

export interface StorageDiagnostics {
  indexedDbReady: boolean;
  encryptedIncidentCount: number;
  hasSafetyPlan: boolean;
  savedResourcesCount: number;
  estimatedBytes: number;
}

const DEFAULT_SAFETY_PLAN: SafetyPlanData = {
  trustedContacts: [],
  safePlaces: [],
  immediateSteps: "",
  checklist: [
    {
      id: "chk-2fa",
      label: "Enable app-based 2FA on primary email, banking, and social accounts",
      category: "digital",
      completed: false,
    },
    {
      id: "chk-sessions",
      label: "Sign out unknown active sessions (Google, WhatsApp Web, iCloud)",
      category: "digital",
      completed: false,
    },
    {
      id: "chk-emergency-sos",
      label: "Verify Emergency SOS shortcut on phone and save 112 / 14416",
      category: "physical",
      completed: false,
    },
    {
      id: "chk-docs",
      label: "Keep copies of ID, bank cards, and essential documents accessible",
      category: "documents",
      completed: false,
    },
    {
      id: "chk-backup",
      label: "Create an encrypted offline ManShield backup on separate storage",
      category: "documents",
      completed: false,
    },
  ],
  updatedAt: new Date().toISOString(),
};

interface ManShieldContextValue {
  isHydrated: boolean;
  preferences: UserPreferences;
  resolvedTheme: "light" | "dark";
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  isOnline: boolean;
  offlineReady: boolean;

  // Vault state
  vaultMeta: VaultMeta | null;
  hasVault: boolean;
  isUnlocked: boolean;
  incidents: IncidentRecord[];
  safetyPlan: SafetyPlanData;
  savedResources: SavedResourceRef[];
  activities: ActivityEntry[];
  diagnostics: StorageDiagnostics;

  // Vault & incident actions
  setupVault: (passphrase: string) => Promise<void>;
  unlockVault: (passphrase: string) => Promise<boolean>;
  lockVault: (reason?: string) => void;
  changePassphrase: (currentPassphrase: string, nextPassphrase: string) => Promise<boolean>;
  createIncident: (
    draft: Omit<IncidentRecord, "id" | "createdAt" | "updatedAt">
  ) => Promise<IncidentRecord>;
  updateIncident: (record: IncidentRecord) => Promise<void>;
  deleteIncident: (id: string) => Promise<void>;
  saveSafetyPlan: (plan: SafetyPlanData) => Promise<void>;

  // Exports & restore
  exportEncryptedBackup: (passphrase: string) => Promise<void>;
  restoreFromBackup: (
    envelope: EncryptedBackupEnvelope,
    backupPassphrase: string
  ) => Promise<number>;
  exportJournalPdf: (records?: IncidentRecord[]) => Promise<void>;

  // Saved resources
  toggleSavedResource: (
    item: Omit<SavedResourceRef, "savedAt">
  ) => Promise<boolean>;
  isResourceSaved: (id: string) => boolean;

  // Reset
  clearAllData: () => Promise<void>;
  refreshDiagnostics: () => Promise<void>;

  // UI overlays & toasts
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  emergencyModalOpen: boolean;
  setEmergencyModalOpen: (open: boolean) => void;
  mobileMoreOpen: boolean;
  setMobileMoreOpen: (open: boolean) => void;
}

const ManShieldContext = createContext<ManShieldContextValue | null>(null);

export function ManShieldProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [preferences, setPreferences] =
    useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [systemDark, setSystemDark] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [offlineReady, setOfflineReady] = useState(false);

  const [vaultMeta, setVaultMeta] = useState<VaultMeta | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [safetyPlan, setSafetyPlan] =
    useState<SafetyPlanData>(DEFAULT_SAFETY_PLAN);
  const [savedResources, setSavedResources] = useState<SavedResourceRef[]>([]);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [diagnostics, setDiagnostics] = useState<StorageDiagnostics>({
    indexedDbReady: true,
    encryptedIncidentCount: 0,
    hasSafetyPlan: false,
    savedResourcesCount: 0,
    estimatedBytes: 0,
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  // Raw CryptoKey is kept ONLY in memory inside a ref — never persisted to storage.
  const vaultKeyRef = useRef<CryptoKey | null>(null);
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = createId();
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const refreshDiagnostics = useCallback(async () => {
    const [diag, act, saved, meta] = await Promise.all([
      getStorageDiagnostics(),
      listActivityEntries(),
      listSavedResources(),
      getVaultMeta(),
    ]);
    setDiagnostics(diag);
    setActivities(act);
    setSavedResources(saved);
    setVaultMeta(meta);
  }, []);

  // Hydrate initial local preferences, vault metadata, and service worker
  useEffect(() => {
    let active = true;
    async function init() {
      const [prefs, meta, saved, act, diag] = await Promise.all([
        getPreferences(),
        getVaultMeta(),
        listSavedResources(),
        listActivityEntries(),
        getStorageDiagnostics(),
      ]);
      if (!active) return;
      setPreferences(prefs);
      setVaultMeta(meta);
      setSavedResources(saved);
      setActivities(act);
      setDiagnostics(diag);
      if (typeof window !== "undefined") {
        setIsOnline(window.navigator.onLine);
        setSystemDark(
          window.matchMedia("(prefers-color-scheme: dark)").matches
        );
      }
      setIsHydrated(true);
    }
    init();

    if (typeof window !== "undefined") {
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);

      const media = window.matchMedia("(prefers-color-scheme: dark)");
      const handleMedia = (e: MediaQueryListEvent) => setSystemDark(e.matches);
      media.addEventListener("change", handleMedia);

      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .register("/sw.js", { scope: "/" })
          .then(() => {
            if (active) setOfflineReady(true);
          })
          .catch(() => {
            if (active) setOfflineReady(false);
          });
      }

      return () => {
        active = false;
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
        media.removeEventListener("change", handleMedia);
      };
    }
    return () => {
      active = false;
    };
  }, []);

  const resolvedTheme: "light" | "dark" =
    preferences.theme === "system"
      ? systemDark
        ? "dark"
        : "light"
      : preferences.theme;

  // Sync theme and accessibility classes to documentElement
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.classList.toggle("high-contrast", preferences.highContrast);
    root.classList.toggle("large-text", preferences.largeText);
    root.classList.toggle("reduce-motion", preferences.reducedMotion);
  }, [
    resolvedTheme,
    preferences.highContrast,
    preferences.largeText,
    preferences.reducedMotion,
  ]);

  const updatePreferences = useCallback(
    async (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        void savePreferences(next);
        return next;
      });
    },
    []
  );

  const lockVault = useCallback(
    (reason?: string) => {
      vaultKeyRef.current = null;
      setIsUnlocked(false);
      setIncidents([]);
      setSafetyPlan(DEFAULT_SAFETY_PLAN);
      if (lockTimerRef.current) {
        clearTimeout(lockTimerRef.current);
        lockTimerRef.current = null;
      }
      if (reason) {
        pushToast({
          title: "Vault locked",
          description: reason,
          tone: "info",
        });
      }
    },
    [pushToast]
  );

  // Auto-lock timer
  useEffect(() => {
    if (!isUnlocked || !preferences.appLockEnabled || preferences.autoLockMinutes === 0) {
      if (lockTimerRef.current) {
        clearTimeout(lockTimerRef.current);
        lockTimerRef.current = null;
      }
      return;
    }

    const ms = preferences.autoLockMinutes * 60 * 1000;
    const resetTimer = () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
      lockTimerRef.current = setTimeout(() => {
        lockVault("Locked automatically after inactivity.");
      }, ms);
    };

    resetTimer();
    window.addEventListener("pointerdown", resetTimer, { passive: true });
    window.addEventListener("keydown", resetTimer, { passive: true });
    return () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
      window.removeEventListener("pointerdown", resetTimer);
      window.removeEventListener("keydown", resetTimer);
    };
  }, [
    isUnlocked,
    preferences.appLockEnabled,
    preferences.autoLockMinutes,
    lockVault,
  ]);

  const logActivity = useCallback(
    async (action: ActivityEntry["action"], summary: string) => {
      const entry: ActivityEntry = {
        id: createId(),
        action,
        summary,
        timestamp: new Date().toISOString(),
      };
      await recordActivityEntry(entry);
      const latest = await listActivityEntries();
      setActivities(latest);
    },
    []
  );

  const loadDecryptedData = useCallback(async (key: CryptoKey) => {
    const [encryptedIncidents, encryptedPlan] = await Promise.all([
      listEncryptedIncidents(),
      getEncryptedSafetyPlan(),
    ]);

    const decryptedIncidents: IncidentRecord[] = [];
    for (const item of encryptedIncidents) {
      const record = await decryptJson<IncidentRecord>(item.payload, key);
      decryptedIncidents.push(record);
    }
    decryptedIncidents.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));

    let plan = DEFAULT_SAFETY_PLAN;
    if (encryptedPlan) {
      plan = await decryptJson<SafetyPlanData>(encryptedPlan.payload, key);
    }

    setIncidents(decryptedIncidents);
    setSafetyPlan(plan);
  }, []);

  const setupVault = useCallback(
    async (passphrase: string) => {
      const salt = randomBytes(16);
      const key = await deriveVaultKey(passphrase, salt, PBKDF2_ITERATIONS);
      const verifier = await createVaultVerifier(key);
      const meta: VaultMeta = {
        id: "primary",
        version: 1,
        salt: bytesToBase64(salt),
        iterations: PBKDF2_ITERATIONS,
        verifier,
        createdAt: new Date().toISOString(),
        lastBackupAt: null,
      };
      await saveVaultMeta(meta);
      vaultKeyRef.current = key;
      setVaultMeta(meta);
      setIsUnlocked(true);
      setIncidents([]);
      setSafetyPlan(DEFAULT_SAFETY_PLAN);
      await logActivity("vault_created", "Local AES-256-GCM vault initialized");
      await refreshDiagnostics();
      pushToast({
        title: "Encrypted vault created",
        description: "Your passphrase stays strictly in memory while unlocked.",
        tone: "success",
      });
    },
    [logActivity, pushToast, refreshDiagnostics]
  );

  const unlockVault = useCallback(
    async (passphrase: string): Promise<boolean> => {
      const meta = vaultMeta ?? (await getVaultMeta());
      if (!meta) return false;
      const salt = base64ToBytes(meta.salt);
      const key = await deriveVaultKey(
        passphrase,
        salt,
        meta.iterations || PBKDF2_ITERATIONS
      );
      const valid = await verifyVaultKey(meta.verifier, key);
      if (!valid) {
        return false;
      }
      vaultKeyRef.current = key;
      await loadDecryptedData(key);
      setVaultMeta(meta);
      setIsUnlocked(true);
      await logActivity("vault_unlocked", "Local vault unlocked on this device");
      await refreshDiagnostics();
      return true;
    },
    [loadDecryptedData, logActivity, refreshDiagnostics, vaultMeta]
  );

  const changePassphrase = useCallback(
    async (currentPassphrase: string, nextPassphrase: string): Promise<boolean> => {
      const meta = vaultMeta ?? (await getVaultMeta());
      if (!meta) return false;

      const currentSalt = base64ToBytes(meta.salt);
      const currentKey = await deriveVaultKey(
        currentPassphrase,
        currentSalt,
        meta.iterations || PBKDF2_ITERATIONS
      );
      const valid = await verifyVaultKey(meta.verifier, currentKey);
      if (!valid) return false;

      // Decrypt existing records with current key
      const encryptedIncidents = await listEncryptedIncidents();
      const decryptedIncidents = await Promise.all(
        encryptedIncidents.map((item) =>
          decryptJson<IncidentRecord>(item.payload, currentKey)
        )
      );
      const encryptedPlan = await getEncryptedSafetyPlan();
      const decryptedPlan = encryptedPlan
        ? await decryptJson<SafetyPlanData>(encryptedPlan.payload, currentKey)
        : null;

      // Derive new key with fresh salt and re-encrypt everything
      const nextSalt = randomBytes(16);
      const nextKey = await deriveVaultKey(
        nextPassphrase,
        nextSalt,
        PBKDF2_ITERATIONS
      );
      const nextVerifier = await createVaultVerifier(nextKey);

      for (const incident of decryptedIncidents) {
        const payload = await encryptJson(incident, nextKey);
        await putEncryptedIncident({
          id: incident.id,
          updatedAt: incident.updatedAt,
          payload,
        });
      }

      if (decryptedPlan) {
        const planPayload = await encryptJson(decryptedPlan, nextKey);
        await putEncryptedSafetyPlan({
          id: "primary",
          updatedAt: decryptedPlan.updatedAt,
          payload: planPayload,
        });
      }

      const nextMeta: VaultMeta = {
        ...meta,
        salt: bytesToBase64(nextSalt),
        iterations: PBKDF2_ITERATIONS,
        verifier: nextVerifier,
      };
      await saveVaultMeta(nextMeta);
      vaultKeyRef.current = nextKey;
      setVaultMeta(nextMeta);
      await refreshDiagnostics();
      pushToast({
        title: "Passphrase updated",
        description: "All local records were re-encrypted with a fresh salt.",
        tone: "success",
      });
      return true;
    },
    [pushToast, refreshDiagnostics, vaultMeta]
  );

  const requireActiveKey = (): CryptoKey => {
    if (!vaultKeyRef.current) {
      throw new Error("Vault is locked. Unlock your vault first.");
    }
    return vaultKeyRef.current;
  };

  const createIncident = useCallback(
    async (
      draft: Omit<IncidentRecord, "id" | "createdAt" | "updatedAt">
    ): Promise<IncidentRecord> => {
      const key = requireActiveKey();
      const now = new Date().toISOString();
      const record: IncidentRecord = {
        ...draft,
        id: createId(),
        createdAt: now,
        updatedAt: now,
      };
      const payload = await encryptJson(record, key);
      await putEncryptedIncident({
        id: record.id,
        updatedAt: record.updatedAt,
        payload,
      });
      setIncidents((prev) =>
        [record, ...prev].sort((a, b) =>
          b.occurredAt.localeCompare(a.occurredAt)
        )
      );
      await logActivity("incident_created", `Encrypted entry added (${record.category})`);
      await refreshDiagnostics();
      pushToast({
        title: "Incident encrypted & saved",
        description: "Stored locally in IndexedDB using AES-256-GCM.",
        tone: "success",
      });
      return record;
    },
    [logActivity, pushToast, refreshDiagnostics]
  );

  const updateIncident = useCallback(
    async (record: IncidentRecord): Promise<void> => {
      const key = requireActiveKey();
      const updated: IncidentRecord = {
        ...record,
        updatedAt: new Date().toISOString(),
      };
      const payload = await encryptJson(updated, key);
      await putEncryptedIncident({
        id: updated.id,
        updatedAt: updated.updatedAt,
        payload,
      });
      setIncidents((prev) =>
        prev
          .map((item) => (item.id === updated.id ? updated : item))
          .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
      );
      await logActivity("incident_updated", `Encrypted entry updated (${updated.category})`);
      await refreshDiagnostics();
      pushToast({
        title: "Entry updated",
        tone: "success",
      });
    },
    [logActivity, pushToast, refreshDiagnostics]
  );

  const deleteIncident = useCallback(
    async (id: string): Promise<void> => {
      requireActiveKey();
      await deleteEncryptedIncident(id);
      setIncidents((prev) => prev.filter((item) => item.id !== id));
      await logActivity("incident_deleted", "Incident entry deleted from local vault");
      await refreshDiagnostics();
      pushToast({
        title: "Entry deleted",
        description: "Removed permanently from local IndexedDB.",
        tone: "info",
      });
    },
    [logActivity, pushToast, refreshDiagnostics]
  );

  const saveSafetyPlan = useCallback(
    async (plan: SafetyPlanData): Promise<void> => {
      const key = requireActiveKey();
      const updated: SafetyPlanData = {
        ...plan,
        updatedAt: new Date().toISOString(),
      };
      const payload = await encryptJson(updated, key);
      await putEncryptedSafetyPlan({
        id: "primary",
        updatedAt: updated.updatedAt,
        payload,
      });
      setSafetyPlan(updated);
      await logActivity("safety_plan_updated", "Personal safety plan saved locally");
      await refreshDiagnostics();
      pushToast({
        title: "Safety plan saved",
        description: "Encrypted locally inside your ManShield vault.",
        tone: "success",
      });
    },
    [logActivity, pushToast, refreshDiagnostics]
  );

  const exportEncryptedBackup = useCallback(
    async (passphrase: string): Promise<void> => {
      requireActiveKey();
      const encryptedPlan = await getEncryptedSafetyPlan();
      const envelope = await createEncryptedBackup(
        {
          incidents,
          safetyPlan: encryptedPlan ? safetyPlan : null,
        },
        passphrase
      );

      const blob = new Blob([JSON.stringify(envelope, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `manshield-encrypted-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      if (vaultMeta) {
        const nextMeta: VaultMeta = {
          ...vaultMeta,
          lastBackupAt: new Date().toISOString(),
        };
        await saveVaultMeta(nextMeta);
        setVaultMeta(nextMeta);
      }

      await logActivity("backup_exported", "Encrypted backup file exported");
      await refreshDiagnostics();
      pushToast({
        title: "Encrypted backup exported",
        description: "Store this file in a safe offline location.",
        tone: "success",
      });
    },
    [incidents, logActivity, pushToast, refreshDiagnostics, safetyPlan, vaultMeta]
  );

  const restoreFromBackup = useCallback(
    async (
      envelope: EncryptedBackupEnvelope,
      backupPassphrase: string
    ): Promise<number> => {
      const key = requireActiveKey();
      const contents = await restoreEncryptedBackup(envelope, backupPassphrase);

      let importedCount = 0;
      const existingIds = new Set(incidents.map((i) => i.id));
      for (const item of contents.incidents || []) {
        const payload = await encryptJson(item, key);
        await putEncryptedIncident({
          id: item.id,
          updatedAt: item.updatedAt,
          payload,
        });
        if (!existingIds.has(item.id)) importedCount += 1;
      }

      if (contents.safetyPlan) {
        const planPayload = await encryptJson(contents.safetyPlan, key);
        await putEncryptedSafetyPlan({
          id: "primary",
          updatedAt: contents.safetyPlan.updatedAt,
          payload: planPayload,
        });
      }

      await loadDecryptedData(key);
      await logActivity(
        "backup_restored",
        `Encrypted backup restored (${contents.incidents?.length ?? 0} entries)`
      );
      await refreshDiagnostics();
      pushToast({
        title: "Backup restored",
        description: `${contents.incidents?.length ?? 0} encrypted record(s) loaded into your local vault.`,
        tone: "success",
      });
      return importedCount;
    },
    [incidents, loadDecryptedData, logActivity, pushToast, refreshDiagnostics]
  );

  const exportJournalPdf = useCallback(
    async (records?: IncidentRecord[]): Promise<void> => {
      requireActiveKey();
      const list = records ?? incidents;
      downloadIncidentJournalPdf(list);
      await logActivity(
        "pdf_exported",
        `Unencrypted PDF report exported (${list.length} record${list.length === 1 ? "" : "s"})`
      );
      pushToast({
        title: "PDF exported",
        description: "Keep the exported PDF file private on your device.",
        tone: "warning",
      });
    },
    [incidents, logActivity, pushToast]
  );

  const toggleSavedResource = useCallback(
    async (item: Omit<SavedResourceRef, "savedAt">): Promise<boolean> => {
      const exists = savedResources.some((r) => r.id === item.id);
      if (exists) {
        await removeSavedResource(item.id);
        await refreshDiagnostics();
        pushToast({ title: "Removed from Saved Resources", tone: "info" });
        return false;
      }
      const saved: SavedResourceRef = {
        ...item,
        savedAt: new Date().toISOString(),
      };
      await putSavedResource(saved);
      await logActivity("resource_saved", `Saved resource: ${item.title}`);
      await refreshDiagnostics();
      pushToast({ title: "Saved to personal resources", tone: "success" });
      return true;
    },
    [logActivity, pushToast, refreshDiagnostics, savedResources]
  );

  const isResourceSaved = useCallback(
    (id: string) => savedResources.some((r) => r.id === id),
    [savedResources]
  );

  const clearAllData = useCallback(async () => {
    await clearAllLocalData();
    vaultKeyRef.current = null;
    setVaultMeta(null);
    setIsUnlocked(false);
    setIncidents([]);
    setSafetyPlan(DEFAULT_SAFETY_PLAN);
    setSavedResources([]);
    setActivities([]);
    setPreferences(DEFAULT_PREFERENCES);
    await refreshDiagnostics();
    pushToast({
      title: "All local data cleared",
      description: "IndexedDB stores have been permanently wiped on this device.",
      tone: "info",
    });
  }, [pushToast, refreshDiagnostics]);

  const value = useMemo<ManShieldContextValue>(
    () => ({
      isHydrated,
      preferences,
      resolvedTheme,
      updatePreferences,
      isOnline,
      offlineReady,
      vaultMeta,
      hasVault: Boolean(vaultMeta),
      isUnlocked,
      incidents,
      safetyPlan,
      savedResources,
      activities,
      diagnostics,
      setupVault,
      unlockVault,
      lockVault,
      changePassphrase,
      createIncident,
      updateIncident,
      deleteIncident,
      saveSafetyPlan,
      exportEncryptedBackup,
      restoreFromBackup,
      exportJournalPdf,
      toggleSavedResource,
      isResourceSaved,
      clearAllData,
      refreshDiagnostics,
      toasts,
      pushToast,
      dismissToast,
      emergencyModalOpen,
      setEmergencyModalOpen,
      mobileMoreOpen,
      setMobileMoreOpen,
    }),
    [
      activities,
      changePassphrase,
      clearAllData,
      createIncident,
      deleteIncident,
      diagnostics,
      dismissToast,
      emergencyModalOpen,
      exportEncryptedBackup,
      exportJournalPdf,
      incidents,
      isHydrated,
      isOnline,
      isResourceSaved,
      isUnlocked,
      lockVault,
      mobileMoreOpen,
      offlineReady,
      preferences,
      pushToast,
      refreshDiagnostics,
      resolvedTheme,
      restoreFromBackup,
      safetyPlan,
      saveSafetyPlan,
      savedResources,
      setupVault,
      toasts,
      toggleSavedResource,
      unlockVault,
      updateIncident,
      updatePreferences,
      vaultMeta,
    ]
  );

  return (
    <ManShieldContext.Provider value={value}>
      {children}
    </ManShieldContext.Provider>
  );
}

export function useManShield(): ManShieldContextValue {
  const ctx = useContext(ManShieldContext);
  if (!ctx) {
    throw new Error("useManShield must be used inside ManShieldProvider");
  }
  return ctx;
}
