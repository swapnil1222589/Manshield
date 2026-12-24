"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useManShield } from "@/context/ManShieldContext";

export function ToastViewport() {
  const { toasts, dismissToast, preferences } = useManShield();
  const systemReduced = useReducedMotion();
  const reduceMotion = systemReduced || preferences.reducedMotion;

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.tone === "success"
              ? CheckCircle2
              : toast.tone === "warning"
                ? AlertTriangle
                : toast.tone === "error"
                  ? XCircle
                  : Info;

          const iconColor =
            toast.tone === "success"
              ? "text-teal-500"
              : toast.tone === "warning"
                ? "text-amber-500"
                : toast.tone === "error"
                  ? "text-red-500"
                  : "text-blue-500";

          return (
            <motion.div
              key={toast.id}
              initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="ms-glass-strong pointer-events-auto rounded-2xl px-4 py-3 flex items-start gap-3"
            >
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#172033] dark:text-slate-100">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#64748B] hover:text-[#172033] dark:hover:text-white p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
