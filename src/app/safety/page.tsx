"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  FileLock2,
  GlobeLock,
  Home,
  LockKeyhole,
  MessageSquareWarning,
  PhoneCall,
  Search,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { EmergencyCard } from "@/components/ui/EmergencyCard";
import { GlassCard } from "@/components/ui/GlassCard";
import { Modal } from "@/components/ui/Modal";
import {
  SAFETY_GUIDE_SECTIONS,
  type SafetyGuideSection,
} from "@/data/safetyGuides";
import { useManShield } from "@/context/ManShieldContext";

const ICON_MAP = {
  ShieldAlert,
  Home,
  GlobeLock,
  LockKeyhole,
  Eye,
  MessageSquareWarning,
  Compass,
};

export default function SafetyCenterPage() {
  const [query, setQuery] = useState("");
  const [selectedGuide, setSelectedGuide] = useState<SafetyGuideSection | null>(
    null
  );
  const { toggleSavedResource, isResourceSaved } = useManShield();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SAFETY_GUIDE_SECTIONS;
    return SAFETY_GUIDE_SECTIONS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        s.immediateSteps.some((step) => step.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-white">
            Safety Center
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-300 max-w-2xl">
            Step-by-step guidance for urgent safety concerns, digital harassment, blackmail, and personal planning.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter safety guides..."
            aria-label="Filter safety guides"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/75 dark:bg-slate-800/75 border border-slate-200/80 dark:border-slate-700 text-xs text-[#172033] dark:text-slate-100 placeholder:text-[#64748B]"
          />
        </div>
      </div>

      {/* Persistent Emergency Shortcut */}
      <EmergencyCard compact />

      {/* 7 Safety Sections Grid */}
      {filtered.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <p className="text-sm font-medium text-[#172033] dark:text-slate-200">
            No safety guides match &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-2 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
          >
            Reset search
          </button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((section) => {
            const Icon = ICON_MAP[section.iconName];
            const saved = isResourceSaved(section.id);
            const badgeClass =
              section.urgency === "critical"
                ? "bg-red-500/12 text-[#DC2626] dark:text-red-300"
                : section.urgency === "high"
                  ? "bg-blue-600/12 text-[#2563EB] dark:text-blue-300"
                  : "bg-teal-500/12 text-teal-700 dark:text-teal-300";

            const badgeLabel =
              section.urgency === "critical"
                ? "Urgent Guidance"
                : section.urgency === "high"
                  ? "Action Steps"
                  : "Planning";

            return (
              <GlassCard
                key={section.id}
                interactive
                className="p-5 flex flex-col justify-between gap-4"
                onClick={() => setSelectedGuide(section)}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-2xl bg-blue-600/12 text-[#2563EB] dark:text-blue-300 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${badgeClass}`}
                      >
                        {badgeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleSavedResource({
                            id: section.id,
                            type: "safety",
                            title: section.title,
                            subtitle: section.shortDescription,
                          });
                        }}
                        aria-label={
                          saved ? "Remove from saved resources" : "Save guide"
                        }
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-blue-500/10 transition-colors"
                      >
                        {saved ? (
                          <BookmarkCheck className="w-4 h-4 text-[#2563EB]" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <h2 className="mt-4 text-base font-semibold text-[#172033] dark:text-slate-100">
                    {section.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                    {section.shortDescription}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/60 dark:border-slate-700/50 flex items-center justify-between text-xs">
                  <span className="text-[#64748B] dark:text-slate-400">
                    {section.immediateSteps.length} actionable steps
                  </span>
                  <span className="font-semibold text-[#2563EB] dark:text-blue-400">
                    Open Guide →
                  </span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Detailed Guide Modal */}
      <Modal
        open={Boolean(selectedGuide)}
        onClose={() => setSelectedGuide(null)}
        title={selectedGuide?.title ?? ""}
        subtitle={selectedGuide?.shortDescription}
        maxWidthClass="max-w-2xl"
        disableAnimation={selectedGuide?.urgency === "critical"}
      >
        {selectedGuide && (
          <div className="space-y-5 text-sm">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 mb-2">
                Clear Steps to Take
              </h3>
              <ol className="space-y-2">
                {selectedGuide.immediateSteps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 p-3 text-xs text-[#172033] dark:text-slate-200 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-teal-500/[0.06] border border-teal-500/20 p-3.5">
                <h4 className="text-xs font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Helpful Precautions</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-[#172033] dark:text-slate-200">
                  {selectedGuide.digitalAndPersonalPrecautions.map((item, i) => (
                    <li key={i} className="leading-relaxed">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-amber-500/[0.06] border border-amber-500/25 p-3.5">
                <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5 mb-2">
                  <XCircle className="w-4 h-4" />
                  <span>What to Avoid</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-[#172033] dark:text-slate-200">
                  {selectedGuide.whatToAvoid.map((item, i) => (
                    <li key={i} className="leading-relaxed">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-2">
                Official Resources
              </h3>
              <div className="space-y-2">
                {selectedGuide.officialResources.map((res) => (
                  <a
                    key={res.label}
                    href={res.href}
                    target={res.type === "url" ? "_blank" : undefined}
                    rel={res.type === "url" ? "noopener noreferrer" : undefined}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3.5 py-2.5 hover:border-blue-500/40 transition-colors"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#172033] dark:text-slate-100">
                        {res.label}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                        {res.detail}
                      </p>
                    </div>
                    {res.type === "tel" ? (
                      <PhoneCall className="w-4 h-4 text-[#2563EB] shrink-0" />
                    ) : (
                      <ExternalLink className="w-4 h-4 text-[#2563EB] shrink-0" />
                    )}
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
              <div className="flex items-center gap-2">
                <Link
                  href="/journal"
                  onClick={() => setSelectedGuide(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                >
                  <FileLock2 className="w-3.5 h-3.5" />
                  <span>Document in Journal</span>
                </Link>
                {selectedGuide.slug === "personal-safety-planning" && (
                  <Link
                    href="/safety-plan"
                    onClick={() => setSelectedGuide(null)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-500/30 text-[#2563EB] dark:text-blue-300 hover:bg-blue-500/10 text-xs font-semibold transition-colors"
                  >
                    <span>Open My Safety Plan</span>
                  </Link>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  void toggleSavedResource({
                    id: selectedGuide.id,
                    type: "safety",
                    title: selectedGuide.title,
                    subtitle: selectedGuide.shortDescription,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-medium text-[#172033] dark:text-slate-200 hover:bg-slate-200/40 dark:hover:bg-slate-700/40"
              >
                {isResourceSaved(selectedGuide.id) ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Save Guide</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
