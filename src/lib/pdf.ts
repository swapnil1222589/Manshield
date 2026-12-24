import { jsPDF } from "jspdf";
import type { IncidentRecord } from "@/types/manshield";
import { formatBytes, formatDateTime } from "./utils";

/** Build a jsPDF document for decrypted user incident records. */
export function buildIncidentJournalPdf(incidents: IncidentRecord[]): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = 18;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - 18) {
      doc.addPage();
      cursorY = 18;
    }
  };

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(37, 99, 235); // #2563EB
  doc.text("ManShield — Personal Incident Documentation", margin, cursorY);
  cursorY += 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Exported locally on ${formatDateTime(new Date().toISOString())} | Records: ${incidents.length}`,
    margin,
    cursorY
  );
  cursorY += 8;

  // Important Legal & Privacy Notice Box
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(margin, cursorY, contentWidth, 24, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(23, 32, 51);
  doc.text("Important Notice — Personal Documentation Only", margin + 4, cursorY + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const disclaimer =
    "This PDF was generated locally on your device from encrypted records. It is a chronological personal log for your reference or legal consultation. It does not automatically constitute authenticated legal evidence or a certified electronic record under Section 63 of the Bharatiya Sakshya Adhiniyam, 2023. Handle this unencrypted file carefully.";
  const disclaimerLines = doc.splitTextToSize(disclaimer, contentWidth - 8);
  doc.text(disclaimerLines, margin + 4, cursorY + 11);
  cursorY += 31;

  const sorted = [...incidents].sort((a, b) =>
    a.occurredAt.localeCompare(b.occurredAt)
  );

  if (sorted.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text("No incident records were included in this export.", margin, cursorY);
    return doc;
  }

  sorted.forEach((incident, index) => {
    ensureSpace(38);

    // Divider
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 6;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(23, 32, 51);
    const titleLines = doc.splitTextToSize(
      `${index + 1}. ${incident.title}`,
      contentWidth
    );
    doc.text(titleLines, margin, cursorY);
    cursorY += titleLines.length * 5.5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const metaParts = [
      `Date/Time: ${formatDateTime(incident.occurredAt)}`,
      `Category: ${incident.category}`,
      incident.locationOrPlatform
        ? `Platform/Location: ${incident.locationOrPlatform}`
        : null,
    ].filter(Boolean);
    doc.text(metaParts.join("  |  "), margin, cursorY);
    cursorY += 5.5;

    if (incident.peopleInvolved) {
      ensureSpace(10);
      const peopleLines = doc.splitTextToSize(
        `Accounts / Parties Noted: ${incident.peopleInvolved}`,
        contentWidth
      );
      doc.text(peopleLines, margin, cursorY);
      cursorY += peopleLines.length * 4.5 + 1.5;
    }

    ensureSpace(14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(23, 32, 51);
    const descLines = doc.splitTextToSize(incident.description, contentWidth);
    for (const line of descLines) {
      ensureSpace(6);
      doc.text(line, margin, cursorY);
      cursorY += 5;
    }

    if (incident.attachments.length > 0) {
      cursorY += 2;
      ensureSpace(10);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(37, 99, 235);
      doc.text(
        `Attachments (${incident.attachments.length}):`,
        margin,
        cursorY
      );
      cursorY += 4.5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      for (const att of incident.attachments) {
        ensureSpace(7);
        doc.text(
          `• ${att.name} (${formatBytes(att.size)}) — SHA-256: ${att.sha256.slice(0, 20)}...`,
          margin + 2,
          cursorY
        );
        cursorY += 4.5;
      }
    }

    cursorY += 5;
  });

  return doc;
}

/** Generate and trigger download of an Incident Journal PDF. */
export function downloadIncidentJournalPdf(
  incidents: IncidentRecord[],
  filename = `manshield-incident-journal-${new Date().toISOString().slice(0, 10)}.pdf`
): void {
  const doc = buildIncidentJournalPdf(incidents);
  doc.save(filename);
}
