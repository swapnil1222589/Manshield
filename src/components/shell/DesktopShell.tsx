"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { TopMenuBar } from "./TopMenuBar";
import { Sidebar } from "./Sidebar";
import { MobileBottomNav, MobileHeader } from "./MobileNav";
import { EmergencyModal } from "./EmergencyModal";
import { ToastViewport } from "@/components/ui/ToastViewport";
import { useManShield } from "@/context/ManShieldContext";

export function DesktopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { preferences } = useManShield();
  const systemReduced = useReducedMotion();
  const reduceMotion = systemReduced || preferences.reducedMotion;

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden">
      {/* Subtle calming macOS Sequoia-inspired ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-36 -left-24 h-[480px] w-[480px] rounded-full bg-blue-400/15 dark:bg-blue-600/14 blur-3xl" />
        <div className="absolute top-1/3 -right-28 h-[420px] w-[420px] rounded-full bg-teal-400/12 dark:bg-teal-500/10 blur-3xl" />
        <div className="absolute -bottom-36 left-1/3 h-[420px] w-[420px] rounded-full bg-sky-300/14 dark:bg-indigo-600/10 blur-3xl" />
      </div>

      <TopMenuBar />
      <MobileHeader />

      <div className="flex-1 flex min-h-0 max-w-[1600px] w-full mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-3 pb-24 md:p-4 md:pb-5 flex flex-col">
          <div className="ms-glass-panel rounded-3xl flex-1 p-5 sm:p-7 md:p-8 overflow-x-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pathname}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="h-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <MobileBottomNav />
      <EmergencyModal />
      <ToastViewport />
    </div>
  );
}
