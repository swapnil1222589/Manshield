"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Eye,
  Globe,
  Info,
  Lock,
  Monitor,
  Moon,
  Shield,
  Sliders,
  Sun,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Modal } from "@/components/ui/Modal";
import { useManShield } from "@/context/ManShieldContext";
import { formatBytes, formatDateTime } from "@/lib/utils";
import type { ThemeMode } from "@/types/manshield";

type SettingsSection = "GENERAL" | "PRIVACY" | "SECURITY" | "ABOUT";

const SETTINGS_TABS: Array<{
  id: SettingsSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "GENERAL", label: "General", icon: Sliders },
  { id: "PRIVACY", label: "Privacy", icon: Eye },
  { id: "SECURITY", label: "Security", icon: Shield },
  { id: "ABOUT", label: "About", icon: Info },
];

export default function SettingsPage() {
  const [section, setSection] = useState<SettingsSection>("GENERAL");
  const [clearOpen, setClearOpen] = useState(false);

  const {
    preferences,
    updatePreferences,
    diagnostics,
    hasVault,
    isUnlocked,
    vaultMeta,
    lockVault,
    clearAllData,
    exportJournalPdf,
    incidents,
    pushToast,
  } = useManShield();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-white">
          System Settings
        </h1>
        <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-300">
          Preferences are saved locally in IndexedDB and apply immediately across your workspace.
        </p>
      </div>

      {/* macOS System Settings-style Split Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Settings Sidebar */}
        <GlassCard className="lg:col-span-4 xl:col-span-3 p-2.5 h-fit">
          <nav aria-label="Settings sections" className="space-y-1">
            {SETTINGS_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSection(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#2563EB] text-white"
                      : "text-[#172033] dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </GlassCard>

        {/* Right Settings Detail Panel */}
        <GlassCard strong className="lg:col-span-8 xl:col-span-9 p-5 sm:p-6 space-y-6">
          {section === "GENERAL" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                  General Preferences
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Appearance, language, and accessibility options.
                </p>
              </div>

              {/* Theme */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#172033] dark:text-slate-200">
                  Appearance Theme
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { value: "light", label: "Light", icon: Sun },
                      { value: "dark", label: "Dark", icon: Moon },
                      { value: "system", label: "System", icon: Monitor },
                    ] as Array<{
                      value: ThemeMode;
                      label: string;
                      icon: React.ComponentType<{ className?: string }>;
                    }>
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = preferences.theme === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          void updatePreferences({ theme: opt.value })
                        }
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                          active
                            ? "border-[#2563EB] bg-blue-600/12 text-[#2563EB] dark:text-blue-300"
                            : "border-slate-200/80 dark:border-slate-700 hover:bg-slate-900/5 dark:hover:bg-white/5"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language */}
              <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Globe className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#172033] dark:text-slate-100">
                      Language
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                      English (India) is active. Community translations (Marathi, Hindi) are planned on the open-source roadmap.
                    </p>
                  </div>
                </div>
                <select
                  aria-label="Application language"
                  value={preferences.language}
                  onChange={() =>
                    void updatePreferences({ language: "en-IN" })
                  }
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                >
                  <option value="en-IN">English (India)</option>
                </select>
              </div>

              {/* Accessibility */}
              <div className="space-y-2.5">
                <span className="block text-xs font-semibold text-[#172033] dark:text-slate-200">
                  Accessibility
                </span>

                <ToggleRow
                  label="Reduce motion & window transitions"
                  description="Minimises Framer Motion spring transitions across the workspace."
                  checked={preferences.reducedMotion}
                  onChange={(v) =>
                    void updatePreferences({ reducedMotion: v })
                  }
                />
                <ToggleRow
                  label="Increase panel border contrast"
                  description="Strengthens glass surface borders and text legibility."
                  checked={preferences.highContrast}
                  onChange={(v) =>
                    void updatePreferences({ highContrast: v })
                  }
                />
                <ToggleRow
                  label="Larger readable text"
                  description="Increases base typography scale for comfortable reading."
                  checked={preferences.largeText}
                  onChange={(v) => void updatePreferences({ largeText: v })}
                />
              </div>
            </div>
          )}

          {section === "PRIVACY" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                  Privacy & Local Storage
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  All records remain strictly in your browser&apos;s IndexedDB.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4">
                  <p className="text-[#64748B] dark:text-slate-400">
                    IndexedDB Status
                  </p>
                  <p className="font-semibold text-[#172033] dark:text-slate-100 mt-1">
                    {diagnostics.indexedDbReady ? "Active" : "Unavailable"} •{" "}
                    {formatBytes(diagnostics.estimatedBytes)}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4">
                  <p className="text-[#64748B] dark:text-slate-400">
                    Encrypted Journal Entries
                  </p>
                  <p className="font-semibold text-[#172033] dark:text-slate-100 mt-1">
                    {diagnostics.encryptedIncidentCount} record(s)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!isUnlocked) {
                      pushToast({
                        title: "Unlock vault first",
                        description:
                          "Unlock in Incident Journal or Privacy & Security to export.",
                        tone: "info",
                      });
                      return;
                    }
                    if (incidents.length === 0) {
                      pushToast({
                        title: "No incident records to export",
                        tone: "info",
                      });
                      return;
                    }
                    void exportJournalPdf();
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-semibold hover:bg-slate-200/40 dark:hover:bg-slate-700/40"
                >
                  Export Decrypted PDF
                </button>
                <Link
                  href="/privacy"
                  className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  Open Encrypted Backup Tools
                </Link>
                <button
                  type="button"
                  onClick={() => setClearOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold"
                >
                  Clear Local Records
                </button>
              </div>
            </div>
          )}

          {section === "SECURITY" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                  Security & Auto-Lock
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Control when your in-memory AES-256-GCM key clears automatically.
                </p>
              </div>

              <ToggleRow
                label="Enable automatic inactivity lock"
                description="Clears your decrypted records and CryptoKey from memory when idle."
                checked={preferences.appLockEnabled}
                onChange={(v) =>
                  void updatePreferences({ appLockEnabled: v })
                }
              />

              <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#172033] dark:text-slate-100">
                    Auto-lock timer
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    Duration of inactivity before locking the vault.
                  </p>
                </div>
                <select
                  aria-label="Auto-lock timer"
                  disabled={!preferences.appLockEnabled}
                  value={preferences.autoLockMinutes}
                  onChange={(e) =>
                    void updatePreferences({
                      autoLockMinutes: Number(e.target.value) as
                        | 5
                        | 15
                        | 30
                        | 0,
                    })
                  }
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium disabled:opacity-50"
                >
                  <option value={5}>5 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={0}>Never (manual lock only)</option>
                </select>
              </div>

              <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#172033] dark:text-slate-100">
                    Passphrase & Backup Management
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {vaultMeta?.lastBackupAt
                      ? `Last backup: ${formatDateTime(vaultMeta.lastBackupAt)}`
                      : "No encrypted backup exported yet."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {isUnlocked && (
                    <button
                      type="button"
                      onClick={() => lockVault("Vault locked from Settings.")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Lock Now</span>
                    </button>
                  )}
                  <Link
                    href="/privacy"
                    className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    {hasVault ? "Manage Passphrase & Backups" : "Set Up Vault"}
                  </Link>
                </div>
              </div>
            </div>
          )}

          {section === "ABOUT" && (
            <div className="space-y-4 text-xs text-[#172033] dark:text-slate-200">
              <div>
                <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                  About ManShield
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Your safety. Your privacy. Your control.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4">
                  <p className="text-[#64748B] dark:text-slate-400">Version</p>
                  <p className="font-semibold mt-1">0.1.0 (India MVP)</p>
                </div>
                <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4">
                  <p className="text-[#64748B] dark:text-slate-400">
                    Open-Source Licence
                  </p>
                  <p className="font-semibold mt-1">MIT License</p>
                </div>
                <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4">
                  <p className="text-[#64748B] dark:text-slate-400">
                    GitHub Repository
                  </p>
                  <a
                    href="https://github.com/manshield/manshield"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#2563EB] dark:text-blue-400 hover:underline mt-1 inline-block"
                  >
                    github.com/manshield/manshield
                  </a>
                </div>
                <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4">
                  <p className="text-[#64748B] dark:text-slate-400">
                    Security Policy
                  </p>
                  <Link
                    href="/about"
                    className="font-semibold text-[#2563EB] dark:text-blue-400 hover:underline mt-1 inline-block"
                  >
                    View Security & Disclosure Policy
                  </Link>
                </div>
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      <Modal
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        title="Clear All Local Records?"
        subtitle="This permanently deletes all locally stored IndexedDB records on this device."
      >
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setClearOpen(false)}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              await clearAllData();
              setClearOpen(false);
            }}
            className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold"
          >
            Delete All Data
          </button>
        </div>
      </Modal>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700 p-4 flex items-center justify-between gap-4 cursor-pointer">
      <div>
        <p className="text-xs font-semibold text-[#172033] dark:text-slate-100">
          {label}
        </p>
        <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5">
          {description}
        </p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-[#2563EB] shrink-0"
      />
    </label>
  );
}
