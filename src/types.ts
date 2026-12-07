/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MultilingualText {
  id: string;
  en: string;
}

/** Shared CMS meta: hidden items stay in the CMS but not on the public page. */
export interface CmsMeta {
  isVisible?: boolean;
  order?: number;
}

export interface Skill extends CmsMeta {
  id: string;
  name: string;
  category: string; // 'Frontend' | 'Backend' | 'Tools' | 'Others'
  iconUrl?: string | null; // Optional Google Drive URL or custom logo link
}

export interface Education extends CmsMeta {
  id: string;
  institution: string;
  degree: string;
  startYear: number;
  endYear: number | null;
  gpa?: string;
}

export interface Experience extends CmsMeta {
  id: string;
  company: string;
  role: string;
  description: MultilingualText;
  startDate: string; // YYYY-MM-DD
  endDate: string | null;
  imageUrl?: string; // Optional company logo
}

export interface Project extends CmsMeta {
  id: string;
  title: string;
  description: MultilingualText;
  imageUrl: string;
  gallery?: string[]; // Extra page screenshots shown on the showcase + detail page
  demoUrl: string | null;
  repoUrl: string | null;
  skills: string[]; // List of Skill names or IDs
}

export interface Certification extends CmsMeta {
  id: string;
  title: string;
  issuer: string;
  credentialUrl: string | null;
  credentialId?: string; // Credential / certificate number for verification
  featured?: boolean; // Highlighted on the Home collage card
  imageUrl?: string; // Optional certificate image
  issuedAt?: string; // YYYY-MM
  category?: CertCategory; // missing on older entries = "certification"
}

/** What kind of achievement a certificate entry is. */
export type CertCategory = "certification" | "bootcamp" | "competition";
export const CERT_CATEGORIES: { id: CertCategory; label: [string, string] }[] = [
  { id: "certification", label: ["Sertifikasi", "Certification"] },
  { id: "bootcamp", label: ["Bootcamp & Pelatihan", "Bootcamp & Training"] },
  { id: "competition", label: ["Lomba & Penghargaan", "Competition & Award"] },
];
export const certCategoryLabel = (c: { category?: string }, lang: "id" | "en"): string =>
  CERT_CATEGORIES.find((k) => k.id === certCategoryOf(c))!.label[lang === "id" ? 0 : 1];

export const certCategoryOf = (c: { category?: string }): CertCategory =>
  c.category === "bootcamp" || c.category === "competition" ? c.category : "certification";

export interface CustomSectionItem {
  id: string;
  title: MultilingualText;
  subtitle: MultilingualText;
  description: MultilingualText;
  icon: string; // lucide icon name or image URL
  imageUrl: string;
  linkUrl: string;
}

export interface CustomSection extends CmsMeta {
  id: string;
  slug: string;
  navLabel: MultilingualText;
  title: MultilingualText;
  subtitle: MultilingualText;
  icon: string;
  mode: "items" | "text";
  items: CustomSectionItem[];
  text: {
    body: MultilingualText;
    imageUrl: string;
    linkUrl: string;
    linkLabel: MultilingualText;
  };
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string; // ISO String
}

export interface ProfileSettings {
  id?: string; // typically 'main'
  fullName?: string; // e.g. "Amelia Waruwu"
  avatarUrl?: string; // Main hero profile photo URL (Google Drive or direct link)
  heroBadge?: MultilingualText; // e.g. { id: "Tersedia untuk Kolaborasi", en: "Available for Opportunities" }
  heroTitle: MultilingualText;
  heroSubtitle: MultilingualText;
  aboutCardTitle?: MultilingualText; // e.g. { id: "Narasi Amelia", en: "Amel's Narrative" }
  aboutCardSubtitle?: MultilingualText; // e.g. { id: "Full-Stack Engineer & Frontend Specialist", en: "Full-Stack Engineer & Frontend Specialist" }
  aboutMe: MultilingualText;
  cvUrl: string | null;
  aboutPhotos?: string[]; // Array of image URLs (Google Drive / direct links) for About Me photo carousel
  contactEmail?: string;
  contactLinkedin?: string;
  contactWhatsapp?: string;
  contactGithub?: string;
  contactInstagram?: string;
  footerQuote?: MultilingualText;
  /** Languages spoken, comma separated per locale, e.g. { id: "Indonesia, Inggris", en: "Indonesian, English" } */
  languages?: MultilingualText;
}

export interface AuthResponse {
  token: string;
  user: {
    email: string;
  };
}

export type Profile = ProfileSettings;
export type ContactMessage = Contact;
