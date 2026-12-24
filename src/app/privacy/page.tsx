"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Database,
  Download,
  KeyRound,
  Lock,
  ShieldCheck,
  Trash2,
  Unlock,
  Upload,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Modal } from "@/components/ui/Modal";
import { useManShield } from "@/context/ManShieldContext";
import { formatBytes, formatDateTime } from "@/lib/utils";
import type { EncryptedBackupEnvelope } from "@/types/manshield";

export default function PrivacySecurityPage() {
  const {
    hasVault,
    isUnlocked,
    vaultMeta,
    diagnostics,
    lockVault,
    changePassphrase,
    exportEncryptedBackup,
    restoreFromBackup,
    clearAllData,
    pushToast,
  } = useManShield();

  const [currentPass, setCurrentPass] = useState("");
  const [nextPass, setNextPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passError, setPassError] = useState<string | null>(null);

  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [backupPass, setBackupPass] = useState("");
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [restorePass, setRestorePass] = useState("");
  const [restoreEnv, setRestoreEnv] = useState<EncryptedBackupEnvelope | null>(
    null
  );
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const handleChangePass = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    if (nextPass.length < 8) {
      setPassError("New passphrase must be at least 8 characters.");
      return;
    }
    if (nextPass !== confirmPass) {
      setPassError("New passphrases do not match.");
      return;
    }
    const ok = await changePassphrase(currentPass, nextPass);
    if (!ok) {
      setPassError("Current passphrase is incorrect.");
      return;
    }
    setCurrentPass("");
    setNextPass("");
    setConfirmPass("");
  };

  const handleBackupExport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isUnlocked) {
      pushToast({
        title: "Unlock your vault first",
        description: "Visit Incident Journal to unlock before exporting.",
        tone: "info",
      });
      return;
    }
    if (backupPass.length < 8) {
      pushToast({
        title: "Use at least 8 characters",
        tone: "warning",
      });
      return;
    }
    await exportEncryptedBackup(backupPass);
    setBackupPass("");
    setBackupModalOpen(false);
  };

  const handlePickBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setRestoreError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as EncryptedBackupEnvelope;
      if (parsed.format !== "manshield-encrypted-backup") {
        setRestoreError("Invalid ManShield backup file.");
        return;
      }
      setRestoreEnv(parsed);
    } catch {
      setRestoreError("Could not parse JSON file.");
    }
  };

  const handleRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    setRestoreError(null);
    if (!restoreEnv) {
      setRestoreError("Choose a backup file first.");
      return;
    }
    try {
      await restoreFromBackup(restoreEnv, restorePass);
      setRestoreModalOpen(false);
      setRestorePass("");
      setRestoreEnv(null);
    } catch (err) {
      setRestoreError(
        err instanceof Error ? err.message : "Failed to restore backup."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-white">
          Privacy & Security
        </h1>
        <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-300 max-w-2xl">
          Verify exactly how ManShield protects your local records on this device. Zero accounts, zero cloud telemetry.
        </p>
      </div>

      {/* Cryptography & Storage Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard className="p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#2563EB] dark:text-blue-400">
            <ShieldCheck className="w-4 h-4" />
            <h2 className="text-sm font-semibold">Encryption Architecture</h2>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
            PBKDF2-SHA256 (310,000 iterations) derives a non-extractable AES-256-GCM key purely in memory. Neither the raw passphrase nor key is ever written to disk.
          </p>
        </GlassCard>

        <GlassCard className="p-5 space-y-2">
          <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
            <Database className="w-4 h-4" />
            <h2 className="text-sm font-semibold">Local IndexedDB Footprint</h2>
          </div>
          <p className="text-xs text-[#172033] dark:text-slate-200 font-semibold">
            {diagnostics.encryptedIncidentCount} encrypted incident(s) •{" "}
            {formatBytes(diagnostics.estimatedBytes)}
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Safety plan stored: {diagnostics.hasSafetyPlan ? "Yes (encrypted)" : "Not saved yet"} • Saved resources: {diagnostics.savedResourcesCount}
          </p>
        </GlassCard>

        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            {isUnlocked ? (
              <Unlock className="w-4 h-4 text-[#2563EB]" />
            ) : (
              <Lock className="w-4 h-4 text-[#64748B]" />
            )}
            <h2 className="text-sm font-semibold text-[#172033] dark:text-slate-100">
              Current Vault State
            </h2>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            {!hasVault
              ? "No vault initialized yet."
              : isUnlocked
                ? "Unlocked in memory."
                : "Locked — passphrase required to decrypt."}
          </p>
          {vaultMeta?.lastBackupAt && (
            <p className="text-[11px] text-[#64748B] dark:text-slate-400">
              Last backup: {formatDateTime(vaultMeta.lastBackupAt)}
            </p>
          )}
          <div className="pt-1">
            {isUnlocked ? (
              <button
                type="button"
                onClick={() => lockVault("Vault locked from Privacy & Security.")}
                className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
              >
                Lock Vault Now
              </button>
            ) : (
              <Link
                href="/journal"
                className="inline-block px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {hasVault ? "Unlock in Incident Journal" : "Initialize Vault"}
              </Link>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Passphrase Rotation + Backup & Danger Zone */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <GlassCard className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
              Change Vault Passphrase
            </h2>
          </div>
          {!hasVault ? (
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              Create your vault first in the{" "}
              <Link href="/journal" className="text-[#2563EB] underline">
                Incident Journal
              </Link>
              .
            </p>
          ) : (
            <form onSubmit={handleChangePass} className="space-y-3 text-xs">
              <div>
                <label
                  htmlFor="cur-pass"
                  className="block font-semibold mb-1 text-[#172033] dark:text-slate-200"
                >
                  Current Passphrase
                </label>
                <input
                  id="cur-pass"
                  type="password"
                  required
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="new-pass"
                  className="block font-semibold mb-1 text-[#172033] dark:text-slate-200"
                >
                  New Passphrase
                </label>
                <input
                  id="new-pass"
                  type="password"
                  required
                  value={nextPass}
                  onChange={(e) => setNextPass(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="conf-pass"
                  className="block font-semibold mb-1 text-[#172033] dark:text-slate-200"
                >
                  Confirm New Passphrase
                </label>
                <input
                  id="conf-pass"
                  type="password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-sm"
                />
              </div>
              {passError && (
                <p className="text-[#DC2626] dark:text-red-400 font-medium">
                  {passError}
                </p>
              )}
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold"
              >
                Re-encrypt & Update Passphrase
              </button>
            </form>
          )}
        </GlassCard>

        <GlassCard className="lg:col-span-6 p-5 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
              Encrypted Backups & Data Deletion
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
              Export your encrypted records to keep a safe offline copy, or restore a previous backup after unlocking your vault.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBackupModalOpen(true)}
                disabled={!isUnlocked}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-semibold disabled:opacity-45 hover:bg-slate-200/40 dark:hover:bg-slate-700/40"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Encrypted Backup</span>
              </button>
              <button
                type="button"
                onClick={() => setRestoreModalOpen(true)}
                disabled={!isUnlocked}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-semibold disabled:opacity-45 hover:bg-slate-200/40 dark:hover:bg-slate-700/40"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Restore Backup</span>
              </button>
            </div>
            {!isUnlocked && hasVault && (
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                Unlock your vault in the Incident Journal to export or restore backups.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-red-500/25 bg-red-500/[0.06] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#DC2626] dark:text-red-400">
                Clear All Local Data
              </p>
              <p className="text-[11px] text-[#64748B] dark:text-slate-300 mt-0.5">
                Permanently wipe all IndexedDB entries, safety plan, saved resources, and preferences.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setClearModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Data</span>
            </button>
          </div>
        </GlassCard>
      </div>

      {/* Clear Data Modal */}
      <Modal
        open={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        title="Permanently Clear All Local Data?"
        subtitle="This cannot be undone unless you have an external encrypted backup."
      >
        <div className="space-y-4 text-xs">
          <div className="rounded-xl bg-red-500/10 border border-red-500/25 p-3 flex items-start gap-2 text-[#DC2626] dark:text-red-300">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              All encrypted Incident Journal records, your Safety Plan, Saved Resources, and local settings will be deleted from this browser.
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setClearModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                await clearAllData();
                setClearModalOpen(false);
              }}
              className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white font-semibold"
            >
              Erase Everything
            </button>
          </div>
        </div>
      </Modal>

      {/* Backup Modal */}
      <Modal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        title="Export Encrypted Backup"
        subtitle="Protected with PBKDF2-SHA256 + AES-256-GCM + SHA-256 integrity hash."
      >
        <form onSubmit={handleBackupExport} className="space-y-4 text-xs">
          <input
            type="password"
            required
            value={backupPass}
            onChange={(e) => setBackupPass(e.target.value)}
            placeholder="Backup passphrase (min 8 chars)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBackupModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white font-semibold"
            >
              Export Backup
            </button>
          </div>
        </form>
      </Modal>

      {/* Restore Modal */}
      <Modal
        open={restoreModalOpen}
        onClose={() => setRestoreModalOpen(false)}
        title="Restore Encrypted Backup"
        subtitle="Select a ManShield JSON backup file and enter its passphrase."
      >
        <form onSubmit={handleRestore} className="space-y-4 text-xs">
          <input
            ref={restoreInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handlePickBackup}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => restoreInputRef.current?.click()}
            className="w-full py-3 px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 font-semibold"
          >
            {restoreEnv
              ? `Backup from ${formatDateTime(restoreEnv.exportedAt)}`
              : "Choose Backup (.json)"}
          </button>
          <input
            type="password"
            required
            value={restorePass}
            onChange={(e) => setRestorePass(e.target.value)}
            placeholder="Backup passphrase"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm"
          />
          {restoreError && (
            <p className="text-[#DC2626] dark:text-red-400 font-medium">
              {restoreError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRestoreModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white font-semibold"
            >
              Restore
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
