import {
  BookmarkCheck,
  BookOpenText,
  Building2,
  Compass,
  FileLock2,
  Home,
  Info,
  LockKeyhole,
  Settings,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";

export type NavSection = "MAIN" | "PERSONAL" | "SYSTEM";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  section: NavSection;
  icon: LucideIcon;
  pageTitle: string;
  subtitle: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    section: "MAIN",
    icon: Home,
    pageTitle: "Dashboard",
    subtitle:
      "A private space for safety resources, guidance and personal documentation.",
  },
  {
    id: "safety",
    label: "Safety Center",
    href: "/safety",
    section: "MAIN",
    icon: ShieldAlert,
    pageTitle: "Safety Center",
    subtitle:
      "Practical, calm guidance for urgent situations, cyber blackmail, stalking, and personal safety.",
  },
  {
    id: "journal",
    label: "Incident Journal",
    href: "/journal",
    section: "MAIN",
    icon: FileLock2,
    pageTitle: "Incident Journal",
    subtitle:
      "Encrypted on-device timeline documentation with Web Crypto AES-256-GCM and IndexedDB.",
  },
  {
    id: "guides",
    label: "Legal Guides",
    href: "/guides",
    section: "MAIN",
    icon: BookOpenText,
    pageTitle: "Legal Guides",
    subtitle:
      "Plain-language legal awareness for India — clearly separating general information from legal advice.",
  },
  {
    id: "directory",
    label: "Support Directory",
    href: "/directory",
    section: "MAIN",
    icon: Building2,
    pageTitle: "Support Directory",
    subtitle:
      "Verified emergency, mental health, counselling, NGO, and legal aid resources in Pune & India.",
  },
  {
    id: "safety-plan",
    label: "My Safety Plan",
    href: "/safety-plan",
    section: "PERSONAL",
    icon: Compass,
    pageTitle: "My Safety Plan",
    subtitle:
      "Your private, locally encrypted checklist of trusted contacts, safe locations, and security steps.",
  },
  {
    id: "saved",
    label: "Saved Resources",
    href: "/saved",
    section: "PERSONAL",
    icon: BookmarkCheck,
    pageTitle: "Saved Resources",
    subtitle:
      "Quick offline access to the guides and verified support services you bookmarked.",
  },
  {
    id: "privacy",
    label: "Privacy & Security",
    href: "/privacy",
    section: "PERSONAL",
    icon: LockKeyhole,
    pageTitle: "Privacy & Security",
    subtitle:
      "Inspect local storage, verify encryption status, manage your vault passphrase, or clear all records.",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    section: "SYSTEM",
    icon: Settings,
    pageTitle: "Settings",
    subtitle:
      "Appearance, accessibility, auto-lock security, encrypted backups, and application details.",
  },
  {
    id: "about",
    label: "About ManShield",
    href: "/about",
    section: "SYSTEM",
    icon: Info,
    pageTitle: "About ManShield",
    subtitle:
      "Open-source, privacy-first personal safety toolkit — India first, global expansion planned.",
  },
];

export function getNavItemByPathname(pathname: string): NavItem {
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return (
    NAV_ITEMS.find((item) => item.href === normalized) ?? NAV_ITEMS[0]
  );
}
