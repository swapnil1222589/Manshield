export type ThemeMode = "light" | "dark" | "system";

export type IncidentCategory =
  | "Harassment"
  | "Cyber blackmail"
  | "Threats"
  | "Stalking"
  | "Domestic abuse"
  | "Other";

export const INCIDENT_CATEGORIES: IncidentCategory[] = [
  "Harassment",
  "Cyber blackmail",
  "Threats",
  "Stalking",
  "Domestic abuse",
  "Other",
];

export interface IncidentAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  sha256: string;
  dataUrl: string;
}

export interface IncidentRecord {
  id: string;
  title: string;
  occurredAt: string; // ISO datetime string
  category: IncidentCategory;
  locationOrPlatform?: string;
  description: string;
  peopleInvolved?: string;
  attachments: IncidentAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface EncryptedPayload {
  iv: string; // base64
  ciphertext: string; // base64
}

export interface StoredEncryptedRecord {
  id: string;
  updatedAt: string;
  payload: EncryptedPayload;
}

export interface VaultMeta {
  id: "primary";
  version: number;
  salt: string; // base64
  iterations: number;
  verifier: EncryptedPayload;
  createdAt: string;
  lastBackupAt: string | null;
}

export interface SafetyPlanContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  notes?: string;
}

export interface SafetyPlanChecklistItem {
  id: string;
  label: string;
  category: "digital" | "physical" | "documents";
  completed: boolean;
}

export interface SafetyPlanData {
  trustedContacts: SafetyPlanContact[];
  safePlaces: string[];
  immediateSteps: string;
  checklist: SafetyPlanChecklistItem[];
  updatedAt: string;
}

export interface ActivityEntry {
  id: string;
  action:
    | "vault_created"
    | "vault_unlocked"
    | "incident_created"
    | "incident_updated"
    | "incident_deleted"
    | "backup_exported"
    | "backup_restored"
    | "pdf_exported"
    | "safety_plan_updated"
    | "resource_saved";
  summary: string;
  timestamp: string;
}

export interface SavedResourceRef {
  id: string;
  type: "safety" | "legal" | "directory";
  title: string;
  subtitle: string;
  savedAt: string;
}

export interface UserPreferences {
  theme: ThemeMode;
  language: "en-IN";
  reducedMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  appLockEnabled: boolean;
  autoLockMinutes: 5 | 15 | 30 | 0;
  sidebarCollapsed: boolean;
}

export interface EncryptedBackupEnvelope {
  format: "manshield-encrypted-backup";
  version: 1;
  exportedAt: string;
  kdf: {
    algorithm: "PBKDF2";
    hash: "SHA-256";
    iterations: number;
    salt: string;
  };
  cipher: {
    algorithm: "AES-GCM";
    iv: string;
    ciphertext: string;
  };
  integritySha256: string;
}
