"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookmarkX, BookmarkCheck } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useManShield } from "@/context/ManShieldContext";
import { formatDateTime } from "@/lib/utils";

const TYPE_ROUTE: Record<"safety" | "legal" | "directory", string> = {
  safety: "/safety",
  legal: "/guides",
  directory: "/directory",
};

const TYPE_LABEL: Record<"safety" | "legal" | "directory", string> = {
  safety: "Safety Guide",
  legal: "Legal Guide",
  directory: "Support Listing",
};

export default function SavedResourcesPage() {
  const { savedResources, toggleSavedResource } = useManShield();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-white">
          Saved Resources
        </h1>
        <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-300">
          Bookmarked guides and verified support services stored locally on your device for quick offline access.
        </p>
      </div>

      {savedResources.length === 0 ? (
        <GlassCard className="p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-600/10 text-[#2563EB] dark:text-blue-300 flex items-center justify-center mx-auto">
            <BookmarkCheck className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
            No saved resources yet
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-md mx-auto">
            Tap the bookmark icon on any Safety Guide, Legal Guide, or Support Directory listing to pin it here.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Link
              href="/safety"
              className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold"
            >
              Browse Safety Center
            </Link>
            <Link
              href="/directory"
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold"
            >
              Browse Support Directory
            </Link>
          </div>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedResources.map((item) => (
            <GlassCard
              key={item.id}
              className="p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-blue-600/12 text-[#2563EB] dark:text-blue-300">
                    {TYPE_LABEL[item.type]}
                  </span>
                  <span className="text-[11px] tabular-nums text-[#64748B] dark:text-slate-400">
                    Saved {formatDateTime(item.savedAt)}
                  </span>
                </div>
                <h2 className="mt-2.5 text-base font-semibold text-[#172033] dark:text-slate-100">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  {item.subtitle}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                <Link
                  href={TYPE_ROUTE[item.type]}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
                >
                  <span>Open in {TYPE_LABEL[item.type]}s</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => void toggleSavedResource(item)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#DC2626]"
                >
                  <BookmarkX className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
