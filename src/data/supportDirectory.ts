export type SupportCategory =
  | "Emergency services"
  | "Mental health services"
  | "Counselling"
  | "Legal assistance"
  | "NGOs";

export const SUPPORT_CATEGORIES: SupportCategory[] = [
  "Emergency services",
  "Mental health services",
  "Counselling",
  "Legal assistance",
  "NGOs",
];

export interface SupportListing {
  id: string;
  name: string;
  category: SupportCategory;
  region: "Pune, Maharashtra" | "Maharashtra & India-wide" | "India-wide";
  location: string;
  description: string;
  phoneNumbers: Array<{ label: string; number: string; telHref: string }>;
  email?: string;
  website: string;
  timings: string;
  eligibility: string;
  lastVerified: string;
  verificationSourceNote: string;
}

export const SUPPORT_DIRECTORY_LISTINGS: SupportListing[] = [
  {
    id: "dir-erss-112",
    name: "Emergency Response Support System (ERSS — 112)",
    category: "Emergency services",
    region: "India-wide",
    location: "Pune & All India (Maharashtra Police / Emergency Control)",
    description:
      "Unified pan-India emergency response number connecting callers directly to Police, Ambulance, and Fire services.",
    phoneNumbers: [
      { label: "Emergency Dial", number: "112", telHref: "tel:112" },
    ],
    website: "https://112.gov.in",
    timings: "24/7 (Every day)",
    eligibility: "Anyone in immediate danger or requiring urgent police/medical help in India.",
    lastVerified: "2026-12-24",
    verificationSourceNote: "Government of India Ministry of Home Affairs ERSS",
  },
  {
    id: "dir-telemanas-14416",
    name: "Tele-MANAS (National Tele-Mental Health Programme)",
    category: "Mental health services",
    region: "India-wide",
    location: "Ministry of Health & Family Welfare — Available across Pune & India",
    description:
      "Free, confidential 24/7 government tele-mental health counselling and distress support connecting callers to trained mental health professionals.",
    phoneNumbers: [
      { label: "Short Code", number: "14416", telHref: "tel:14416" },
      {
        label: "Toll-Free",
        number: "1-800-891-4416",
        telHref: "tel:18008914416",
      },
    ],
    website: "https://telemanas.mohfw.gov.in",
    timings: "24/7 (Every day)",
    eligibility: "Open to all individuals in India seeking confidential mental health support.",
    lastVerified: "2026-12-24",
    verificationSourceNote: "Ministry of Health and Family Welfare, Government of India",
  },
  {
    id: "dir-cybercrime-1930",
    name: "National Cyber Crime Reporting Portal & Helpline (I4C / MHA)",
    category: "Emergency services",
    region: "India-wide",
    location: "Online Portal & 1930 National Helpline",
    description:
      "Official Ministry of Home Affairs portal to report cyber blackmail, extortion, online harassment, impersonation, and financial fraud.",
    phoneNumbers: [
      { label: "Cyber Fraud Helpline", number: "1930", telHref: "tel:1930" },
    ],
    website: "https://cybercrime.gov.in",
    timings: "Portal & 1930 helpline available 24/7",
    eligibility: "Open to all citizens in India reporting cybercrime or online financial fraud.",
    lastVerified: "2026-12-24",
    verificationSourceNote: "Indian Cyber Crime Coordination Centre (I4C), MHA",
  },
  {
    id: "dir-pune-cyber-police",
    name: "Pune City Cyber Police Station",
    category: "Emergency services",
    region: "Pune, Maharashtra",
    location:
      "Near Police Headquarters, Police Ground, Shivajinagar, Pune, Maharashtra – 411005",
    description:
      "Dedicated Pune City Police cybercrime unit handling digital blackmail, online extortion, impersonation, and cyber harassment complaints within Pune City jurisdiction.",
    phoneNumbers: [
      { label: "Landline", number: "020-29710097", telHref: "tel:02029710097" },
      { label: "Helpline 1", number: "7058719371", telHref: "tel:7058719371" },
      { label: "Helpline 2", number: "7058719375", telHref: "tel:7058719375" },
    ],
    email: "crimecyber.pune@nic.in",
    website: "https://www.punepolice.gov.in",
    timings: "Office hours for walk-in complaints; 112 / 1930 operate 24/7",
    eligibility: "Residents and incidents falling under Pune City Police jurisdiction.",
    lastVerified: "2026-12-24",
    verificationSourceNote: "Pune City Police & Maharashtra Cyber official contact records",
  },
  {
    id: "dir-dlsa-pune",
    name: "District Legal Services Authority (DLSA), Pune & NALSA Helpline",
    category: "Legal assistance",
    region: "Pune, Maharashtra",
    location:
      "District & Sessions Court Premises, New Building, First Floor, Shivajinagar, Pune – 411005",
    description:
      "Provides statutory free legal aid, legal literacy guidance, and Lok Adalat / mediation assistance under the Legal Services Authorities Act, 1987.",
    phoneNumbers: [
      { label: "DLSA Pune", number: "020-25534881", telHref: "tel:02025534881" },
      { label: "NALSA Toll-Free", number: "15100", telHref: "tel:15100" },
    ],
    email: "dlsapune2@gmail.com",
    website: "https://nalsa.gov.in",
    timings: "Court working days (typically Monday–Saturday, 10:30 AM – 5:30 PM); 15100 helpline operates broadly",
    eligibility:
      "Subject to Section 12 of the Legal Services Authorities Act, 1987 (including Maharashtra income limits or statutory eligibility criteria). Call 15100 or DLSA Pune to confirm.",
    lastVerified: "2026-12-24",
    verificationSourceNote: "District Court Pune & NALSA official records",
  },
  {
    id: "dir-connecting-ngo-pune",
    name: "Connecting Trust (Connecting NGO), Pune",
    category: "NGOs",
    region: "Pune, Maharashtra",
    location:
      "Atur Chambers, 2nd Floor, Moledina Road, Camp, Pune, Maharashtra – 411001",
    description:
      "Pune-based volunteer-run NGO providing non-judgmental emotional distress and suicide prevention listening support via phone and email.",
    phoneNumbers: [
      {
        label: "Distress Line 1",
        number: "+91 99220 04305",
        telHref: "tel:+919922004305",
      },
      {
        label: "Distress Line 2",
        number: "+91 99220 01122",
        telHref: "tel:+919922001122",
      },
      { label: "Office", number: "020-41200845", telHref: "tel:02041200845" },
    ],
    email: "distressmailsconnecting@gmail.com",
    website: "https://connectingngo.org/",
    timings: "All days of the week, 10:00 AM – 8:00 PM IST",
    eligibility: "Open to anyone experiencing emotional distress; confidential and free.",
    lastVerified: "2026-12-24",
    verificationSourceNote: "Connecting Trust official website (connectingngo.org)",
  },
  {
    id: "dir-icall-tiss",
    name: "iCALL Psychosocial Helpline (TISS)",
    category: "Counselling",
    region: "Maharashtra & India-wide",
    location: "Tata Institute of Social Sciences (Mumbai) — Serves Pune & All India",
    description:
      "Free telephone and email psychosocial counselling staffed by trained mental health professionals across multiple Indian languages including Marathi, Hindi, and English.",
    phoneNumbers: [
      {
        label: "Helpline",
        number: "+91 91529 87821",
        telHref: "tel:+919152987821",
      },
      { label: "Landline", number: "022-25521111", telHref: "tel:02225521111" },
    ],
    email: "icall@tiss.edu",
    website: "https://icallhelpline.org/",
    timings: "Monday to Saturday, 10:00 AM – 8:00 PM IST",
    eligibility: "Open to individuals of all genders across India; free and confidential.",
    lastVerified: "2026-12-24",
    verificationSourceNote: "TISS iCALL official website (icallhelpline.org)",
  },
  {
    id: "dir-vandrevala",
    name: "Vandrevala Foundation Helpline",
    category: "Mental health services",
    region: "India-wide",
    location: "India-wide Telephone & WhatsApp Crisis Support",
    description:
      "24/7 free, confidential mental health counselling and crisis intervention staffed by trained counsellors.",
    phoneNumbers: [
      {
        label: "24/7 Helpline / WhatsApp",
        number: "+91 9999 666 555",
        telHref: "tel:+919999666555",
      },
    ],
    email: "help@vandrevalafoundation.com",
    website: "https://www.vandrevalafoundation.com",
    timings: "24/7 (Every day)",
    eligibility: "Open to anyone in India experiencing psychological distress or crisis.",
    lastVerified: "2026-12-24",
    verificationSourceNote: "Vandrevala Foundation official website",
  },
  {
    id: "dir-pune-police-control",
    name: "Pune City Police Control Room & Shivajinagar Station",
    category: "Emergency services",
    region: "Pune, Maharashtra",
    location: "Pune Police Commissionerate / F.C. Road, Shivajinagar, Pune – 411005",
    description:
      "Local Pune City Police emergency control room for immediate local law-and-order assistance, physical threats, and station referrals.",
    phoneNumbers: [
      { label: "Control Room 1", number: "020-26126296", telHref: "tel:02026126296" },
      { label: "Control Room 2", number: "020-26122880", telHref: "tel:02026122880" },
      { label: "Shivajinagar PS", number: "020-25536263", telHref: "tel:02025536263" },
    ],
    website: "https://www.punepolice.gov.in",
    timings: "24/7 Control Room",
    eligibility: "Open to any person needing police assistance within Pune City.",
    lastVerified: "2026-12-24",
    verificationSourceNote: "Pune City Police official portal",
  },
];
