"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  PhoneCall,
} from "lucide-react";
import { NAV_ITEMS, type NavSection } from "./navigation";
import { useManShield } from "@/context/ManShieldContext";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/ui/BrandLogo";

const SECTIONS: NavSection[] = ["MAIN", "PERSONAL", "SYSTEM"];

export function Sidebar() {
  const pathname = usePathname();
  const {
    preferences,
    updatePreferences,
    setEmergencyModalOpen,
    savedResources,
  } = useManShield();
  const systemReduced = useReducedMotion();
  const reduceMotion = systemReduced || preferences.reducedMotion;
  const collapsed = preferences.sidebarCollapsed;

  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

  return (
    <aside
      aria-label="Primary sidebar navigation"
      className={cn(
        "hidden md:flex flex-col ms-glass-panel rounded-3xl my-3 ml-3 transition-[width] duration-200 ease-out shrink-0 overflow-hidden",
        collapsed ? "w-[74px]" : "w-[252px]"
      )}
    >
      {/* Window chrome + collapse */}
      <div className="flex items-center justify-between px-3.5 pt-3.5 pb-2.5 border-b border-slate-200/50 dark:border-slate-700/40">
        {!collapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo size={22} />
            <div className="min-w-0">
              <p className="text-sm font-semibold tracking-tight text-[#172033] dark:text-slate-100 truncate">
                ManShield
              </p>
              <p className="text-[10px] text-[#64748B] dark:text-slate-400 truncate">
                Your safety. Your control.
              </p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="mx-auto">
            <BrandLogo size={22} />
          </div>
        )}
        <button
          type="button"
          onClick={() =>
            void updatePreferences({ sidebarCollapsed: !collapsed })
          }
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] dark:text-slate-400 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors",
            collapsed && "hidden"
          )}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {collapsed && (
        <button
          type="button"
          onClick={() => void updatePreferences({ sidebarCollapsed: false })}
          aria-label="Expand sidebar"
          className="mx-auto mt-2 p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] dark:text-slate-400 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {SECTIONS.map((section) => {
          const items = NAV_ITEMS.filter((item) => item.section === section);
          return (
            <div key={section}>
              {!collapsed && (
                <p className="px-2.5 mb-1.5 text-[10px] font-semibold tracking-wider uppercase text-[#64748B] dark:text-slate-400">
                  {section}
                </p>
              )}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const isActive = normalizedPath === item.href;
                  const Icon = item.icon;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "relative flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium transition-colors group",
                          collapsed && "justify-center px-2",
                          isActive
                            ? "text-[#2563EB] dark:text-blue-300"
                            : "text-[#172033]/85 dark:text-slate-300 hover:text-[#172033] dark:hover:text-white hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06]"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={
                              reduceMotion ? undefined : "sidebar-active-pill"
                            }
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 border border-blue-500/20 dark:border-blue-400/25"
                          />
                        )}
                        <Icon
                          className={cn(
                            "w-4 h-4 shrink-0 relative z-10 transition-transform duration-150",
                            !isActive && "group-hover:scale-105",
                            isActive
                              ? "text-[#2563EB] dark:text-blue-400"
                              : "text-[#64748B] dark:text-slate-400"
                          )}
                        />
                        {!collapsed && (
                          <span className="relative z-10 truncate flex-1">
                            {item.label}
                          </span>
                        )}
                        {!collapsed &&
                          item.id === "saved" &&
                          savedResources.length > 0 && (
                            <span className="relative z-10 text-[10px] tabular-nums px-1.5 py-0.5 rounded-full bg-blue-500/15 text-[#2563EB] dark:text-blue-300">
                              {savedResources.length}
                            </span>
                          )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Emergency quick trigger */}
      <div className="p-2.5 border-t border-slate-200/50 dark:border-slate-700/40">
        <button
          type="button"
          onClick={() => setEmergencyModalOpen(true)}
          className={cn(
            "w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors bg-red-600/10 hover:bg-red-600/15 border border-red-600/20 text-[#DC2626] dark:text-red-400",
            collapsed && "justify-center px-2"
          )}
          title="Open Emergency Contacts (112 & 14416)"
        >
          <PhoneCall className="w-4 h-4 shrink-0" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-tight">
                Need Urgent Help?
              </p>
              <p className="text-[11px] opacity-85 truncate">
                112 • Tele-MANAS 14416
              </p>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
