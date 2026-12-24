import type {
  ActivityEntry,
  SavedResourceRef,
  StoredEncryptedRecord,
  UserPreferences,
  VaultMeta,
} from "@/types/manshield";

const DB_NAME = "manshield_vault_db";
const DB_VERSION = 1;

const STORES = {
  VAULT_META: "vault_meta",
  INCIDENTS: "incidents",
  SAFETY_PLAN: "safety_plan",
  PREFERENCES: "preferences",
  SAVED_RESOURCES: "saved_resources",
  ACTIVITY: "activity",
} as const;

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "system",
  language: "en-IN",
  reducedMotion: false,
  highContrast: false,
  largeText: false,
  appLockEnabled: true,
  autoLockMinutes: 15,
  sidebarCollapsed: false,
};

function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== "undefined";
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error("IndexedDB is not available in this environment."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.VAULT_META)) {
        db.createObjectStore(STORES.VAULT_META, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.INCIDENTS)) {
        db.createObjectStore(STORES.INCIDENTS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.SAFETY_PLAN)) {
        db.createObjectStore(STORES.SAFETY_PLAN, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.PREFERENCES)) {
        db.createObjectStore(STORES.PREFERENCES, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.SAVED_RESOURCES)) {
        db.createObjectStore(STORES.SAVED_RESOURCES, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.ACTIVITY)) {
        db.createObjectStore(STORES.ACTIVITY, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open IndexedDB."));
  });
}

async function runTx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const req = operation(store);

    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error ?? new Error(`IndexedDB operation failed on ${storeName}`));
    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error(`IndexedDB transaction failed on ${storeName}`));
    };
  });
}

/** Retrieve vault metadata (salt, iteration count, encrypted verifier). */
export async function getVaultMeta(): Promise<VaultMeta | null> {
  if (!isIndexedDbAvailable()) return null;
  const result = await runTx<VaultMeta | undefined>(
    STORES.VAULT_META,
    "readonly",
    (store) => store.get("primary")
  );
  return result ?? null;
}

/** Persist or update vault metadata. */
export async function saveVaultMeta(meta: VaultMeta): Promise<void> {
  await runTx(STORES.VAULT_META, "readwrite", (store) => store.put(meta));
}

/** List all encrypted incident blobs from IndexedDB (never plaintext). */
export async function listEncryptedIncidents(): Promise<StoredEncryptedRecord[]> {
  if (!isIndexedDbAvailable()) return [];
  const all = await runTx<StoredEncryptedRecord[]>(
    STORES.INCIDENTS,
    "readonly",
    (store) => store.getAll()
  );
  return all ?? [];
}

/** Store or update an encrypted incident record in IndexedDB. */
export async function putEncryptedIncident(
  record: StoredEncryptedRecord
): Promise<void> {
  await runTx(STORES.INCIDENTS, "readwrite", (store) => store.put(record));
}

/** Delete an encrypted incident record by ID from IndexedDB. */
export async function deleteEncryptedIncident(id: string): Promise<void> {
  await runTx(STORES.INCIDENTS, "readwrite", (store) => store.delete(id));
}

/** Retrieve encrypted safety plan record. */
export async function getEncryptedSafetyPlan(): Promise<StoredEncryptedRecord | null> {
  if (!isIndexedDbAvailable()) return null;
  const result = await runTx<StoredEncryptedRecord | undefined>(
    STORES.SAFETY_PLAN,
    "readonly",
    (store) => store.get("primary")
  );
  return result ?? null;
}

/** Store encrypted safety plan record. */
export async function putEncryptedSafetyPlan(
  record: StoredEncryptedRecord
): Promise<void> {
  await runTx(STORES.SAFETY_PLAN, "readwrite", (store) => store.put(record));
}

/** Load user preferences from IndexedDB. */
export async function getPreferences(): Promise<UserPreferences> {
  if (!isIndexedDbAvailable()) return DEFAULT_PREFERENCES;
  try {
    const stored = await runTx<
      (UserPreferences & { id: string }) | undefined
    >(STORES.PREFERENCES, "readonly", (store) => store.get("primary"));
    if (!stored) return DEFAULT_PREFERENCES;
    return {
      ...DEFAULT_PREFERENCES,
      ...stored,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

/** Save user preferences to IndexedDB. */
export async function savePreferences(prefs: UserPreferences): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  await runTx(STORES.PREFERENCES, "readwrite", (store) =>
    store.put({ id: "primary", ...prefs })
  );
}

/** List bookmarked/saved resources stored locally. */
export async function listSavedResources(): Promise<SavedResourceRef[]> {
  if (!isIndexedDbAvailable()) return [];
  const items = await runTx<SavedResourceRef[]>(
    STORES.SAVED_RESOURCES,
    "readonly",
    (store) => store.getAll()
  );
  return (items ?? []).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

/** Save or remove a bookmarked resource. */
export async function putSavedResource(item: SavedResourceRef): Promise<void> {
  await runTx(STORES.SAVED_RESOURCES, "readwrite", (store) => store.put(item));
}

export async function removeSavedResource(id: string): Promise<void> {
  await runTx(STORES.SAVED_RESOURCES, "readwrite", (store) => store.delete(id));
}

/** Retrieve user-authorised local activity entries (never fabricated). */
export async function listActivityEntries(): Promise<ActivityEntry[]> {
  if (!isIndexedDbAvailable()) return [];
  const items = await runTx<ActivityEntry[]>(
    STORES.ACTIVITY,
    "readonly",
    (store) => store.getAll()
  );
  return (items ?? [])
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 12);
}

/** Append a local user-authorised activity entry (keep latest 25). */
export async function recordActivityEntry(entry: ActivityEntry): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  await runTx(STORES.ACTIVITY, "readwrite", (store) => store.put(entry));
  const all = await runTx<ActivityEntry[]>(
    STORES.ACTIVITY,
    "readonly",
    (store) => store.getAll()
  );
  if (all.length > 25) {
    const sorted = all.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    const toRemove = sorted.slice(25);
    for (const old of toRemove) {
      await runTx(STORES.ACTIVITY, "readwrite", (store) => store.delete(old.id));
    }
  }
}

/** Estimate local storage usage across ManShield IndexedDB stores. */
export async function getStorageDiagnostics(): Promise<{
  indexedDbReady: boolean;
  encryptedIncidentCount: number;
  hasSafetyPlan: boolean;
  savedResourcesCount: number;
  estimatedBytes: number;
}> {
  if (!isIndexedDbAvailable()) {
    return {
      indexedDbReady: false,
      encryptedIncidentCount: 0,
      hasSafetyPlan: false,
      savedResourcesCount: 0,
      estimatedBytes: 0,
    };
  }

  const [incidents, safetyPlan, saved, meta] = await Promise.all([
    listEncryptedIncidents(),
    getEncryptedSafetyPlan(),
    listSavedResources(),
    getVaultMeta(),
  ]);

  const serializedSize = new Blob([
    JSON.stringify({ incidents, safetyPlan, saved, meta }),
  ]).size;

  return {
    indexedDbReady: true,
    encryptedIncidentCount: incidents.length,
    hasSafetyPlan: Boolean(safetyPlan),
    savedResourcesCount: saved.length,
    estimatedBytes: serializedSize,
  };
}

/** Permanently clear all local ManShield IndexedDB data. */
export async function clearAllLocalData(): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  const db = await openDatabase();
  const storeNames = Object.values(STORES);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeNames, "readwrite");
    for (const name of storeNames) {
      tx.objectStore(name).clear();
    }
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("Failed to clear local IndexedDB stores."));
    };
  });
}
