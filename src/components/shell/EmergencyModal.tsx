"use client";

import React from "react";
import { ExternalLink, HeartHandshake, PhoneCall, ShieldAlert } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useManShield } from "@/context/ManShieldContext";

export function EmergencyModal() {
  const { emergencyModalOpen, setEmergencyModalOpen } = useManShield();

  return (
    <Modal
      open={emergencyModalOpen}
      onClose={() => setEmergencyModalOpen(false)}
      title="Emergency & Crisis Support (India)"
      subtitle="ManShield never initiates calls automatically. Tap any button below only if you choose to call or open an official portal."
      maxWidthClass="max-w-2xl"
      disableAnimation
    >
      <div className="space-y-3">
        <div className="rounded-2xl border border-red-500/25 bg-red-500/[0.06] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#DC2626] dark:text-red-400 font-semibold text-sm">
              <ShieldAlert className="w-4 h-4" />
              <span>112 — Emergency Services (ERSS)</span>
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-300 mt-1">
              24/7 unified Police, Ambulance, and Fire response across India, including Pune.
            </p>
          </div>
          <a
            href="tel:112"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold shrink-0 transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call 112</span>
          </a>
        </div>

        <div className="rounded-2xl border border-teal-500/25 bg-teal-500/[0.06] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300 font-semibold text-sm">
              <HeartHandshake className="w-4 h-4" />
              <span>14416 — Tele-MANAS Mental Health Helpline</span>
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-300 mt-1">
              24/7 free, confidential Ministry of Health & Family Welfare tele-counselling (also 1-800-891-4416).
            </p>
          </div>
          <a
            href="tel:14416"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shrink-0 transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call 14416</span>
          </a>
        </div>

        <div className="rounded-2xl border border-blue-500/25 bg-blue-500/[0.06] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#2563EB] dark:text-blue-300">
              1930 — National Cyber Crime Helpline & Portal
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-300 mt-1">
              Report online financial fraud, cyber blackmail, or extortion immediately on 1930 or cybercrime.gov.in.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>1930</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-blue-500/30 text-[#2563EB] dark:text-blue-300 hover:bg-blue-500/10 text-xs font-semibold transition-colors"
            >
              <span>Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </Modal>
  );
}
