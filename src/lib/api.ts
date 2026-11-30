/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Project, Skill, Education, Experience, Certification, Contact, ProfileSettings } from "../types";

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

async function handleResponse(response: Response) {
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
    localStorage.removeItem("amel_portfolio_token");
    localStorage.removeItem("amel_portfolio_email");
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
};
