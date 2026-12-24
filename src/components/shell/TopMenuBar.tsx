"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Lock,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  Wifi,
  WifiOff,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getNavItemByPathname } from "./navigation";
import { useManShield } from "@/context/ManShieldContext";
import { cn } from "@/lib/utils";

type OpenMenu = "dashboard" | "file" | "view" | "help" | null;

export function TopMenuBar() {
  const pathname = usePathname();
  const router = useRouter();
  const activeNav = getNavItemByPathname(pathname);
  const {
    isOnline,
    offlineReady,
    hasVault,
    isUnlocked,
    lockVault,
    resolvedTheme,
    preferences,
    updatePreferences,
    setEmergencyModalOpen,
    exportJournalPdf,
    incidents,
    pushToast,
  } = useManShield();

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [clockLabel, setClockLabel] = useState("");
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockLabel(
        new Intl.DateTimeFormat("en-IN", {
          weekday: "short",
          hour: "2-digit",
          minute: "2-digit",
        }).format(now)
      );
    };
    updateClock();
    const id = setInterval(updateClock, 20000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [openMenu]);

  const toggleTheme = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    void updatePreferences({ theme: next });
  };

  const navigateTo = (href: string) => {
    setOpenMenu(null);
    router.push(href);
  };

  const privacyLabel = !hasVault
    ? "Local Only"
    : isUnlocked
      ? "Vault Unlocked"
      : "Vault Locked";

  return (
    <header
      ref={menuContainerRef}
      className="hidden md:flex items-center justify-between h-9 px-3.5 ms-glass-strong border-x-0 border-t-0 rounded-none sticky top-0 z-40 select-none text-xs"
    >
      {/* Left: Logo + macOS-style menu items */}
      <div className="flex items-center gap-1 min-w-0">
        <button
          type="button"
          onClick={() => navigateTo("/")}
          className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors font-semibold text-[#172033] dark:text-slate-100"
        >
          <BrandLogo size={17} />
          <span>ManShield</span>
        </button>

        <nav className="flex items-center gap-0.5 ml-1" aria-label="Application menu">
          {(
            [
              { id: "dashboard", label: "Dashboard" },
              { id: "file", label: "File" },
              { id: "view", label: "View" },
              { id: "help", label: "Help" },
            ] as const
          ).map((menu) => (
            <div key={menu.id} className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((cur) => (cur === menu.id ? null : menu.id))
                }
                aria-expanded={openMenu === menu.id}
                className={cn(
                  "px-2.5 py-1 rounded-md font-medium transition-colors",
                  openMenu === menu.id
                    ? "bg-blue-600 text-white"
                    : "text-[#172033]/85 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10"
                )}
              >
                {menu.label}
              </button>

              {openMenu === menu.id && (
                <div className="absolute left-0 top-full mt-1.5 w-56 rounded-xl ms-glass-strong p-1.5 shadow-xl z-50 border border-slate-200/80 dark:border-slate-700/80">
                  {menu.id === "dashboard" && (
                    <>
                      <MenuAction
                        label="Open Home Dashboard"
                        onClick={() => navigateTo("/")}
                      />
                      <MenuAction
                        label="Safety Center"
                        onClick={() => navigateTo("/safety")}
                      />
                      <MenuAction
                        label="My Safety Plan"
                        onClick={() => navigateTo("/safety-plan")}
                      />
                      <div className="my-1 h-px bg-slate-200/70 dark:bg-slate-700/60" />
                      <MenuAction
                        label="Immediate Help (112 / 14416)"
                        tone="danger"
                        onClick={() => {
                          setOpenMenu(null);
                          setEmergencyModalOpen(true);
                        }}
                      />
                    </>
                  )}

                  {menu.id === "file" && (
                    <>
                      <MenuAction
                        label="New Incident Entry"
                        onClick={() => navigateTo("/journal?new=1")}
                      />
                      <MenuAction
                        label="Export Journal PDF"
                        onClick={() => {
                          setOpenMenu(null);
                          if (!isUnlocked) {
                            pushToast({
                              title: "Unlock vault first",
                              description:
                                "Open Incident Journal and unlock your vault to export a PDF.",
                              tone: "info",
                            });
                            router.push("/journal");
                            return;
                          }
                          if (incidents.length === 0) {
                            pushToast({
                              title: "No incidents to export",
                              tone: "info",
                            });
                            return;
                          }
                          void exportJournalPdf();
                        }}
                      />
                      <MenuAction
                        label="Backup & Restore Vault"
                        onClick={() => navigateTo("/privacy")}
                      />
                      {isUnlocked && (
                        <>
                          <div className="my-1 h-px bg-slate-200/70 dark:bg-slate-700/60" />
                          <MenuAction
                            label="Lock Vault Now"
                            onClick={() => {
                              setOpenMenu(null);
                              lockVault("Vault locked from File menu.");
                            }}
                          />
                        </>
                      )}
                    </>
                  )}

                  {menu.id === "view" && (
                    <>
                      <MenuAction
                        label={
                          preferences.sidebarCollapsed
                            ? "Expand Sidebar"
                            : "Collapse Sidebar"
                        }
                        onClick={() => {
                          setOpenMenu(null);
                          void updatePreferences({
                            sidebarCollapsed: !preferences.sidebarCollapsed,
                          });
                        }}
                      />
                      <MenuAction
                        label={
                          resolvedTheme === "dark"
                            ? "Switch to Light Mode"
                            : "Switch to Dark Mode"
                        }
                        onClick={() => {
                          setOpenMenu(null);
                          toggleTheme();
                        }}
                      />
                      <MenuAction
                        label={
                          preferences.reducedMotion
                            ? "Enable Standard Animations"
                            : "Enable Reduced Motion"
                        }
                        onClick={() => {
                          setOpenMenu(null);
                          void updatePreferences({
                            reducedMotion: !preferences.reducedMotion,
                          });
                        }}
                      />
                    </>
                  )}

                  {menu.id === "help" && (
                    <>
                      <MenuAction
                        label="Immediate Emergency Contacts"
                        tone="danger"
                        onClick={() => {
                          setOpenMenu(null);
                          setEmergencyModalOpen(true);
                        }}
                      />
                      <MenuAction
                        label="Legal Guides & Disclaimer"
                        onClick={() => navigateTo("/guides")}
                      />
                      <MenuAction
                        label="Pune & India Support Directory"
                        onClick={() => navigateTo("/directory")}
                      />
                      <div className="my-1 h-px bg-slate-200/70 dark:bg-slate-700/60" />
                      <MenuAction
                        label="About ManShield"
                        onClick={() => navigateTo("/about")}
                      />
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      {/* Center: Current Page Title */}
      <div className="font-semibold text-[#172033] dark:text-slate-100 truncate px-3">
        {activeNav.pageTitle}
      </div>

      {/* Right: Network status, Privacy indicator, Theme switch, Clock, Settings */}
      <div className="flex items-center gap-2 shrink-0">
        <span
          title={
            isOnline
              ? offlineReady
                ? "Online — Offline cache active"
                : "Online"
              : "Offline mode — Local data & cached guides available"
          }
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-medium",
            isOnline
              ? "bg-teal-500/12 text-teal-700 dark:text-teal-300"
              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
          )}
        >
          {isOnline ? (
            <Wifi className="w-3 h-3" />
          ) : (
            <WifiOff className="w-3 h-3" />
          )}
          <span>{isOnline ? "Online" : "Offline"}</span>
        </span>

        <button
          type="button"
          onClick={() => navigateTo("/privacy")}
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-medium transition-colors",
            isUnlocked
              ? "bg-blue-500/12 text-blue-700 dark:text-blue-300"
              : "bg-slate-500/12 text-[#172033] dark:text-slate-300 hover:bg-slate-500/20"
          )}
          title="View Privacy & Security status"
        >
          {isUnlocked ? (
            <ShieldCheck className="w-3 h-3 text-blue-600 dark:text-blue-400" />
          ) : (
            <Lock className="w-3 h-3" />
          )}
          <span>{privacyLabel}</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
          className="p-1 rounded-md text-[#64748B] dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors"
        >
          {resolvedTheme === "dark" ? (
            <Sun className="w-3.5 h-3.5" />
          ) : (
            <Moon className="w-3.5 h-3.5" />
          )}
        </button>

        <span className="tabular-nums text-[#64748B] dark:text-slate-300 px-1">
          {clockLabel}
        </span>

        <button
          type="button"
          onClick={() => navigateTo("/settings")}
          aria-label="Open Settings"
          className="p-1 rounded-md text-[#64748B] dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}

function MenuAction({
  label,
  onClick,
  tone = "default",
}: {
  label: string;
  onClick: () => void;
  tone?: "default" | "danger";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
        tone === "danger"
          ? "text-[#DC2626] dark:text-red-400 hover:bg-red-500/10"
          : "text-[#172033] dark:text-slate-100 hover:bg-blue-600 hover:text-white"
      )}
    >
      {label}
    </button>
  );
}
