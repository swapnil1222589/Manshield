"use client";

import React, { useState } from "react";
import { AlertTriangle, KeyRound, Lock, ShieldCheck, Trash2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Modal } from "@/components/ui/Modal";
import { useManShield } from "@/context/ManShieldContext";
import { evaluatePassphraseStrength } from "@/lib/crypto";

interface VaultGateProps {
  title?: string;
  description?: string;
}

export function VaultGate({
  title = "Private Encrypted Vault",
  description = "Your records are encrypted locally with AES-256-GCM before being saved to IndexedDB. Your passphrase is never stored or transmitted.",
}: VaultGateProps) {
  const { hasVault, setupVault, unlockVault, clearAllData, pushToast } =
    useManShield();

  const [passphrase, setPassphrase] = useState("");
  const [confirmPassphrase, setConfirmPassphrase] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const strength = evaluatePassphraseStrength(passphrase);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (passphrase.length < 8) {
      setError("Use at least 8 characters for your encryption passphrase.");
      return;
    }
    if (passphrase !== confirmPassphrase) {
      setError("Passphrases do not match.");
      return;
    }
    setBusy(true);
    try {
      await setupVault(passphrase);
      setPassphrase("");
      setConfirmPassphrase("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not initialize local vault."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!passphrase) {
      setError("Enter your vault passphrase.");
      return;
    }
    setBusy(true);
    try {
      const ok = await unlockVault(passphrase);
      if (!ok) {
        setError("Incorrect passphrase. Please try again.");
      } else {
        setPassphrase("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to unlock vault.");
    } finally {
      setBusy(false);
    }
  };

  const handleResetConfirm = async () => {
    await clearAllData();
    setResetModalOpen(false);
    setPassphrase("");
    setError(null);
    pushToast({
      title: "Vault cleared",
      description: "You can now create a fresh local passphrase.",
      tone: "info",
    });
  };

  return (
    <div className="max-w-xl mx-auto py-4">
      <GlassCard strong className="p-6 sm:p-7">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-blue-600/12 text-[#2563EB] dark:text-blue-300 flex items-center justify-center shrink-0">
            {hasVault ? (
              <Lock className="w-5 h-5" />
            ) : (
              <KeyRound className="w-5 h-5" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#172033] dark:text-slate-100">
              {hasVault ? "Unlock " + title : "Set Up " + title}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        {!hasVault ? (
          <form onSubmit={handleSetup} className="space-y-4">
            <div>
              <label
                htmlFor="vault-setup-pass"
                className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5"
              >
                Create Passphrase
              </label>
              <input
                id="vault-setup-pass"
                type="password"
                autoComplete="new-password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="At least 8 characters (4+ words recommended)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm text-[#172033] dark:text-slate-100"
              />
              {passphrase && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          strength.score >= step
                            ? strength.score >= 3
                              ? "bg-teal-500"
                              : "bg-blue-500"
                            : "bg-slate-200 dark:bg-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    Strength: <strong>{strength.label}</strong> — {strength.feedback}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="vault-setup-confirm"
                className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5"
              >
                Confirm Passphrase
              </label>
              <input
                id="vault-setup-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassphrase}
                onChange={(e) => setConfirmPassphrase(e.target.value)}
                placeholder="Re-enter your passphrase"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm text-[#172033] dark:text-slate-100"
              />
            </div>

            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>
                ManShield never saves your passphrase. If it is lost, encrypted records on this device cannot be recovered.
              </span>
            </div>

            {error && (
              <p className="text-xs font-medium text-[#DC2626] dark:text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{busy ? "Deriving key..." : "Create Encrypted Vault"}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label
                htmlFor="vault-unlock-pass"
                className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1.5"
              >
                Vault Passphrase
              </label>
              <input
                id="vault-unlock-pass"
                type="password"
                autoComplete="current-password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter your local passphrase"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm text-[#172033] dark:text-slate-100"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-[#DC2626] dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                <span>{busy ? "Decrypting..." : "Unlock Vault"}</span>
              </button>
              <button
                type="button"
                onClick={() => setResetModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-red-500/25 text-[#DC2626] dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Forgot / Reset</span>
              </button>
            </div>
          </form>
        )}
      </GlassCard>

      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Erase & Reset Local Vault?"
        subtitle="Because ManShield never stores your passphrase, resetting the vault permanently deletes all encrypted local records on this device."
      >
        <div className="flex items-center justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setResetModalOpen(false)}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleResetConfirm}
            className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold"
          >
            Yes, Erase Local Vault
          </button>
        </div>
      </Modal>
    </div>
  );
}
