"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  BookOpenText,
  CalendarClock,
  ExternalLink,
  Scale,
  Search,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  GLOBAL_LEGAL_DISCLAIMER,
  LEGAL_CATEGORIES,
  LEGAL_GUIDE_ARTICLES,
  type LegalCategory,
  type LegalGuideArticle,
} from "@/data/legalGuides";
import { useManShield } from "@/context/ManShieldContext";

export default function LegalGuidesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<LegalCategory | "All">("All");
  const [selectedId, setSelectedId] = useState<string>(
    LEGAL_GUIDE_ARTICLES[0].id
  );
  const { toggleSavedResource, isResourceSaved } = useManShield();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEGAL_GUIDE_ARTICLES.filter((a) => {
      const catMatch = category === "All" || a.category === category;
      const qMatch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.shortExplanation.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.officialReferences.some((r) =>
          r.citation.toLowerCase().includes(q)
        );
      return catMatch && qMatch;
    });
  }, [category, query]);

  const activeArticle: LegalGuideArticle | null = useMemo(
    () =>
      filtered.find((a) => a.id === selectedId) ??
      filtered[0] ??
      null,
    [filtered, selectedId]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-white">
            Legal Guides
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-300 max-w-2xl">
            Plain-language legal awareness for India covering rights, BNS 2023, IT Act 2000, evidence preservation, and free legal aid.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search legal topics or sections..."
            aria-label="Search legal guides"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/75 dark:bg-slate-800/75 border border-slate-200/80 dark:border-slate-700 text-xs text-[#172033] dark:text-slate-100"
          />
        </div>
      </div>

      {/* Prominent Legal Information vs Legal Advice Banner */}
      <div className="rounded-2xl bg-amber-500/[0.08] border border-amber-500/25 px-4 py-3 flex items-start gap-2.5 text-xs text-[#172033] dark:text-slate-200">
        <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">{GLOBAL_LEGAL_DISCLAIMER}</p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(["All", ...LEGAL_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              category === cat
                ? "bg-[#2563EB] text-white"
                : "bg-slate-900/5 dark:bg-white/5 text-[#64748B] dark:text-slate-300 hover:bg-slate-900/10 dark:hover:bg-white/10"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Library Split View */}
      {filtered.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <p className="text-sm font-medium text-[#172033] dark:text-slate-200">
            No legal guides match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            className="mt-2 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
          >
            Reset filters
          </button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Article List */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-2.5">
            {filtered.map((article) => {
              const active = activeArticle?.id === article.id;
              return (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => setSelectedId(article.id)}
                  className={`w-full text-left rounded-2xl p-4 transition-colors border ${
                    active
                      ? "ms-glass-strong border-blue-500/40 bg-blue-600/[0.08]"
                      : "ms-glass-panel hover:border-blue-500/30"
                  }`}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-blue-600/10 text-[#2563EB] dark:text-blue-300">
                    {article.category}
                  </span>
                  <h2 className="mt-2 text-sm font-semibold text-[#172033] dark:text-slate-100 leading-snug">
                    {article.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400 line-clamp-2">
                    {article.shortExplanation}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Article Reader */}
          {activeArticle && (
            <GlassCard strong className="lg:col-span-7 xl:col-span-8 p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-slate-700/60">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-blue-600/12 text-[#2563EB] dark:text-blue-300">
                    <BookOpenText className="w-3 h-3" />
                    <span>{activeArticle.category}</span>
                  </span>
                  <h2 className="mt-2.5 text-xl font-bold text-[#172033] dark:text-white leading-snug">
                    {activeArticle.title}
                  </h2>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#64748B] dark:text-slate-400">
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>Last reviewed: {activeArticle.lastReviewed}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    void toggleSavedResource({
                      id: activeArticle.id,
                      type: "legal",
                      title: activeArticle.title,
                      subtitle: activeArticle.category,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-semibold hover:bg-slate-200/40 dark:hover:bg-slate-700/40 shrink-0"
                >
                  {isResourceSaved(activeArticle.id) ? (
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

              <p className="text-sm text-[#172033] dark:text-slate-200 leading-relaxed">
                {activeArticle.shortExplanation}
              </p>

              {/* Statutory Scope & Gender-Applicability Clarity */}
              <div className="rounded-2xl bg-blue-500/[0.06] border border-blue-500/20 p-4 text-xs text-[#172033] dark:text-slate-200 leading-relaxed">
                <p className="font-semibold text-[#2563EB] dark:text-blue-300 mb-1 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Statutory Scope & Applicability</span>
                </p>
                <p>{activeArticle.genderApplicabilityNote}</p>
              </div>

              {/* Practical Steps */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-2.5">
                  Practical Steps
                </h3>
                <ol className="space-y-2">
                  {activeArticle.practicalSteps.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 p-3 text-xs text-[#172033] dark:text-slate-200 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Official References */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-2.5">
                  Official References
                </h3>
                <div className="space-y-2">
                  {activeArticle.officialReferences.map((ref) => (
                    <div
                      key={ref.citation}
                      className="rounded-xl bg-white/65 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 p-3 flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#172033] dark:text-slate-100">
                          {ref.citation}
                        </p>
                        <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5">
                          {ref.description}
                        </p>
                      </div>
                      {ref.url && (
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${ref.citation}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400 shrink-0 hover:underline"
                        >
                          <span>Source</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Article Disclaimer */}
              <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/60 text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                <strong>Disclaimer:</strong> {activeArticle.disclaimer}
              </div>
            </GlassCard>
          )}
        </div>
      )}
    </div>
  );
}
