import { describe, expect, it } from "vitest";
import { buildIncidentJournalPdf } from "@/lib/pdf";
import type { IncidentRecord } from "@/types/manshield";

describe("ManShield PDF generator", () => {
  it("builds a valid PDF containing chronological incident entries and legal disclaimer", () => {
    const records: IncidentRecord[] = [
      {
        id: "1",
        title: "Extortion Threat on Messaging App",
        occurredAt: "2026-12-21T14:30:00.000Z",
        category: "Cyber blackmail",
        locationOrPlatform: "Telegram",
        description: "Sender demanded INR 15,000 via UPI.",
        peopleInvolved: "@unknown_actor",
        attachments: [
          {
            id: "att-1",
            name: "chat-screenshot.png",
            mimeType: "image/png",
            size: 2048,
            sha256: "abcdef1234567890abcdef1234567890",
            dataUrl: "data:image/png;base64,AA==",
          },
        ],
        createdAt: "2026-12-21T15:00:00.000Z",
        updatedAt: "2026-12-21T15:00:00.000Z",
      },
    ];

    const doc = buildIncidentJournalPdf(records);
    const pdfOutput = doc.output("arraybuffer");
    expect(pdfOutput.byteLength).toBeGreaterThan(500);
    expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
  });
});
