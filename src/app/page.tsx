"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenText,
  Building2,
  Database,
  FileLock2,
  HardDriveDownload,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import { EmergencyCard } from "@/components/ui/EmergencyCard";
import { GlassCard } from "@/components/ui/GlassCard";
import { useManShield } from "@/context/ManShieldContext";
import { formatBytes, formatDateTime } from "@/lib/utils";

const QUICK_ACCESS_ITEMS = [
  {
    title: "Document an Incident",
    description:
      "Record dates, details, and attachments privately inside your AES-256-GCM encrypted journal.",
    href: "/journal",
    icon: FileLock2,
    accent: "bg-blue-600/12 text-[#2563EB] dark:text-blue-300",
  },
  {
    title: "Explore Safety Guides",
    description:
      "Step-by-step actions for immediate danger, cyber blackmail, stalking, and threats.",
    href: "/safety",
    icon: ShieldAlert,
    accent: "bg-teal-500/12 text-teal-700 dark:text-teal-300",
  },
  {
    title: "Find Legal Resources",
    description:
      "Plain-language Indian legal awareness covering BNS, IT Act, and evidence preservation.",
    href: "/guides",
    icon: BookOpenText,
    accent: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  },
  {
    title: "View Support Directory",
    description:
      "Verified emergency, mental health, NGO, and legal aid services in Pune & India.",
    href: "/directory",
    icon: Building2,
    accent: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
  },
];

export default function HomePage() {
  const {
    isHydrated,
    hasVault,
    isUnlocked,
    vaultMeta,
    diagnostics,
    isOnline,
    offlineReady,
    activities,
  } = useManShield();

  const encryptionValue = !isHydrated
    ? "Checking..."
    : !hasVault
      ? "Not initialized yet"
      : isUnlocked
        ? "Unlocked (AES-256-GCM)"
        : "Locked (AES-256-GCM)";

  const backupValue = !isHydrated
    ? "Checking..."
    : vaultMeta?.lastBackupAt
      ? formatDateTime(vaultMeta.lastBackupAt)
      : "No backup exported yet";

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-600/10 text-[#2563EB] dark:text-blue-300 mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Private • Offline-capable • Open-source</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#172033] dark:text-white">
            Your safety matters.
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#64748B] dark:text-slate-300 max-w-2xl">
            A private space for safety resources, guidance and personal documentation.
          </p>
        </div>

        <Link
          href="/safety-plan"
          className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
        >
          <span>Open My Safety Plan</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* Prominent Emergency Assistance Card */}
      <EmergencyCard />

      {/* Quick Access */}
      <section aria-labelledby="quick-access-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="quick-access-heading"
            className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400"
          >
            Quick Access
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {QUICK_ACCESS_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="block h-full">
                <GlassCard interactive className="p-4 h-full flex flex-col justify-between gap-4">
                  <div>
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center ${item.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="mt-3.5 text-sm font-semibold text-[#172033] dark:text-slate-100">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Privacy Status & Local Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Privacy Status Card */}
        <GlassCard className="lg:col-span-7 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                Privacy & Protection Status
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                No accounts, no cloud uploads, and no third-party tracking.
              </p>
            </div>
            <Link
              href="/privacy"
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline shrink-0"
            >
              Manage
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <StatusTile
              icon={Database}
              label="Local Storage (IndexedDB)"
              value={
                !isHydrated
                  ? "Checking..."
                  : diagnostics.indexedDbReady
                    ? `${diagnostics.encryptedIncidentCount} encrypted record(s) • ${formatBytes(diagnostics.estimatedBytes)}`
                    : "Unavailable in browser"
              }
            />
            <StatusTile
              icon={Lock}
              label="Encryption Status"
              value={encryptionValue}
            />
            <StatusTile
              icon={isOnline ? Wifi : WifiOff}
              label="Offline Availability"
              value={
                offlineReady
                  ? isOnline
                    ? "Online — Offline cache active"
                    : "Offline mode — Local access active"
                  : isOnline
                    ? "Online — Local storage ready"
                    : "Offline — Local storage ready"
              }
            />
            <StatusTile
              icon={HardDriveDownload}
              label="Last Encrypted Backup"
              value={backupValue}
            />
          </div>
        </GlassCard>

        {/* Recent Activity (Only locally stored, user-authorised) */}
        <GlassCard className="lg:col-span-5 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                Recent Local Activity
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Only user-authorised actions recorded on this device.
              </p>
            </div>
          </div>

          {!isHydrated ? (
            <div className="space-y-2.5 animate-pulse py-2">
              <div className="h-9 rounded-xl bg-slate-200/70 dark:bg-slate-700/50" />
              <div className="h-9 rounded-xl bg-slate-200/70 dark:bg-slate-700/50" />
            </div>
          ) : activities.length === 0 ? (
            <div className="flex-1 rounded-2xl border border-dashed border-slate-300/80 dark:border-slate-700/80 p-4 flex flex-col items-center justify-center text-center">
              <p className="text-xs font-medium text-[#172033] dark:text-slate-200">
                No local activity recorded yet.
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 max-w-xs">
                When you initialise your encrypted journal, save a resource, or export a backup, your private local log will appear here.
              </p>
            </div>
          ) : (
            <ul className="space-y-2 overflow-y-auto max-h-56 pr-1">
              {activities.slice(0, 6).map((act) => (
                <li
                  key={act.id}
                  className="rounded-xl bg-white/55 dark:bg-slate-800/55 border border-slate-200/60 dark:border-slate-700/60 px-3 py-2 flex items-center justify-between gap-3"
                >
                  <span className="text-xs font-medium text-[#172033] dark:text-slate-200 truncate">
                    {act.summary}
                  </span>
                  <span className="text-[11px] tabular-nums text-[#64748B] dark:text-slate-400 shrink-0">
                    {formatDateTime(act.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

function StatusTile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-white/60 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700/60 p-3.5 flex items-start gap-3">
      <div className="w-8 h-8 rounded-xl bg-blue-600/10 text-[#2563EB] dark:text-blue-300 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
          {label}
        </p>
        <p className="text-xs font-semibold text-[#172033] dark:text-slate-100 mt-0.5 break-words">
          {value}
        </p>
      </div>
    </div>
  );
}
