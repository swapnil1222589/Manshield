"use client";

import React from "react";
import {
  ExternalLink,
  HeartHandshake,
  Info,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";

interface EmergencyCardProps {
  compact?: boolean;
}

/**
 * Calm, high-clarity emergency assistance card.
 * Intentionally avoids distracting animations per ManShield safety guidelines
 * and never auto-initiates calls.
 */
export function EmergencyCard({ compact = false }: EmergencyCardProps) {
  if (compact) {
    return (
      <section
        aria-label="Persistent emergency assistance shortcut"
        className="rounded-2xl border border-red-500/25 bg-red-500/[0.05] dark:bg-red-950/25 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-start sm:items-center gap-2.5">
          <ShieldAlert className="w-4 h-4 text-[#DC2626] dark:text-red-400 shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs text-[#172033] dark:text-slate-200">
            <span className="font-semibold text-[#DC2626] dark:text-red-400">
              Immediate support:
            </span>{" "}
            Call links only open your dialer when you tap them.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>112 Emergency</span>
          </a>
          <a
            href="tel:14416"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Tele-MANAS 14416</span>
          </a>
          <a
            href="tel:1930"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Cyber 1930</span>
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Emergency assistance"
      className="ms-glass-strong rounded-3xl p-5 sm:p-6 border border-red-500/20"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/70 dark:border-slate-700/60">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-red-600/12 text-[#DC2626] dark:text-red-400 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-[#172033] dark:text-slate-100">
              Emergency Assistance
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              Verified 24/7 Indian emergency & mental health helplines. Tapping a call button never auto-dials without your device confirmation.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 mt-4">
        {/* 112 */}
        <div className="rounded-2xl border border-red-500/25 bg-red-500/[0.05] dark:bg-red-950/20 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#DC2626] dark:text-red-400">
                112 Emergency Services
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-red-500/12 text-[#DC2626] dark:text-red-300">
                24/7
              </span>
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-300 mt-2 leading-relaxed">
              National Emergency Response Support System (ERSS) for immediate physical danger, police assistance, medical emergency, or fire across India.
            </p>
          </div>
          <a
            href="tel:112"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold transition-colors min-h-[40px]"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call 112</span>
          </a>
        </div>

        {/* Tele-MANAS */}
        <div className="rounded-2xl border border-teal-500/25 bg-teal-500/[0.05] dark:bg-teal-950/20 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                Tele-MANAS 14416
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-teal-500/12 text-teal-700 dark:text-teal-300">
                Toll-Free
              </span>
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-300 mt-2 leading-relaxed">
              Ministry of Health & Family Welfare 24/7 confidential mental health & distress support (alternate: 1-800-891-4416).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="tel:14416"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors min-h-[40px]"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Call 14416</span>
            </a>
            <a
              href="https://telemanas.mohfw.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Tele-MANAS website"
              className="inline-flex items-center justify-center px-3 py-2.5 rounded-xl border border-teal-500/30 text-teal-700 dark:text-teal-300 hover:bg-teal-500/10 text-xs font-semibold min-h-[40px]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Emergency Information & Cyber 1930 */}
        <div className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.04] dark:bg-blue-950/20 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#2563EB] dark:text-blue-300">
                Emergency Information
              </span>
              <Info className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-300 mt-2 leading-relaxed">
              For cyber blackmail, extortion, or online financial fraud, contact National Cyber Helpline{" "}
              <strong className="text-[#172033] dark:text-white tabular-nums">1930</strong>{" "}
              or file at cybercrime.gov.in. If unable to speak safely, move to a public place first.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="tel:1930"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors min-h-[40px]"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Call 1930</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-blue-500/30 text-[#2563EB] dark:text-blue-300 hover:bg-blue-500/10 text-xs font-semibold min-h-[40px]"
            >
              <span>Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
