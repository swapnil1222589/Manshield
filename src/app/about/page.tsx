"use client";

import React from "react";
import Link from "next/link";
import {
  Code2,
  Globe,
  HeartHandshake, 
  Lock, 
  Scale,
  ShieldCheck,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard"; 
import { BrandLogo } from "@/components/ui/BrandLogo";
 
export default function AboutPage() { 
  return ( 
    <div className="space-y-6">
      <GlassCard strong className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5">
        <BrandLogo size={56} />
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-600/12 text-[#2563EB] dark:text-blue-300 mb-2">
            Open-Source Personal Safety Toolkit
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-white">
            ManShield
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
            Your safety. Your privacy. Your control.
          </p>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard className="p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#2563EB] dark:text-blue-400">
            <HeartHandshake className="w-4 h-4" />
            <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
              Purpose & Focus
            </h2>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed"> 
            ManShield helps individuals experiencing harassment, cyber blackmail, stalking, threats, domestic abuse, or personal safety crises access verified support, plain-language legal awareness, and private on-device documentation.
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed"> 
            Initially designed for Pune, Maharashtra and India-wide helplines, with modular architecture prepared for future regional and global expansion.
          </p>
        </GlassCard>

        <GlassCard className="p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
            <Lock className="w-4 h-4" />
            <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
              Privacy-First Architecture
            </h2>
          </div>
          <ul className="space-y-1.5 text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            <li>• Zero accounts, zero cloud evidence storage, and zero analytics tracking.</li>
            <li>• All Incident Journal & Safety Plan records are encrypted locally using Web Crypto (PBKDF2-SHA256 + AES-256-GCM) before writing to IndexedDB.</li>
            <li>• Works offline as a Progressive Web App once cached on your device.</li>
          </ul>
        </GlassCard>

        <GlassCard className="p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Scale className="w-4 h-4" />
            <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
              Legal & Verification Policy
            </h2>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            Legal guides distinguish general legal awareness from individual legal advice, require qualified Indian advocate review prior to relying on them in proceedings, and never imply that gender-specific laws automatically apply equally to men. Support listings include only verified public contact records with explicit verification dates.
          </p>
        </GlassCard>

        <GlassCard className="p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#2563EB] dark:text-blue-400">
            <ShieldCheck className="w-4 h-4" />
            <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
              Security Policy & Open Source
            </h2>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            Licensed under the open-source MIT License (Version 0.1.0). If you discover a cryptographic, XSS, or privacy vulnerability in ManShield, please report it privately before public disclosure via the project repository&apos;s Security Policy.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="https://github.com/manshield/manshield"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>GitHub Repository</span>
            </a>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Inspect Local Privacy</span>
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
