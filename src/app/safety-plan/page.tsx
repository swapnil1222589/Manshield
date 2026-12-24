"use client";

import React, { useState } from "react";
import {
  CheckSquare,
  MapPin,
  Plus,
  ShieldCheck,
  Square,
  Trash2,
  UserCheck,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { VaultGate } from "@/components/journal/VaultGate";
import { useManShield } from "@/context/ManShieldContext";
import type { SafetyPlanData } from "@/types/manshield";
import { createId, formatDateTime } from "@/lib/utils";

export default function SafetyPlanPage() {
  const { isHydrated, isUnlocked, safetyPlan, saveSafetyPlan } = useManShield();

  const [notesDraft, setNotesDraft] = useState<string | null>(null);
  const [contactName, setContactName] = useState("");
  const [contactRel, setContactRel] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [placeInput, setPlaceInput] = useState("");
  const [saving, setSaving] = useState(false);

  if (!isHydrated) {
    return <div className="h-64 rounded-3xl bg-slate-200/50 animate-pulse" />;
  }

  const currentImmediateSteps = notesDraft ?? safetyPlan.immediateSteps;

  const persist = async (next: SafetyPlanData) => {
    setSaving(true);
    try {
      await saveSafetyPlan(next);
      setNotesDraft(null);
    } finally {
      setSaving(false);
    }
  };

  const addTrustedContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    const next: SafetyPlanData = {
      ...safetyPlan,
      immediateSteps: currentImmediateSteps,
      trustedContacts: [
        ...safetyPlan.trustedContacts,
        {
          id: createId(),
          name: contactName.trim(),
          relationship: contactRel.trim() || "Trusted contact",
          phone: contactPhone.trim(),
        },
      ],
    };
    setContactName("");
    setContactRel("");
    setContactPhone("");
    void persist(next);
  };

  const addSafePlace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeInput.trim()) return;
    const next: SafetyPlanData = {
      ...safetyPlan,
      immediateSteps: currentImmediateSteps,
      safePlaces: [...safetyPlan.safePlaces, placeInput.trim()],
    };
    setPlaceInput("");
    void persist(next);
  };

  const toggleChecklist = (id: string) => {
    const next: SafetyPlanData = {
      ...safetyPlan,
      immediateSteps: currentImmediateSteps,
      checklist: safetyPlan.checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    };
    void persist(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-white">
            My Safety Plan
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-300 max-w-2xl">
            Organise trusted people, safe locations, and digital/personal preparedness steps inside your encrypted local vault.
          </p>
        </div>
        {isUnlocked && (
          <span className="text-xs text-[#64748B] dark:text-slate-400">
            {saving
              ? "Encrypting..."
              : `Updated ${formatDateTime(safetyPlan.updatedAt)}`}
          </span>
        )}
      </div>

      {!isUnlocked ? (
        <VaultGate
          title="My Safety Plan"
          description="Unlock or initialize your local encrypted vault to store trusted contacts, safe places, and notes privately."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Trusted Contacts */}
          <GlassCard className="lg:col-span-6 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                Trusted Contacts
              </h2>
            </div>

            <form onSubmit={addTrustedContact} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Name"
                aria-label="Contact name"
                className="px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-xs"
              />
              <input
                value={contactRel}
                onChange={(e) => setContactRel(e.target.value)}
                placeholder="Relation / Role"
                aria-label="Contact relationship"
                className="px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-xs"
              />
              <div className="flex gap-1.5">
                <input
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Phone"
                  aria-label="Contact phone"
                  className="w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-xs"
                />
                <button
                  type="submit"
                  aria-label="Add trusted contact"
                  className="px-3 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>

            {safetyPlan.trustedContacts.length === 0 ? (
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                No trusted contacts added yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {safetyPlan.trustedContacts.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-xl bg-white/65 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#172033] dark:text-slate-100">
                        {c.name}{" "}
                        <span className="font-normal text-[#64748B] dark:text-slate-400">
                          ({c.relationship})
                        </span>
                      </p>
                      <a
                        href={`tel:${c.phone}`}
                        className="text-[#2563EB] dark:text-blue-400 tabular-nums hover:underline"
                      >
                        {c.phone}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void persist({
                          ...safetyPlan,
                          immediateSteps: currentImmediateSteps,
                          trustedContacts: safetyPlan.trustedContacts.filter(
                            (x) => x.id !== c.id
                          ),
                        })
                      }
                      aria-label={`Remove ${c.name}`}
                      className="p-1 text-[#64748B] hover:text-[#DC2626]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>

          {/* Safe Places */}
          <GlassCard className="lg:col-span-6 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                Safe Locations & Exit Routes
              </h2>
            </div>

            <form onSubmit={addSafePlace} className="flex gap-2">
              <input
                value={placeInput}
                onChange={(e) => setPlaceInput(e.target.value)}
                placeholder="e.g., Friend's apartment in Kothrud, nearest police chowki"
                aria-label="Add safe location"
                className="flex-1 px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>

            {safetyPlan.safePlaces.length === 0 ? (
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Add places you can go quickly if you feel unsafe at home, work, or in transit.
              </p>
            ) : (
              <ul className="space-y-2">
                {safetyPlan.safePlaces.map((place, idx) => (
                  <li
                    key={`${place}-${idx}`}
                    className="rounded-xl bg-white/65 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-[#172033] dark:text-slate-100">
                      {place}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void persist({
                          ...safetyPlan,
                          immediateSteps: currentImmediateSteps,
                          safePlaces: safetyPlan.safePlaces.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      aria-label="Remove location"
                      className="p-1 text-[#64748B] hover:text-[#DC2626]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>

          {/* Preparedness Checklist */}
          <GlassCard className="lg:col-span-6 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                Safety Preparedness Checklist
              </h2>
            </div>

            <ul className="space-y-2">
              {safetyPlan.checklist.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggleChecklist(item.id)}
                    className="w-full text-left rounded-xl bg-white/65 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 px-3.5 py-2.5 flex items-start gap-2.5 text-xs hover:border-blue-500/35 transition-colors"
                  >
                    {item.completed ? (
                      <CheckSquare className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-[#64748B] shrink-0 mt-0.5" />
                    )}
                    <span
                      className={
                        item.completed
                          ? "line-through text-[#64748B]"
                          : "text-[#172033] dark:text-slate-200"
                      }
                    >
                      {item.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </GlassCard>

          {/* Personal Notes */}
          <GlassCard className="lg:col-span-6 p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
              Personal Action Notes
            </h2>
            <textarea
              rows={7}
              value={currentImmediateSteps}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write your check-in code word, reminders for essentials, or personal calm-down steps..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 text-xs leading-relaxed"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  void persist({
                    ...safetyPlan,
                    immediateSteps: currentImmediateSteps,
                  })
                }
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {saving ? "Encrypting..." : "Save Safety Plan"}
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
