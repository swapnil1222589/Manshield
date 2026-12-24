export type LegalCategory =
  | "Understanding your rights"
  | "Criminal intimidation"
  | "Extortion"
  | "Cybercrime reporting"
  | "Online blackmail"
  | "Evidence preservation"
  | "Accessing legal assistance";

export const LEGAL_CATEGORIES: LegalCategory[] = [
  "Understanding your rights",
  "Criminal intimidation",
  "Extortion",
  "Cybercrime reporting",
  "Online blackmail",
  "Evidence preservation",
  "Accessing legal assistance",
];

export interface LegalGuideArticle {
  id: string;
  category: LegalCategory;
  title: string;
  shortExplanation: string;
  genderApplicabilityNote: string;
  practicalSteps: string[];
  officialReferences: Array<{
    citation: string;
    description: string;
    url?: string;
  }>;
  lastReviewed: string;
  disclaimer: string;
}

export const GLOBAL_LEGAL_DISCLAIMER =
  "Legal Information Notice: Content in ManShield is provided for general legal awareness in India and does not constitute individual legal advice. India-specific legal articles must be reviewed by a qualified advocate before relying on them in formal proceedings. Laws also change over time, and eligibility under certain statutes varies by gender, relationship, and facts.";

export const LEGAL_GUIDE_ARTICLES: LegalGuideArticle[] = [
  {
    id: "legal-understanding-rights",
    category: "Understanding your rights",
    title: "Your basic rights when reporting harassment, threats, or abuse",
    shortExplanation:
      "Every person in India has the right to approach a police station, seek medical help, report cybercrime, and receive equal protection under gender-neutral criminal provisions — while understanding where certain statutory protections differ.",
    genderApplicabilityNote:
      "Important clarity: Certain Indian statutes — such as Section 78 of the Bharatiya Nyaya Sanhita, 2023 (stalking) and the Protection of Women from Domestic Violence Act, 2005 (PWDVA) — are framed specifically to protect women and do NOT automatically apply to men. Men facing stalking, domestic violence, or harassment rely on gender-neutral provisions (such as criminal intimidation under BNS Section 351, extortion under BNS Section 308, hurt/assault provisions, IT Act privacy/obscenity clauses, or civil injunctions).",
    practicalSteps: [
      "You can submit a written complaint at the nearest police station or via the National Cyber Crime Reporting Portal (cybercrime.gov.in) for online offences.",
      "For cognizable offences, police are expected to register an FIR; for non-cognizable offences, a Non-Cognizable Report (NCR) is recorded and you may seek Magistrate permission or legal advice.",
      "Always request a dated acknowledgement receipt, NCR copy, or cybercrime acknowledgement number.",
      "If a complaint is refused or you are unsure which statute applies to your facts, consult a qualified advocate or your District Legal Services Authority (DLSA).",
    ],
    officialReferences: [
      {
        citation: "Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS) — FIR / Zero FIR",
        description:
          "Framework governing police complaint registration, including Zero FIR across jurisdictions.",
        url: "https://www.indiacode.nic.in",
      },
      {
        citation: "National Legal Services Authority (NALSA)",
        description: "Free legal aid framework under the Legal Services Authorities Act, 1987.",
        url: "https://nalsa.gov.in",
      },
    ],
    lastReviewed: "2026-12-15 (Pending advocate review)",
    disclaimer: GLOBAL_LEGAL_DISCLAIMER,
  },
  {
    id: "legal-criminal-intimidation",
    category: "Criminal intimidation",
    title: "Criminal intimidation (BNS Section 351)",
    shortExplanation:
      "Section 351 of the Bharatiya Nyaya Sanhita, 2023 (which replaced IPC Sections 503 and 506) penalises threatening another person with injury to their person, reputation, or property to cause alarm or compel an action.",
    genderApplicabilityNote:
      "Gender-neutral provision: BNS Section 351 applies regardless of the gender of the complainant or the accused.",
    practicalSteps: [
      "Record exact dates, times, phone numbers, and exact words used in threatening calls, messages, or in-person encounters.",
      "Do not edit or alter screenshots or voice recordings; preserve the original files on your device.",
      "Note whether threats involve death, grievous hurt, destruction of property, or false criminal accusations, as enhanced sub-sections may apply.",
      "Submit a concise chronological written complaint to the local police station or cyber cell with copies of preserved evidence.",
    ],
    officialReferences: [
      {
        citation: "Bharatiya Nyaya Sanhita, 2023 — Section 351",
        description:
          "Defines criminal intimidation and prescribes graded punishments including threats of death or grievous hurt.",
        url: "https://www.indiacode.nic.in",
      },
      {
        citation: "National Cyber Crime Reporting Portal",
        description: "For digital threats sent over email, messaging apps, or social media.",
        url: "https://cybercrime.gov.in",
      },
    ],
    lastReviewed: "2026-12-15 (Pending advocate review)",
    disclaimer: GLOBAL_LEGAL_DISCLAIMER,
  },
  {
    id: "legal-extortion",
    category: "Extortion",
    title: "Extortion and coercive financial demands (BNS Section 308)",
    shortExplanation:
      "Section 308 of the Bharatiya Nyaya Sanhita, 2023 (consolidating former IPC Sections 383–389) addresses intentionally putting someone in fear of injury to dishonestly induce them to deliver money, property, or digital/valuable records.",
    genderApplicabilityNote:
      "Gender-neutral provision: BNS Section 308 protects any person subjected to extortion, including online sextortion, loan-app coercion, or reputation-based blackmail.",
    practicalSteps: [
      "Cease payments immediately; document any demands, UPI IDs, QR codes, bank accounts, or wallet addresses shared by the extortionist.",
      "If money was already transferred digitally, call 1930 immediately to initiate transaction-freeze steps.",
      "File a complaint on cybercrime.gov.in and follow up with your local cyber police station (in Pune: Cyber Police Station, Shivajinagar).",
      "Keep all payment receipts, UTR numbers, and threat transcripts intact for police verification.",
    ],
    officialReferences: [
      {
        citation: "Bharatiya Nyaya Sanhita, 2023 — Section 308",
        description: "Offence of extortion and aggravated extortion involving fear of injury or accusation.",
        url: "https://www.indiacode.nic.in",
      },
      {
        citation: "MHA Cyber Crime Helpline — 1930",
        description: "Rapid financial cyber-fraud reporting desk.",
        url: "https://cybercrime.gov.in",
      },
    ],
    lastReviewed: "2026-12-15 (Pending advocate review)",
    disclaimer: GLOBAL_LEGAL_DISCLAIMER,
  },
  {
    id: "legal-cybercrime-reporting",
    category: "Cybercrime reporting",
    title: "How to file a cybercrime complaint in India & Pune",
    shortExplanation:
      "Online harassment, impersonation, hacking, financial fraud, and digital extortion can be reported through the Ministry of Home Affairs portal (cybercrime.gov.in) or directly at your city's Cyber Police Station.",
    genderApplicabilityNote:
      "Note on portal categories: cybercrime.gov.in has a 'Report Women/Child Related Crime' section (with anonymous option) and a 'Report Other Cyber Crime' section available to every citizen regardless of gender.",
    practicalSteps: [
      "Gather key details before starting: exact URLs/profile links, platform names, transaction UTR IDs (if financial), dates/times, and uncropped screenshots.",
      "Visit cybercrime.gov.in, choose the appropriate category, verify via OTP, and submit your factual timeline.",
      "Save the generated Complaint Acknowledgement Number safely inside your Incident Journal.",
      "In Pune, you may also contact Pune City Cyber Police Station (Shivajinagar) at 020-29710097 or crimecyber.pune@nic.in for follow-up.",
    ],
    officialReferences: [
      {
        citation: "National Cyber Crime Reporting Portal (I4C / MHA)",
        description: "Central Government online cybercrime intake portal.",
        url: "https://cybercrime.gov.in",
      },
      {
        citation: "Pune City Police Official Portal",
        description: "Pune City Police & Cyber Police Station information.",
        url: "https://www.punepolice.gov.in",
      },
    ],
    lastReviewed: "2026-12-15 (Pending advocate review)",
    disclaimer: GLOBAL_LEGAL_DISCLAIMER,
  },
  {
    id: "legal-online-blackmail",
    category: "Online blackmail",
    title: "Online blackmail, privacy violations & non-consensual imagery (IT Act)",
    shortExplanation:
      "Sections 66E, 67, and 67A of the Information Technology Act, 2000 penalise capturing or publishing private area images without consent and transmitting obscene or sexually explicit electronic material, often invoked alongside BNS Section 308 (extortion) and Section 351 (intimidation).",
    genderApplicabilityNote:
      "Gender-neutral IT Act provisions: Sections 66E, 67, and 67A of the Information Technology Act, 2000 apply without gender restriction. By contrast, BNS Section 78 (stalking) is strictly limited by statute to a man stalking a woman.",
    practicalSteps: [
      "Do not delete the threatening chat or profile; record full URLs (e.g., instagram.com/username, Telegram IDs, phone numbers).",
      "Use StopNCII.org to create an on-device hash of private images so participating platforms can block uploads automatically.",
      "Report the account inside the social platform for non-consensual intimate imagery or sextortion.",
      "File a formal report on cybercrime.gov.in citing the threats, demands, and privacy violation.",
    ],
    officialReferences: [
      {
        citation: "Information Technology Act, 2000 — Sections 66E, 67, 67A",
        description:
          "Penalises violation of bodily privacy and electronic publication/transmission of obscene or sexually explicit material.",
        url: "https://www.indiacode.nic.in",
      },
      {
        citation: "Bharatiya Nyaya Sanhita, 2023 — Sections 308 & 351",
        description: "Often combined with IT Act sections in cyber-blackmail investigations.",
      },
    ],
    lastReviewed: "2026-12-15 (Pending advocate review)",
    disclaimer: GLOBAL_LEGAL_DISCLAIMER,
  },
  {
    id: "legal-evidence-preservation",
    category: "Evidence preservation",
    title: "Preserving digital records & BSA Section 63 awareness",
    shortExplanation:
      "Keeping an accurate personal timeline helps you and your lawyer understand what happened, while formal court admissibility of electronic records in India is governed by Section 63 of the Bharatiya Sakshya Adhiniyam, 2023 (BSA).",
    genderApplicabilityNote:
      "Applies equally to all parties in civil and criminal proceedings in India.",
    practicalSteps: [
      "Keep the original device and original files intact whenever possible — avoid deleting chats or resetting devices until advised by your lawyer or police.",
      "Export full platform chat histories and save email headers (.eml / 'Show Original') rather than relying solely on cropped screenshots.",
      "Note SHA-256 hashes of important files (ManShield computes SHA-256 digests automatically when you attach files locally) to help demonstrate a file has not changed since collection.",
      "Remember: a personal journal or PDF export from ManShield is private documentation for reference — it is NOT automatically a certified BSA Section 63 electronic evidence certificate.",
    ],
    officialReferences: [
      {
        citation: "Bharatiya Sakshya Adhiniyam, 2023 (BSA) — Section 63",
        description:
          "Governs admissibility of electronic records and mandatory certification requirements (replacing Section 65B of the Indian Evidence Act).",
        url: "https://www.indiacode.nic.in",
      },
    ],
    lastReviewed: "2026-12-15 (Pending advocate review)",
    disclaimer: GLOBAL_LEGAL_DISCLAIMER,
  },
  {
    id: "legal-accessing-assistance",
    category: "Accessing legal assistance",
    title: "Accessing free or affordable legal aid in Pune and across India",
    shortExplanation:
      "Under the Legal Services Authorities Act, 1987, eligible citizens can access free legal representation and guidance through NALSA and local District Legal Services Authorities (DLSA), including DLSA Pune.",
    genderApplicabilityNote:
      "Important eligibility check: Under Section 12 of the Legal Services Authorities Act, 1987, free legal aid eligibility depends on statutory criteria (such as income thresholds in Maharashtra, Scheduled Caste/Tribe status, disability, custody, industrial workmen, victims of trafficking/disaster, or women/children). Men who do not fall under a categorical criterion may still qualify under the state's income ceiling — verify directly with DLSA Pune or NALSA 15100.",
    practicalSteps: [
      "Call the toll-free NALSA Legal Aid Helpline at 15100 to ask about eligibility and the nearest Legal Services Clinic.",
      "In Pune, contact District Legal Services Authority (DLSA), Pune at District & Sessions Court Premises, Shivajinagar (020-25534881).",
      "Prepare a concise summary of dates and facts (you can export your ManShield timeline for private review with your lawyer).",
      "If seeking private counsel, ask upfront about consultation fees, expected court steps, and written fee terms.",
    ],
    officialReferences: [
      {
        citation: "National Legal Services Authority (NALSA) — Helpline 15100",
        description: "Official free legal services portal and toll-free helpline.",
        url: "https://nalsa.gov.in",
      },
      {
        citation: "Legal Services Authorities Act, 1987 — Section 12",
        description: "Statutory criteria governing free legal aid eligibility across India.",
        url: "https://www.indiacode.nic.in",
      },
    ],
    lastReviewed: "2026-12-15 (Pending advocate review)",
    disclaimer: GLOBAL_LEGAL_DISCLAIMER,
  },
];
