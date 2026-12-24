"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  FileLock2,
  Home,
  Menu,
  Moon,
  PhoneCall,
  ShieldAlert,
  Sun,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getNavItemByPathname, NAV_ITEMS } from "./navigation";
import { useManShield } from "@/context/ManShieldContext";
import { cn } from "@/lib/utils";

const PRIMARY_MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/safety", label: "Safety", icon: ShieldAlert },
  { href: "/journal", label: "Journal", icon: FileLock2 },
  { href: "/guides", label: "Guides", icon: BookOpenText },
];

export function MobileHeader() {
  const pathname = usePathname();
  const active = getNavItemByPathname(pathname);
  const {
    resolvedTheme,
    updatePreferences,
    setEmergencyModalOpen,
    isOnline,
  } = useManShield();

  return (
    <header className="md:hidden sticky top-0 z-40 ms-glass-strong border-x-0 border-t-0 px-4 py-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <BrandLogo size={22} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#172033] dark:text-slate-100 truncate">
            {active.pageTitle}
          </p>
          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
            ManShield {isOnline ? "• Private Local" : "• Offline Mode"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setEmergencyModalOpen(true)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-red-600/12 text-[#DC2626] dark:text-red-400 text-xs font-semibold min-h-[36px]"
          aria-label="Open emergency help contacts"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>112</span>
        </button>
        <button
          type="button"
          onClick={() =>
            void updatePreferences({
              theme: resolvedTheme === "dark" ? "light" : "dark",
            })
          }
          aria-label="Toggle theme"
          className="p-2 rounded-full text-[#64748B] dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 min-h-[36px] min-w-[36px] flex items-center justify-center"
        >
          {resolvedTheme === "dark" ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const { mobileMoreOpen, setMobileMoreOpen } = useManShield();

  const isSecondaryRoute = !PRIMARY_MOBILE_TABS.some(
    (t) => t.href === normalized
  );

  return (
    <>
      {mobileMoreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-end"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="w-full ms-glass-strong rounded-t-3xl p-5 pb-8 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-base font-semibold text-[#172033] dark:text-slate-100">
                All ManShield Tools
              </p>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-full bg-slate-200/60 dark:bg-slate-700/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = normalized === item.href;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileMoreOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-medium min-h-[46px]",
                      active
                        ? "bg-blue-600/12 text-[#2563EB] dark:text-blue-300"
                        : "text-[#172033] dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 ms-glass-strong border-x-0 border-b-0 px-2 py-1.5 flex items-center justify-around"
      >
        {PRIMARY_MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = normalized === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl min-h-[44px] min-w-[56px] text-[11px] font-medium transition-colors",
                active
                  ? "text-[#2563EB] dark:text-blue-400"
                  : "text-[#64748B] dark:text-slate-400"
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl min-h-[44px] min-w-[56px] text-[11px] font-medium transition-colors",
            isSecondaryRoute || mobileMoreOpen
              ? "text-[#2563EB] dark:text-blue-400"
              : "text-[#64748B] dark:text-slate-400"
          )}
        >
          <Menu className="w-4 h-4" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
}
