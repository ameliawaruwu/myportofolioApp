/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MultilingualText {
  id: string;
  en: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string; // 'Frontend' | 'Backend' | 'Tools' | 'Others'
  iconUrl?: string | null; // Optional Google Drive URL or custom logo link
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  startYear: number;
  endYear: number | null;
  gpa?: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  description: MultilingualText;
  startDate: string; // YYYY-MM-DD
  endDate: string | null;
}

export interface Project {
  id: string;
  title: string;
  description: MultilingualText;
  imageUrl: string;
  demoUrl: string | null;
  repoUrl: string | null;
  skills: string[]; // List of Skill names or IDs
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  credentialUrl: string | null;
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
}

export interface AuthResponse {
  token: string;
  user: {
    email: string;
  };
}

export type Profile = ProfileSettings;
export type ContactMessage = Contact;
