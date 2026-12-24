"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Download,
  FileDown,
  FileText,
  Info,
  Lock,
  Paperclip,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Modal } from "@/components/ui/Modal";
import { VaultGate } from "@/components/journal/VaultGate";
import { useManShield } from "@/context/ManShieldContext";
import {
  INCIDENT_CATEGORIES,
  type EncryptedBackupEnvelope,
  type IncidentAttachment,
  type IncidentCategory,
  type IncidentRecord,
} from "@/types/manshield";
import { sha256Hex } from "@/lib/crypto";
import { createId, formatBytes, formatDateTime } from "@/lib/utils";

function toLocalDatetimeInputValue(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function IncidentJournalPage() {
  const {
    isHydrated,
    isUnlocked,
    incidents,
    createIncident,
    updateIncident,
    deleteIncident,
    lockVault,
    exportJournalPdf,
    exportEncryptedBackup,
    restoreFromBackup,
    pushToast,
  } = useManShield();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    IncidentCategory | "All"
  >("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(() =>
    typeof window !== "undefined" && window.location.search.includes("new=1")
  );
  const [editingId, setEditingId] = useState<string | null>(null);

  // Draft form fields
  const [title, setTitle] = useState("");
  const [occurredAt, setOccurredAt] = useState("");
  const [category, setCategory] = useState<IncidentCategory>("Harassment");
  const [locationOrPlatform, setLocationOrPlatform] = useState("");
  const [peopleInvolved, setPeopleInvolved] = useState("");
  const [description, setDescription] = useState("");
  const [attachments, setAttachments] = useState<IncidentAttachment[]>([]);
  const [saving, setSaving] = useState(false);

  // Modals
  const [deleteTarget, setDeleteTarget] = useState<IncidentRecord | null>(null);
  const [pdfWarningOpen, setPdfWarningOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [backupPassphrase, setBackupPassphrase] = useState("");
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [restorePassphrase, setRestorePassphrase] = useState("");
  const [restoreFileEnvelope, setRestoreFileEnvelope] =
    useState<EncryptedBackupEnvelope | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const startNewEntry = () => {
    setEditingId(null);
    setTitle("");
    setOccurredAt(toLocalDatetimeInputValue());
    setCategory("Harassment");
    setLocationOrPlatform("");
    setPeopleInvolved("");
    setDescription("");
    setAttachments([]);
    setIsEditing(true);
    setSelectedId(null);
  };

  const filteredIncidents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return incidents.filter((item) => {
      const matchesCat =
        categoryFilter === "All" || item.category === categoryFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.locationOrPlatform ?? "").toLowerCase().includes(q) ||
        (item.peopleInvolved ?? "").toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [categoryFilter, incidents, searchQuery]);

  const selectedRecord = useMemo(
    () =>
      filteredIncidents.find((i) => i.id === selectedId) ??
      incidents.find((i) => i.id === selectedId) ??
      filteredIncidents[0] ??
      null,
    [filteredIncidents, incidents, selectedId]
  );

  const startEditRecord = (rec: IncidentRecord) => {
    setEditingId(rec.id);
    setTitle(rec.title);
    setOccurredAt(toLocalDatetimeInputValue(rec.occurredAt));
    setCategory(rec.category);
    setLocationOrPlatform(rec.locationOrPlatform ?? "");
    setPeopleInvolved(rec.peopleInvolved ?? "");
    setDescription(rec.description);
    setAttachments(rec.attachments);
    setIsEditing(true);
  };

  const handleAttachFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const added: IncidentAttachment[] = [];
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        pushToast({
          title: `${file.name} exceeds 5 MB`,
          description: "Keep attachments under 5 MB each for reliable local storage.",
          tone: "warning",
        });
        continue;
      }

      const buffer = await file.arrayBuffer();
      const sha256 = await sha256Hex(new Uint8Array(buffer));
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });

      added.push({
        id: createId(),
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        sha256,
        dataUrl,
      });
    }

    setAttachments((prev) => [...prev, ...added]);
    e.target.value = "";
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      pushToast({
        title: "Title and description required",
        tone: "warning",
      });
      return;
    }

    setSaving(true);
    try {
      const isoOccurred = occurredAt
        ? new Date(occurredAt).toISOString()
        : new Date().toISOString();

      if (editingId) {
        const existing = incidents.find((i) => i.id === editingId);
        if (existing) {
          await updateIncident({
            ...existing,
            title: title.trim(),
            occurredAt: isoOccurred,
            category,
            locationOrPlatform: locationOrPlatform.trim() || undefined,
            peopleInvolved: peopleInvolved.trim() || undefined,
            description: description.trim(),
            attachments,
          });
          setSelectedId(existing.id);
        }
      } else {
        const created = await createIncident({
          title: title.trim(),
          occurredAt: isoOccurred,
          category,
          locationOrPlatform: locationOrPlatform.trim() || undefined,
          peopleInvolved: peopleInvolved.trim() || undefined,
          description: description.trim(),
          attachments,
        });
        setSelectedId(created.id);
      }

      setIsEditing(false);
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    await deleteIncident(id);
    setDeleteTarget(null);
    if (selectedId === id) {
      setSelectedId(null);
    }
    if (editingId === id) {
      setIsEditing(false);
      setEditingId(null);
    }
  };

  const handleBackupExport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (backupPassphrase.length < 8) {
      pushToast({
        title: "Use at least 8 characters for backup passphrase",
        tone: "warning",
      });
      return;
    }
    await exportEncryptedBackup(backupPassphrase);
    setBackupPassphrase("");
    setBackupModalOpen(false);
  };

  const handleRestoreFilePick = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRestoreError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as EncryptedBackupEnvelope;
      if (parsed.format !== "manshield-encrypted-backup") {
        setRestoreError("This file is not a valid ManShield encrypted backup.");
        return;
      }
      setRestoreFileEnvelope(parsed);
    } catch {
      setRestoreError("Unable to read JSON backup file.");
    }
  };

  const handleRestoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRestoreError(null);
    if (!restoreFileEnvelope) {
      setRestoreError("Select a backup file first.");
      return;
    }
    try {
      await restoreFromBackup(restoreFileEnvelope, restorePassphrase);
      setRestoreModalOpen(false);
      setRestorePassphrase("");
      setRestoreFileEnvelope(null);
    } catch (err) {
      setRestoreError(
        err instanceof Error
          ? err.message
          : "Incorrect backup passphrase or corrupted backup."
      );
    }
  };

  if (!isHydrated) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-slate-200/70 dark:bg-slate-700/50" />
        <div className="h-72 rounded-3xl bg-slate-200/60 dark:bg-slate-800/50" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header + Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-white">
            Incident Journal
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
            Private, on-device chronological documentation encrypted with Web Crypto AES-256-GCM.
          </p>
        </div>

        {isUnlocked && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={startNewEntry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Incident</span>
            </button>

            <button
              type="button"
              onClick={() => setPdfWarningOpen(true)}
              disabled={incidents.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-semibold text-[#172033] dark:text-slate-200 hover:bg-slate-200/40 dark:hover:bg-slate-700/40 disabled:opacity-45"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setBackupModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-semibold text-[#172033] dark:text-slate-200 hover:bg-slate-200/40 dark:hover:bg-slate-700/40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Encrypted Backup</span>
            </button>

            <button
              type="button"
              onClick={() => setRestoreModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-semibold text-[#172033] dark:text-slate-200 hover:bg-slate-200/40 dark:hover:bg-slate-700/40"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Restore</span>
            </button>

            <button
              type="button"
              onClick={() => lockVault("Incident Journal locked.")}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/5 dark:bg-white/10 hover:bg-slate-900/10 text-xs font-semibold text-[#172033] dark:text-slate-200"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>
          </div>
        )}
      </div>

      {/* Evidentiary clarity notice */}
      <div className="rounded-2xl bg-blue-500/[0.06] border border-blue-500/20 px-4 py-3 flex items-start gap-2.5 text-xs text-[#172033] dark:text-slate-200">
        <Info className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Documentation Notice:</strong> Keeping an accurate personal log helps you recall events when speaking with a lawyer, counsellor, or police. Personal entries stored here do not automatically constitute authenticated legal evidence or a certified BSA Section 63 record.
        </p>
      </div>

      {!isUnlocked ? (
        <VaultGate
          title="Incident Journal Vault"
          description="Set up or enter your local passphrase to decrypt your incident timeline. Nothing leaves this device."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[520px]">
          {/* Left Pane: Apple Notes-inspired Timeline List */}
          <GlassCard className="lg:col-span-5 xl:col-span-4 p-3.5 flex flex-col gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search timeline..."
                aria-label="Search incident entries"
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 text-xs text-[#172033] dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["All", ...INCIDENT_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                    categoryFilter === cat
                      ? "bg-[#2563EB] text-white"
                      : "bg-slate-900/5 dark:bg-white/5 text-[#64748B] dark:text-slate-300 hover:bg-slate-900/10"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 max-h-[520px] pr-0.5">
              {filteredIncidents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300/80 dark:border-slate-700 p-6 text-center">
                  <p className="text-xs font-semibold text-[#172033] dark:text-slate-200">
                    {incidents.length === 0
                      ? "Your encrypted journal is empty"
                      : "No matching entries"}
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-1">
                    {incidents.length === 0
                      ? "Click 'New Incident' to record your first entry privately on this device."
                      : "Try clearing your search or category filter."}
                  </p>
                </div>
              ) : (
                filteredIncidents.map((rec) => {
                  const active = !isEditing && selectedRecord?.id === rec.id;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setSelectedId(rec.id);
                      }}
                      className={`w-full text-left rounded-2xl p-3.5 transition-colors border ${
                        active
                          ? "bg-blue-600/12 border-blue-500/35"
                          : "bg-white/55 dark:bg-slate-800/45 border-slate-200/70 dark:border-slate-700/60 hover:border-blue-500/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-blue-600/10 text-[#2563EB] dark:text-blue-300">
                          {rec.category}
                        </span>
                        <span className="text-[11px] tabular-nums text-[#64748B] dark:text-slate-400">
                          {formatDateTime(rec.occurredAt)}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-semibold text-[#172033] dark:text-slate-100 truncate">
                        {rec.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400 line-clamp-2">
                        {rec.description}
                      </p>
                      {rec.attachments.length > 0 && (
                        <div className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#64748B] dark:text-slate-400">
                          <Paperclip className="w-3 h-3" />
                          <span>{rec.attachments.length} attachment(s)</span>
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </GlassCard>

          {/* Right Pane: Editor or Note Detail View */}
          <GlassCard strong className="lg:col-span-7 xl:col-span-8 p-5 sm:p-6">
            {isEditing ? (
              <form onSubmit={handleSaveEntry} className="space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-700/60">
                  <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                    {editingId ? "Edit Encrypted Entry" : "New Incident Entry"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="text-xs font-medium text-[#64748B] hover:text-[#172033] dark:hover:text-white"
                  >
                    Cancel
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="inc-title"
                    className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1"
                  >
                    Incident Title *
                  </label>
                  <input
                    id="inc-title"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Brief descriptive summary (e.g., Threatening call from unknown number)"
                    className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="inc-date"
                      className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1"
                    >
                      Date & Time *
                    </label>
                    <input
                      id="inc-date"
                      type="datetime-local"
                      required
                      value={occurredAt}
                      onChange={(e) => setOccurredAt(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inc-cat"
                      className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1"
                    >
                      Category *
                    </label>
                    <select
                      id="inc-cat"
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as IncidentCategory)
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm"
                    >
                      {INCIDENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="inc-loc"
                      className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1"
                    >
                      Platform or Location (Optional)
                    </label>
                    <input
                      id="inc-loc"
                      value={locationOrPlatform}
                      onChange={(e) => setLocationOrPlatform(e.target.value)}
                      placeholder="e.g., WhatsApp, Instagram, Shivajinagar Pune"
                      className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inc-people"
                      className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1"
                    >
                      Handles / Phone Numbers / Witnesses (Optional)
                    </label>
                    <input
                      id="inc-people"
                      value={peopleInvolved}
                      onChange={(e) => setPeopleInvolved(e.target.value)}
                      placeholder="e.g., @handle, +91..., witness name"
                      className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inc-desc"
                    className="block text-xs font-semibold text-[#172033] dark:text-slate-200 mb-1"
                  >
                    Factual Description *
                  </label>
                  <textarea
                    id="inc-desc"
                    required
                    rows={6}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Write clearly what happened, exact words or demands made, and any actions you took."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm leading-relaxed"
                  />
                </div>

                {/* Attachments */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-[#172033] dark:text-slate-200">
                      Attachments (Encrypted locally, SHA-256 checksummed)
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*,.pdf,.txt,.csv,.eml"
                      onChange={handleAttachFiles}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-semibold hover:bg-slate-200/40 dark:hover:bg-slate-700/40"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>Attach File</span>
                    </button>
                  </div>

                  {attachments.length > 0 && (
                    <ul className="space-y-2">
                      {attachments.map((att) => (
                        <li
                          key={att.id}
                          className="flex items-center justify-between gap-3 rounded-xl bg-white/65 dark:bg-slate-800/65 border border-slate-200/70 dark:border-slate-700 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-[#172033] dark:text-slate-100 truncate">
                              {att.name} ({formatBytes(att.size)})
                            </p>
                            <p className="font-mono text-[10px] text-[#64748B] dark:text-slate-400 truncate">
                              SHA-256: {att.sha256}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setAttachments((prev) =>
                                prev.filter((a) => a.id !== att.id)
                              )
                            }
                            aria-label={`Remove attachment ${att.name}`}
                            className="p-1 text-[#64748B] hover:text-[#DC2626]"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{saving ? "Encrypting..." : "Encrypt & Save Entry"}</span>
                  </button>
                </div>
              </form>
            ) : selectedRecord ? (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-slate-700/60">
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-600/12 text-[#2563EB] dark:text-blue-300">
                      {selectedRecord.category}
                    </span>
                    <h2 className="mt-2 text-xl font-bold text-[#172033] dark:text-white">
                      {selectedRecord.title}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#64748B] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateTime(selectedRecord.occurredAt)}
                      </span>
                      {selectedRecord.locationOrPlatform && (
                        <span>• {selectedRecord.locationOrPlatform}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditRecord(selectedRecord)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300/80 dark:border-slate-600 text-xs font-semibold hover:bg-slate-200/40 dark:hover:bg-slate-700/40"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(selectedRecord)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-500/30 text-[#DC2626] dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {selectedRecord.peopleInvolved && (
                  <div className="rounded-xl bg-white/60 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-[#172033] dark:text-slate-200">
                      Accounts / Parties Noted:{" "}
                    </span>
                    <span className="text-[#64748B] dark:text-slate-300">
                      {selectedRecord.peopleInvolved}
                    </span>
                  </div>
                )}

                <div className="whitespace-pre-wrap text-sm leading-relaxed text-[#172033] dark:text-slate-200">
                  {selectedRecord.description}
                </div>

                {selectedRecord.attachments.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Encrypted Attachments ({selectedRecord.attachments.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedRecord.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="rounded-2xl bg-white/65 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 p-3 space-y-2"
                        >
                          {att.mimeType.startsWith("image/") && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={att.dataUrl}
                              alt={att.name}
                              className="w-full h-36 object-cover rounded-xl border border-slate-200/60 dark:border-slate-700"
                            />
                          )}
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#172033] dark:text-slate-100 truncate">
                                {att.name}
                              </p>
                              <p className="text-[10px] font-mono text-[#64748B] dark:text-slate-400 truncate">
                                {formatBytes(att.size)} • SHA-256: {att.sha256.slice(0, 14)}...
                              </p>
                            </div>
                            <a
                              href={att.dataUrl}
                              download={att.name}
                              className="p-1.5 rounded-lg bg-blue-600/10 text-[#2563EB] dark:text-blue-300 hover:bg-blue-600/20"
                              title="Download local attachment"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-[#2563EB] dark:text-blue-300 flex items-center justify-center mb-3">
                  <FileText className="w-6 h-6" />
                </div>
                <h2 className="text-base font-semibold text-[#172033] dark:text-slate-100">
                  Select or Create an Incident Record
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 max-w-sm">
                  Your entries are encrypted before hitting IndexedDB and can be exported as a PDF or encrypted backup whenever you choose.
                </p>
                <button
                  type="button"
                  onClick={startNewEntry}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Document an Incident</span>
                </button>
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Incident Record?"
        subtitle="This permanently removes the encrypted record from IndexedDB on this device."
      >
        <p className="text-xs text-[#172033] dark:text-slate-200 mb-4">
          Record: <strong>{deleteTarget?.title}</strong>
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold"
          >
            Delete Permanently
          </button>
        </div>
      </Modal>

      {/* Pre-Export PDF Sensitivity Warning Modal */}
      <Modal
        open={pdfWarningOpen}
        onClose={() => setPdfWarningOpen(false)}
        title="Privacy Warning Before PDF Export"
        subtitle="Please read before downloading a PDF copy of your Incident Journal."
      >
        <div className="space-y-4 text-xs text-[#172033] dark:text-slate-200">
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5 leading-relaxed">
              <p>
                <strong>Unencrypted File:</strong> Unlike your IndexedDB vault or Encrypted Backup, a PDF file is readable by anyone who has access to your Downloads folder or shared device.
              </p>
              <p>
                <strong>Not Automatic Court Evidence:</strong> This PDF is a personal chronological log for your own reference or discussion with a qualified lawyer.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPdfWarningOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                setPdfWarningOpen(false);
                await exportJournalPdf();
              }}
              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold"
            >
              I Understand — Export PDF
            </button>
          </div>
        </div>
      </Modal>

      {/* Encrypted Backup Modal */}
      <Modal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        title="Export Encrypted Backup"
        subtitle="Exports your Incident Journal and Safety Plan into a portable AES-256-GCM encrypted JSON file."
      >
        <form onSubmit={handleBackupExport} className="space-y-4 text-xs">
          <div className="rounded-xl bg-blue-500/10 border border-blue-500/25 p-3 text-[#172033] dark:text-slate-200 leading-relaxed">
            Choose a strong passphrase for this backup file (you can use your vault passphrase or a separate backup passphrase). You will need this exact passphrase to restore it later.
          </div>
          <div>
            <label
              htmlFor="backup-pass"
              className="block font-semibold mb-1.5 text-[#172033] dark:text-slate-200"
            >
              Backup Encryption Passphrase
            </label>
            <input
              id="backup-pass"
              type="password"
              required
              value={backupPassphrase}
              onChange={(e) => setBackupPassphrase(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBackupModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold"
            >
              Download Encrypted Backup
            </button>
          </div>
        </form>
      </Modal>

      {/* Restore Backup Modal */}
      <Modal
        open={restoreModalOpen}
        onClose={() => setRestoreModalOpen(false)}
        title="Restore Encrypted Backup"
        subtitle="Verify SHA-256 integrity and decrypt a ManShield backup file into your local vault."
      >
        <form onSubmit={handleRestoreSubmit} className="space-y-4 text-xs">
          <div>
            <input
              ref={restoreInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleRestoreFilePick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => restoreInputRef.current?.click()}
              className="w-full py-3 px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 hover:border-blue-500 text-center font-semibold text-[#172033] dark:text-slate-200"
            >
              {restoreFileEnvelope
                ? `Selected backup exported ${formatDateTime(restoreFileEnvelope.exportedAt)}`
                : "Choose ManShield Encrypted Backup (.json)"}
            </button>
          </div>

          <div>
            <label
              htmlFor="restore-pass"
              className="block font-semibold mb-1.5 text-[#172033] dark:text-slate-200"
            >
              Backup Passphrase
            </label>
            <input
              id="restore-pass"
              type="password"
              required
              value={restorePassphrase}
              onChange={(e) => setRestorePassphrase(e.target.value)}
              placeholder="Enter the passphrase used when creating this backup"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-700 text-sm"
            />
          </div>

          {restoreError && (
            <p className="font-medium text-[#DC2626] dark:text-red-400">
              {restoreError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRestoreModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold"
            >
              Verify & Restore
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
