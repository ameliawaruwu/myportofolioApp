/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Project, Skill, Education, Experience, Certification, Contact, ProfileSettings, CustomSection } from "../types";

export type MetaCollection = "projects" | "skills" | "experiences" | "educations" | "certifications" | "customSections";

const API_BASE = "/api";

// Helper for authorized headers
function getHeaders(contentType: string | null = "application/json"): Headers {
  const headers = new Headers();
  if (contentType) {
    headers.append("Content-Type", contentType);
  }
  const token = localStorage.getItem("amel_portfolio_token");
  if (token) {
    headers.append("Authorization", `Bearer ${token}`);
  }
  return headers;
}

/** Fired when the server rejects the stored admin token (expired or invalid). */
export const AUTH_EXPIRED_EVENT = "amel-auth-expired";

function clearSession() {
  localStorage.removeItem("amel_portfolio_token");
  localStorage.removeItem("amel_portfolio_email");
}

async function handleResponse(response: Response) {
  if (response.status === 401 && localStorage.getItem("amel_portfolio_token") && !response.url.endsWith("/auth/login")) {
    clearSession();
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }
  if (!response.ok) {
    let errMsg = "An error occurred";
    try {
      const errData = await response.json();
      errMsg = errData.error || errMsg;
    } catch {
      errMsg = response.statusText || errMsg;
    }
    throw new Error(errMsg);
  }
  return response.json();
}

export const api = {
  // Authentication
  async login(email: string, password: string): Promise<{ token: string; user: { email: string } }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse(res);
    localStorage.setItem("amel_portfolio_token", data.token);
    localStorage.setItem("amel_portfolio_email", data.user.email);
    return data;
  },

  logout() {
    clearSession();
  },

  /** Asks the server whether the stored token is still valid. */
  async verifySession(): Promise<boolean> {
    if (!localStorage.getItem("amel_portfolio_token")) return false;
    try {
      const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders(null) });
      if (res.ok) return true;
      if (res.status === 401) clearSession();
      return false;
    } catch {
      return false;
    }
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem("amel_portfolio_token");
  },

  // Profile Settings
  async getProfile(): Promise<ProfileSettings> {
    const res = await fetch(`${API_BASE}/profile`);
    return handleResponse(res);
  },

  async updateProfile(profile: ProfileSettings): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/profile`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(profile),
    });
    return handleResponse(res);
  },

  // Educations
  async getEducations(): Promise<Education[]> {
    const res = await fetch(`${API_BASE}/educations`);
    return handleResponse(res);
  },

  async createEducation(edu: Omit<Education, "id">): Promise<Education> {
    const res = await fetch(`${API_BASE}/educations`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(edu),
    });
    return handleResponse(res);
  },

  async updateEducation(id: string, edu: Omit<Education, "id">): Promise<Education> {
    const res = await fetch(`${API_BASE}/educations/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(edu),
    });
    return handleResponse(res);
  },

  async deleteEducation(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/educations/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Experiences
  async getExperiences(): Promise<Experience[]> {
    const res = await fetch(`${API_BASE}/experiences`);
    return handleResponse(res);
  },

  async createExperience(exp: Omit<Experience, "id">): Promise<Experience> {
    const res = await fetch(`${API_BASE}/experiences`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(exp),
    });
    return handleResponse(res);
  },

  async updateExperience(id: string, exp: Omit<Experience, "id">): Promise<Experience> {
    const res = await fetch(`${API_BASE}/experiences/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(exp),
    });
    return handleResponse(res);
  },

  async deleteExperience(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/experiences/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Skills
  async getSkills(): Promise<Skill[]> {
    const res = await fetch(`${API_BASE}/skills`);
    return handleResponse(res);
  },

  async createSkill(skill: Omit<Skill, "id">, file: File | null = null): Promise<Skill> {
    if (file) {
      const formData = new FormData();
      formData.append("name", skill.name);
      formData.append("category", skill.category);
      if (skill.iconUrl) formData.append("iconUrl", skill.iconUrl);
      formData.append("image", file);

      const token = localStorage.getItem("amel_portfolio_token");
      const headers = new Headers();
      if (token) {
        headers.append("Authorization", `Bearer ${token}`);
      }

      const res = await fetch(`${API_BASE}/skills`, {
        method: "POST",
        headers,
        body: formData,
      });
      return handleResponse(res);
    } else {
      const res = await fetch(`${API_BASE}/skills`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(skill),
      });
      return handleResponse(res);
    }
  },

  async updateSkill(id: string, skill: Omit<Skill, "id">, file: File | null = null): Promise<Skill> {
    if (file) {
      const formData = new FormData();
      formData.append("name", skill.name);
      formData.append("category", skill.category);
      if (skill.iconUrl) formData.append("iconUrl", skill.iconUrl);
      formData.append("image", file);

      const token = localStorage.getItem("amel_portfolio_token");
      const headers = new Headers();
      if (token) {
        headers.append("Authorization", `Bearer ${token}`);
      }

      const res = await fetch(`${API_BASE}/skills/${id}`, {
        method: "PUT",
        headers,
        body: formData,
      });
      return handleResponse(res);
    } else {
      const res = await fetch(`${API_BASE}/skills/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(skill),
      });
      return handleResponse(res);
    }
  },

  async deleteSkill(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/skills/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Certifications
  async getCertifications(): Promise<Certification[]> {
    const res = await fetch(`${API_BASE}/certifications`);
    return handleResponse(res);
  },

  async createCertification(cert: Omit<Certification, "id">): Promise<Certification> {
    const res = await fetch(`${API_BASE}/certifications`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(cert),
    });
    return handleResponse(res);
  },

  async updateCertification(id: string, cert: Omit<Certification, "id">): Promise<Certification> {
    const res = await fetch(`${API_BASE}/certifications/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(cert),
    });
    return handleResponse(res);
  },

  async deleteCertification(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/certifications/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Projects
  async getProjects(): Promise<Project[]> {
    const res = await fetch(`${API_BASE}/projects`);
    return handleResponse(res);
  },

  // Create project supports JSON or FormData for uploads
  async createProject(proj: Omit<Project, "id">, file: File | null): Promise<Project> {
    if (file) {
      const formData = new FormData();
      formData.append("title", proj.title);
      formData.append("description", JSON.stringify(proj.description));
      formData.append("demoUrl", proj.demoUrl || "");
      formData.append("repoUrl", proj.repoUrl || "");
      formData.append("skills", JSON.stringify(proj.skills));
      formData.append("gallery", JSON.stringify(proj.gallery || []));
      formData.append("image", file);

      const token = localStorage.getItem("amel_portfolio_token");
      const headers = new Headers();
      if (token) {
        headers.append("Authorization", `Bearer ${token}`);
      }

      const res = await fetch(`${API_BASE}/projects`, {
        method: "POST",
        headers,
        body: formData,
      });
      return handleResponse(res);
    } else {
      const res = await fetch(`${API_BASE}/projects`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(proj),
      });
      return handleResponse(res);
    }
  },

  async updateProject(id: string, proj: Omit<Project, "id">, file: File | null): Promise<Project> {
    if (file) {
      const formData = new FormData();
      formData.append("title", proj.title);
      formData.append("description", JSON.stringify(proj.description));
      formData.append("demoUrl", proj.demoUrl || "");
      formData.append("repoUrl", proj.repoUrl || "");
      formData.append("skills", JSON.stringify(proj.skills));
      formData.append("gallery", JSON.stringify(proj.gallery || []));
      formData.append("imageUrl", proj.imageUrl);
      formData.append("image", file);

      const token = localStorage.getItem("amel_portfolio_token");
      const headers = new Headers();
      if (token) {
        headers.append("Authorization", `Bearer ${token}`);
      }

      const res = await fetch(`${API_BASE}/projects/${id}`, {
        method: "PUT",
        headers,
        body: formData,
      });
      return handleResponse(res);
    } else {
      const res = await fetch(`${API_BASE}/projects/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(proj),
      });
      return handleResponse(res);
    }
  },

  async deleteProject(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Contact Messages
  async submitContact(name: string, email: string, message: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message }),
    });
    return handleResponse(res);
  },

  async getContacts(): Promise<Contact[]> {
    const res = await fetch(`${API_BASE}/contacts`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async deleteContact(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/contacts/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
  // Custom Sections (dynamic CMS sections)
  async getCustomSections(): Promise<CustomSection[]> {
    const res = await fetch(`${API_BASE}/custom-sections`);
    return handleResponse(res);
  },

  async createCustomSection(section: Partial<CustomSection>): Promise<CustomSection> {
    const res = await fetch(`${API_BASE}/custom-sections`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(section),
    });
    return handleResponse(res);
  },

  async updateCustomSection(id: string, section: Partial<CustomSection>): Promise<CustomSection> {
    const res = await fetch(`${API_BASE}/custom-sections/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(section),
    });
    return handleResponse(res);
  },

  async deleteCustomSection(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/custom-sections/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Visibility & order for any collection
  async setVisibility(collection: MetaCollection, id: string, isVisible: boolean): Promise<any> {
    const res = await fetch(`${API_BASE}/meta/${collection}/${id}`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({ isVisible }),
    });
    return handleResponse(res);
  },

  async setOrder(collection: MetaCollection, ids: string[]): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/meta/${collection}/order`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify({ ids }),
    });
    return handleResponse(res);
  },

  // Generic image upload, returns { imageUrl } (CDN URL, or /uploads/... without a CDN)
  async uploadImage(file: File): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      headers: getHeaders(null),
      body: formData,
    });
    return handleResponse(res);
  },
};
