export interface SafetyGuideSection {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  urgency: "critical" | "high" | "guidance";
  iconName:
    | "ShieldAlert"
    | "Home"
    | "GlobeLock"
    | "LockKeyhole"
    | "Eye"
    | "MessageSquareWarning"
    | "Compass";
  immediateSteps: string[];
  digitalAndPersonalPrecautions: string[];
  whatToAvoid: string[];
  officialResources: Array<{
    label: string;
    detail: string;
    href: string;
    type: "tel" | "url";
  }>;
}

export const SAFETY_GUIDE_SECTIONS: SafetyGuideSection[] = [
  {
    id: "safety-immediate-danger",
    slug: "immediate-danger",
    title: "Immediate danger",
    shortDescription:
      "Calm, immediate actions if you or someone near you faces physical harm or an urgent threat right now.",
    urgency: "critical",
    iconName: "ShieldAlert",
    immediateSteps: [
      "Move to a well-lit public place, trusted neighbour's home, police station, or locked room with an exit route.",
      "Call 112 (Emergency Response Support System — Police, Ambulance, Fire) when it is safe to speak or share your location.",
      "If emotional overwhelm or panic makes it hard to think clearly, call Tele-MANAS at 14416 (24/7 free, confidential mental health support).",
      "Share your live location and a brief clear message with one trusted friend or family member.",
    ],
    digitalAndPersonalPrecautions: [
      "Keep emergency contacts on speed dial and verify your phone's Emergency SOS shortcut works.",
      "If someone is monitoring your phone, consider using a trusted friend's device or a public landline to seek help.",
      "If injured, seek medical care first and ask the hospital for a Medico-Legal Case (MLC) record if you plan to report later.",
    ],
    whatToAvoid: [
      "Do not confront an armed or agitated person alone in an isolated space.",
      "Do not delete threatening calls or messages before someone safe can help back them up.",
    ],
    officialResources: [
      {
        label: "112 Emergency Services (India)",
        detail: "24/7 integrated police, medical, and fire response",
        href: "tel:112",
        type: "tel",
      },
      {
        label: "Tele-MANAS Mental Health Helpline",
        detail: "24/7 toll-free crisis & emotional support (14416)",
        href: "tel:14416",
        type: "tel",
      },
    ],
  },
  {
    id: "safety-domestic-abuse",
    slug: "domestic-abuse",
    title: "Domestic abuse",
    shortDescription:
      "Practical safety steps for physical, verbal, emotional, or financial abuse within a household or relationship.",
    urgency: "high",
    iconName: "Home",
    immediateSteps: [
      "If violence is occurring right now, prioritise leaving the room or house and calling 112.",
      "Identify a safe exit plan and a place you can stay temporarily (a relative, trusted friend, or emergency shelter).",
      "Prepare an accessible emergency kit if safe: Aadhaar/ID copies, bank cards, essential cash, medicines, and phone charger.",
      "Document injuries, damaged property, and threatening messages privately in your encrypted Incident Journal when safe.",
    ],
    digitalAndPersonalPrecautions: [
      "Check shared Google/Apple accounts, Find My Device, and banking alerts for unauthorised access.",
      "Keep personal documents photographed and stored safely or with someone you trust.",
      "Contact District Legal Services Authority (DLSA) or NALSA (15100) to understand available civil, criminal, and maintenance/protection options regardless of gender.",
    ],
    whatToAvoid: [
      "Do not leave your safety plan or Incident Journal unlocked on a shared family tablet or computer.",
      "Do not blame yourself — abuse and coercive control are never your fault.",
    ],
    officialResources: [
      {
        label: "112 Police & Emergency Response",
        detail: "Immediate intervention in any domestic emergency",
        href: "tel:112",
        type: "tel",
      },
      {
        label: "NALSA Legal Aid Helpline (15100)",
        detail: "Free legal guidance on rights and protective remedies",
        href: "tel:15100",
        type: "tel",
      },
      {
        label: "Tele-MANAS (14416)",
        detail: "Confidential psychological support 24/7",
        href: "tel:14416",
        type: "tel",
      },
    ],
  },
  {
    id: "safety-online-harassment",
    slug: "online-harassment",
    title: "Online harassment",
    shortDescription:
      "Containment and reporting steps for coordinated abuse, doxxing, impersonation, and targeted digital harassment.",
    urgency: "high",
    iconName: "GlobeLock",
    immediateSteps: [
      "Preserve evidence before blocking: capture full screenshots showing usernames, URLs, timestamps, and message content.",
      "Tighten privacy settings across Instagram, X, LinkedIn, Facebook, and WhatsApp (restrict who can message, tag, or add you to groups).",
      "Use platform reporting tools for impersonation, non-consensual sharing, or targeted harassment, then mute or block the accounts.",
      "File a formal complaint on the National Cyber Crime Reporting Portal (cybercrime.gov.in) if threats, impersonation, or privacy violations continue.",
    ],
    digitalAndPersonalPrecautions: [
      "Enable app-based Two-Factor Authentication (2FA) — avoid SMS-only 2FA where possible.",
      "Search your name and phone number online to remove exposed personal addresses or public listings.",
      "Separate personal phone numbers from public social handles or work profiles.",
    ],
    whatToAvoid: [
      "Do not engage in prolonged arguments with harassers; reactions often escalate targeted abuse.",
      "Do not click unfamiliar links or attachments sent by unknown or hostile accounts.",
    ],
    officialResources: [
      {
        label: "National Cyber Crime Reporting Portal",
        detail: "Official MHA portal to report cyber harassment & impersonation",
        href: "https://cybercrime.gov.in",
        type: "url",
      },
      {
        label: "National Cyber Helpline (1930)",
        detail: "24/7 helpline for cybercrime & online financial fraud",
        href: "tel:1930",
        type: "tel",
      },
    ],
  },
  {
    id: "safety-cyber-blackmail",
    slug: "cyber-blackmail",
    title: "Cyber blackmail",
    shortDescription:
      "Immediate steps for sextortion, morphed images, loan-app harassment, or threats to leak private information.",
    urgency: "critical",
    iconName: "LockKeyhole",
    immediateSteps: [
      "Stop all communication immediately and DO NOT pay any money — paying rarely stops blackmail and almost always leads to higher demands.",
      "Save full evidence: chat threads, payment/UPI IDs, caller phone numbers, social profile URLs, and screenshots of every threat.",
      "If any payment has already been sent, call 1930 immediately to request a freeze on the recipient's bank/UPI account, and file on cybercrime.gov.in.",
      "If intimate images or videos (real or morphed) are involved, generate a digital hash via StopNCII.org (free, privacy-preserving tool supported by major platforms) to block uploads without uploading your image.",
    ],
    digitalAndPersonalPrecautions: [
      "Deactivate or lock down social media friend/follower lists temporarily so the blackmailer cannot easily message your contacts.",
      "Warn close contacts briefly if needed: 'Someone is using fake/stolen media to blackmail me — please ignore and report any suspicious messages.'",
      "Change passwords on email, cloud drives (Google Photos / iCloud), and banking apps from a clean device.",
    ],
    whatToAvoid: [
      "Never pay 'one final amount' to make it stop.",
      "Never delete the original chat thread before taking backups and noting account URLs.",
      "Avoid isolating yourself in shame — blackmailers rely on silence; counselling helplines like Tele-MANAS (14416) can help you stay grounded.",
    ],
    officialResources: [
      {
        label: "National Cyber Crime Helpline (1930)",
        detail: "Report financial extortion & freeze fraudulent transactions",
        href: "tel:1930",
        type: "tel",
      },
      {
        label: "cybercrime.gov.in",
        detail: "File an online cyber blackmail or obscene-content complaint",
        href: "https://cybercrime.gov.in",
        type: "url",
      },
      {
        label: "StopNCII.org",
        detail: "Create on-device hashes to stop non-consensual intimate image sharing",
        href: "https://stopncii.org",
        type: "url",
      },
    ],
  },
  {
    id: "safety-stalking",
    slug: "stalking",
    title: "Stalking",
    shortDescription:
      "How to respond safely to repeated unwanted following, surveillance, tracking, or persistent digital contact.",
    urgency: "high",
    iconName: "Eye",
    immediateSteps: [
      "State clearly once (if safe and documented) that you want zero contact, then cease further replies.",
      "Log every sighting, call, message, or delivery in your Incident Journal with exact date, time, location, and witness details.",
      "Vary daily commute routes and timings; inform trusted building security, workplace HR, or college administration if appropriate.",
      "If someone is physically following you right now, go to a busy staffed location or police station and call 112.",
    ],
    digitalAndPersonalPrecautions: [
      "Check your phone for unfamiliar apps, unknown Bluetooth trackers (AirTag/Tile alerts), and active Google/Apple location-sharing sessions.",
      "Review router/smart-home device access and change primary email passwords.",
      "Sign out of all active sessions on WhatsApp Web, Google Account, and social networks.",
    ],
    whatToAvoid: [
      "Do not respond repeatedly to plead or negotiate — intermittent replies can reinforce pursuit.",
      "Do not walk directly home if you suspect you are being followed; head to a police post or crowded store.",
    ],
    officialResources: [
      {
        label: "112 Emergency Services",
        detail: "Call immediately if being physically followed or cornered",
        href: "tel:112",
        type: "tel",
      },
      {
        label: "Pune City Police Portal",
        detail: "Local police station & cyber cell information for Pune",
        href: "https://www.punepolice.gov.in",
        type: "url",
      },
    ],
  },
  {
    id: "safety-threats-intimidation",
    slug: "threats-intimidation",
    title: "Threats and intimidation",
    shortDescription:
      "Steps to document and respond to threats of physical harm, reputational harm, false allegations, or workplace coercion.",
    urgency: "high",
    iconName: "MessageSquareWarning",
    immediateSteps: [
      "Preserve original voicemails, SMS, WhatsApp chats, emails, and CCTV dates before anything disappears.",
      "Assess immediate physical credibility: if a threat specifies time, place, or weapon, call 112 right away.",
      "Notify a trusted witness, employer safety officer, or local police station with a written complaint if threats persist.",
      "Consult a qualified advocate or DLSA legal aid (15100) regarding criminal intimidation remedies (such as BNS Section 351).",
    ],
    digitalAndPersonalPrecautions: [
      "Export full WhatsApp chat logs ('Export Chat' without or with media) and store backups securely.",
      "Note exact caller numbers, Truecaller/carrier details only as supplementary clues, and call timestamps.",
      "Use ManShield's encrypted Incident Journal to maintain an accurate chronological record.",
    ],
    whatToAvoid: [
      "Do not issue counter-threats in anger, which can complicate your legal position.",
      "Do not edit or crop screenshots in ways that remove dates, sender IDs, or context.",
    ],
    officialResources: [
      {
        label: "112 Police Helpline",
        detail: "For urgent physical threats or imminent danger",
        href: "tel:112",
        type: "tel",
      },
      {
        label: "NALSA Free Legal Aid (15100)",
        detail: "Ask about filing a written police complaint or preventive remedies",
        href: "tel:15100",
        type: "tel",
      },
    ],
  },
  {
    id: "safety-personal-planning",
    slug: "personal-safety-planning",
    title: "Personal safety planning",
    shortDescription:
      "Build a calm, practical personal safety plan covering trusted contacts, safe locations, and device hygiene.",
    urgency: "guidance",
    iconName: "Compass",
    immediateSteps: [
      "Choose two trusted people who know how to reach you and agree on a simple check-in word or signal.",
      "Identify safe physical spots along your regular routes (police stations, hospitals, 24/7 pharmacies, friends' homes).",
      "Store your safety plan privately inside ManShield's encrypted My Safety Plan workspace.",
      "Save verified local emergency and support contacts so you do not have to search for them under stress.",
    ],
    digitalAndPersonalPrecautions: [
      "Audit account recovery emails and phone numbers across primary accounts.",
      "Keep ManShield's Auto-Lock timer active so sensitive records lock automatically if you step away.",
      "Create periodic encrypted backups stored offline (such as on a personal USB drive).",
    ],
    whatToAvoid: [
      "Do not reuse the same passphrase for ManShield that you use for social media or email.",
    ],
    officialResources: [
      {
        label: "Tele-MANAS (14416)",
        detail: "Speak with a counsellor anytime while planning your next steps",
        href: "tel:14416",
        type: "tel",
      },
      {
        label: "Connecting NGO Pune",
        detail: "Distress support helpline (10 AM – 8 PM): +91 9922004305",
        href: "tel:+919922004305",
        type: "tel",
      },
    ],
  },
];
