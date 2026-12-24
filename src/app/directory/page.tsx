"use client";

import React, { useMemo, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  PhoneCall,
  Search,
  Users,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  SUPPORT_CATEGORIES,
  SUPPORT_DIRECTORY_LISTINGS,
  type SupportCategory,
} from "@/data/supportDirectory";
import { useManShield } from "@/context/ManShieldContext";

export default function SupportDirectoryPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SupportCategory | "All">("All");
  const [puneOnly, setPuneOnly] = useState(false);
  const { toggleSavedResource, isResourceSaved } = useManShield();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUPPORT_DIRECTORY_LISTINGS.filter((item) => {
      const catOk = category === "All" || item.category === category;
      const regionOk = !puneOnly || item.region === "Pune, Maharashtra";
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && regionOk && qOk;
    });
  }, [category, puneOnly, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-white">
            Support Directory
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-300 max-w-2xl">
            Verified emergency, legal aid, counselling, NGO, and mental health resources — focused initially on Pune, Maharashtra and national India helplines.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search organisations or Pune areas..."
            aria-label="Search support directory"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/75 dark:bg-slate-800/75 border border-slate-200/80 dark:border-slate-700 text-xs text-[#172033] dark:text-slate-100"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["All", ...SUPPORT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-[#2563EB] text-white"
                  : "bg-slate-900/5 dark:bg-white/5 text-[#64748B] dark:text-slate-300 hover:bg-slate-900/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172033] dark:text-slate-200 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={puneOnly}
            onChange={(e) => setPuneOnly(e.target.checked)}
            className="rounded border-slate-300 text-[#2563EB]"
          />
          <span>Pune, Maharashtra offices only</span>
        </label>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <p className="text-sm font-medium text-[#172033] dark:text-slate-200">
            No support listings match your filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setPuneOnly(false);
            }}
            className="mt-2 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
          >
            Show all verified resources
          </button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const saved = isResourceSaved(item.id);
            return (
              <GlassCard
                key={item.id}
                className="p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-blue-600/12 text-[#2563EB] dark:text-blue-300">
                        {item.category}
                      </span>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-teal-500/12 text-teal-700 dark:text-teal-300">
                        {item.region}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void toggleSavedResource({
                          id: item.id,
                          type: "directory",
                          title: item.name,
                          subtitle: `${item.category} • ${item.region}`,
                        })
                      }
                      aria-label={
                        saved ? "Remove from saved resources" : "Save listing"
                      }
                      className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-blue-500/10"
                    >
                      {saved ? (
                        <BookmarkCheck className="w-4 h-4 text-[#2563EB]" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div>
                    <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#172033] dark:text-slate-200">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0 mt-0.5" />
                      <span>{item.location}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#64748B] shrink-0 mt-0.5" />
                      <span>{item.timings}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Users className="w-3.5 h-3.5 text-[#64748B] shrink-0 mt-0.5" />
                      <span>
                        <strong>Eligibility:</strong> {item.eligibility}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
                  <div className="flex flex-wrap gap-2">
                    {item.phoneNumbers.map((phone) => (
                      <a
                        key={phone.number}
                        href={phone.telHref}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold tabular-nums transition-colors"
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>
                          {phone.label}: {phone.number}
                        </span>
                      </a>
                    ))}
                    {item.email && (
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-medium text-[#172033] dark:text-slate-200 hover:bg-slate-200/40 dark:hover:bg-slate-700/40"
                      >
                        <Mail className="w-3 h-3" />
                        <span>{item.email}</span>
                      </a>
                    )}
                    <a
                      href={item.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-500/30 text-[#2563EB] dark:text-blue-300 hover:bg-blue-500/10 text-xs font-semibold"
                    >
                      <span>Website</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                    <span>
                      Last verified: {item.lastVerified} ({item.verificationSourceNote})
                    </span>
                  </p>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
