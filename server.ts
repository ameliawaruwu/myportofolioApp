/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { DB_NAME, initDatabase, loadDB, migrateFromJsonIfEmpty, saveDB } from "./db";
import { isCdnEnabled, uploadToCdn } from "./cdn";
import { warmUpTranslator } from "./translate";

// Define extend interface for Request to store user from JWT
interface AuthenticatedRequest extends Request {
  user?: {
    email: string;
  };
}

const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "";
if (JWT_SECRET.length < 32) {
  console.error("JWT_SECRET is missing or too short (min 32 chars). Set it in .env before starting the server.");
  process.exit(1);
}
const TOKEN_TTL = "12h";
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

// Brute-force guard for the login form: max 5 failed attempts per IP+email per 15 minutes.
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 5;
const loginFails = new Map<string, { count: number; first: number }>();

function loginKey(req: Request, email: string) {
  return `${req.ip}|${String(email).toLowerCase()}`;
}
function isLoginLocked(key: string) {
  const entry = loginFails.get(key);
  if (!entry) return false;
  if (Date.now() - entry.first > LOGIN_WINDOW_MS) {
    loginFails.delete(key);
    return false;
  }
  return entry.count >= LOGIN_MAX_FAILS;
}
function recordLoginFail(key: string) {
  const entry = loginFails.get(key);
  if (!entry || Date.now() - entry.first > LOGIN_WINDOW_MS) loginFails.set(key, { count: 1, first: Date.now() });
  else entry.count++;
}

/** Logs the real error on the server and sends the browser a generic message (no SQL/internal details). */
function sendServerError(res: Response, err: unknown) {
  console.error("[api]", err);
  if (!res.headersSent) res.status(500).json({ error: "Terjadi kesalahan pada server" });
}

// Public contact form: max 5 messages per IP per hour, with length limits.
const CONTACT_WINDOW_MS = 60 * 60 * 1000;
const CONTACT_MAX = 5;
const contactHits = new Map<string, { count: number; first: number }>();
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

// Drop stale rate-limit entries so the maps can't grow without bound.
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of loginFails) if (now - v.first > LOGIN_WINDOW_MS) loginFails.delete(k);
  for (const [k, v] of contactHits) if (now - v.first > CONTACT_WINDOW_MS) contactHits.delete(k);
}, 10 * 60 * 1000).unref();

// Only real image types may be uploaded; the stored extension comes from this list,
// never from the client's file name (so "x.html" sent as image/png can't become a page).
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
};

// Uploads are kept in memory, then sent to the CDN (or written to
// public/uploads when the CDN is not configured) by storeUpload().
const uploadDir = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.memoryStorage();

/** Saves an uploaded image and returns the URL to store in the database. */
async function storeUpload(file: Express.Multer.File): Promise<string> {
  const ext = IMAGE_TYPES[file.mimetype] || ".bin";
  const name = Date.now() + "-" + Math.round(Math.random() * 1e9) + ext;
  if (isCdnEnabled()) {
    return uploadToCdn(file.buffer, name, file.mimetype || "application/octet-stream");
  }
  await fs.promises.writeFile(path.join(uploadDir, name), file.buffer);
  return `/uploads/${name}`;
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype in IMAGE_TYPES) {
      cb(null, true);
    } else {
      cb(new Error("Hanya file gambar (JPG, PNG, GIF, WEBP, AVIF, SVG) yang diizinkan"));
    }
  },
});

// Middleware for JWT Authentication
const authenticateJWT = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ error: "Authorization header required" });
    return;
  }

  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ error: "Bearer token required" });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] }) as { email: string };
    req.user = { email: decoded.email };
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

async function startServer() {
  const app = express();

  // Basic Middleware
  app.disable("x-powered-by");
  // Basic security headers (no extra dependency needed).
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (process.env.NODE_ENV === "production") {
      res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
    }
    next();
  });
  // The site and its API share one origin, so cross-origin access is off unless
  // CORS_ORIGIN (comma-separated list) is set in .env.
  if (process.env.CORS_ORIGIN) {
    app.use(cors({ origin: process.env.CORS_ORIGIN.split(",").map((o) => o.trim()) }));
  }
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  // Static directory for uploaded files. Uploaded files are never run as a page:
  // the sandbox CSP stops scripts inside an uploaded SVG.
  app.use(
    "/uploads",
    express.static(uploadDir, {
      setHeaders: (res) => {
        res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox");
      },
    })
  );

  // MySQL: create tables, import the old JSON file once, then seed defaults
  await initDatabase();
  await migrateFromJsonIfEmpty();
  await seedDatabaseIfEmpty();
  // Load the offline translation model in the background (first run downloads it into ./models)
  warmUpTranslator();

  // ---------------- PUBLIC API ENDPOINTS ----------------

  // GET Profile Settings
  app.get("/api/profile", async (req: Request, res: Response) => {
    try {
      const data = await loadDB();
      const profile = data.profileSettings["main"];
      if (profile) {
        res.json(profile);
        return;
      }
      const fallback = {
        fullName: "Amelia Waruwu",
        avatarUrl: "",
        heroBadge: { id: "Tersedia untuk Kolaborasi", en: "Available for Opportunities" },
        heroTitle: { id: "Halo, saya Amel", en: "Hello, I am Amel" },
        heroSubtitle: {
          id: "Web Developer Specialist & Frontend Engineer profesional",
          en: "Professional Web Developer Specialist & Frontend Engineer",
        },
        aboutCardTitle: { id: "Narasi Amelia", en: "Amel's Narrative" },
        aboutCardSubtitle: { id: "Full-Stack Engineer & Frontend Specialist", en: "Full-Stack Engineer & Frontend Specialist" },
        aboutMe: {
          id: "Saya adalah seorang developer web yang berfokus pada pembangunan aplikasi modern, cepat, dan responsif menggunakan teknologi terbaru.",
          en: "I am a web developer focusing on building modern, fast, and responsive applications using the latest technologies.",
        },
        cvUrl: "",
        aboutPhotos: [],
        contactEmail: "ameliawaruwu50@gmail.com",
        contactLinkedin: "",
        contactWhatsapp: "",
        contactGithub: "",
        contactInstagram: "",
        footerQuote: {
          id: "Berkomitmen pada arsitektur bersih berkinerja tinggi",
          en: "Dedicated to high-performance clean architecture",
        },
      };
      res.json(fallback);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // GET Educations
  app.get("/api/educations", async (req: Request, res: Response) => {
    try {
      const data = await loadDB();
      res.json(data.educations || []);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // GET Experiences
  app.get("/api/experiences", async (req: Request, res: Response) => {
    try {
      const data = await loadDB();
      res.json(data.experiences || []);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // GET Skills
  app.get("/api/skills", async (req: Request, res: Response) => {
    try {
      const data = await loadDB();
      res.json(data.skills || []);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // GET Certifications
  app.get("/api/certifications", async (req: Request, res: Response) => {
    try {
      const data = await loadDB();
      res.json(data.certifications || []);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // GET Projects
  app.get("/api/projects", async (req: Request, res: Response) => {
    try {
      const data = await loadDB();
      res.json(data.projects || []);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // POST Submit Contact Form
  app.post("/api/contacts", async (req: Request, res: Response) => {
    try {
      const ip = req.ip || "unknown";
      const hit = contactHits.get(ip);
      if (hit && Date.now() - hit.first <= CONTACT_WINDOW_MS && hit.count >= CONTACT_MAX) {
        res.status(429).json({ error: "Terlalu banyak pesan. Coba lagi nanti." });
        return;
      }

      const { name, email, message } = req.body || {};
      if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
        res.status(400).json({ error: "Name, email, and message are required" });
        return;
      }
      const cleanName = name.trim();
      const cleanEmail = email.trim();
      const cleanMessage = message.trim();
      if (!cleanName || !cleanEmail || !cleanMessage) {
        res.status(400).json({ error: "Name, email, and message are required" });
        return;
      }
      if (cleanName.length > 100 || cleanEmail.length > 254 || cleanMessage.length > 5000 || !EMAIL_RE.test(cleanEmail)) {
        res.status(400).json({ error: "Data tidak valid (cek format email dan panjang pesan)" });
        return;
      }
      if (!hit || Date.now() - hit.first > CONTACT_WINDOW_MS) contactHits.set(ip, { count: 1, first: Date.now() });
      else hit.count++;

      const data = await loadDB();
      const newContact = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage,
        createdAt: new Date().toISOString(),
      };
      data.contacts.push(newContact);
      await saveDB(data);
      res.status(201).json({ success: true, message: "Message submitted successfully" });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // ---------------- AUTHENTICATION ENDPOINTS ----------------

  // POST Login Admin
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body || {};
      if (typeof email !== "string" || typeof password !== "string" || !email || !password || email.length > 254 || password.length > 200) {
        res.status(400).json({ error: "Email and password are required" });
        return;
      }

      const key = loginKey(req, email);
      if (isLoginLocked(key)) {
        res.status(429).json({ error: "Terlalu banyak percobaan login. Coba lagi dalam 15 menit." });
        return;
      }

      const data = await loadDB();
      const user = data.users.find((u: any) => u.email.toLowerCase() === String(email).toLowerCase());
      // Compare against a dummy hash when the user doesn't exist so timing doesn't leak valid emails.
      const hash = user?.password || DUMMY_HASH;
      const isPasswordValid = await bcrypt.compare(String(password), hash);
      if (!user || !isPasswordValid) {
        recordLoginFail(key);
        res.status(401).json({ error: "Invalid credentials" });
        return;
      }
      loginFails.delete(key);
      const token = jwt.sign({ email: user.email }, JWT_SECRET, { expiresIn: TOKEN_TTL, algorithm: "HS256" });
      res.json({ token, user: { email: user.email } });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // GET current admin (used by the frontend to check a stored token is still valid)
  app.get("/api/auth/me", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const data = await loadDB();
      const user = data.users.find((u: any) => u.email === req.user?.email);
      if (!user) {
        res.status(401).json({ error: "User no longer exists" });
        return;
      }
      res.json({ user: { email: user.email } });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // ---------------- ADMIN API ENDPOINTS (JWT Required) ----------------

  // POST Profile Settings
  app.post("/api/profile", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const data = await loadDB();
      const existing = data.profileSettings["main"] || {};
      data.profileSettings["main"] = {
        ...existing,
        ...req.body,
        cvUrl: req.body.cvUrl || "",
        aboutPhotos: Array.isArray(req.body.aboutPhotos) ? req.body.aboutPhotos : existing.aboutPhotos || [],
      };
      await saveDB(data);
      res.json({ success: true, message: "Profile settings updated successfully" });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  /** Screenshot list for a project: image URLs only (CDN or /uploads), at most 12. */
  const parseGallery = (raw: unknown): string[] => {
    let list: unknown = raw;
    if (typeof raw === "string") {
      try {
        list = JSON.parse(raw);
      } catch {
        list = raw.split("\n");
      }
    }
    if (!Array.isArray(list)) return [];
    return list
      .filter((u): u is string => typeof u === "string")
      .map((u) => u.trim())
      .filter((u) => /^(https?:\/\/|\/uploads\/)/i.test(u) && u.length <= 2048)
      .slice(0, 12);
  };

  // POST Project with Multer or JSON Image Url
  app.post(
    "/api/projects",
    authenticateJWT,
    upload.single("image"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        let { title, description, demoUrl, repoUrl, skills } = req.body;

        if (typeof description === "string") {
          try {
            description = JSON.parse(description);
          } catch {
            return res.status(400).json({ error: "Invalid JSON format for description" });
          }
        }

        let parsedSkills: string[] = [];
        if (skills) {
          if (Array.isArray(skills)) {
            parsedSkills = skills;
          } else if (typeof skills === "string") {
            try {
              parsedSkills = JSON.parse(skills);
            } catch {
              parsedSkills = skills.split(",").map((s) => s.trim());
            }
          }
        }

        let imageUrl = req.body.imageUrl || "";

        if (req.file) {
          imageUrl = await storeUpload(req.file);
        }

        if (!title || !description || !imageUrl) {
          res.status(400).json({ error: "Title, description, and image are required" });
          return;
        }

        const data = await loadDB();
        const newProject = {
          id: Date.now() + "-" + Math.round(Math.random() * 1e9),
          title,
          description,
          imageUrl,
          gallery: parseGallery(req.body.gallery),
          demoUrl: demoUrl || "",
          repoUrl: repoUrl || "",
          skills: parsedSkills,
        };
        data.projects.push(newProject);
        await saveDB(data);
        res.status(201).json(newProject);
      } catch (err: any) {
        sendServerError(res, err);
      }
    }
  );

  // PUT Project
  app.put(
    "/api/projects/:id",
    authenticateJWT,
    upload.single("image"),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { id } = req.params;
        let { title, description, demoUrl, repoUrl, skills, imageUrl } = req.body;

        if (typeof description === "string") {
          try {
            description = JSON.parse(description);
          } catch {
            return res.status(400).json({ error: "Invalid JSON format for description" });
          }
        }

        let parsedSkills: string[] = [];
        if (skills) {
          if (Array.isArray(skills)) {
            parsedSkills = skills;
          } else if (typeof skills === "string") {
            try {
              parsedSkills = JSON.parse(skills);
            } catch {
              parsedSkills = skills.split(",").map((s) => s.trim());
            }
          }
        }

        if (req.file) {
          imageUrl = await storeUpload(req.file);
        }

        const data = await loadDB();
        const idx = data.projects.findIndex((p: any) => p.id === id);
        if (idx === -1) {
          res.status(404).json({ error: "Project not found" });
          return;
        }
        const updated = {
          ...data.projects[idx],
          title,
          description,
          demoUrl: demoUrl || "",
          repoUrl: repoUrl || "",
          skills: parsedSkills,
        };
        if (req.body.gallery !== undefined) {
          updated.gallery = parseGallery(req.body.gallery);
        }
        if (imageUrl) {
          updated.imageUrl = imageUrl;
        }
        data.projects[idx] = updated;
        await saveDB(data);
        res.json(updated);
      } catch (err: any) {
        sendServerError(res, err);
      }
    }
  );

  // DELETE Project
  app.delete("/api/projects/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = await loadDB();
      data.projects = data.projects.filter((p: any) => p.id !== id);
      await saveDB(data);
      res.json({ success: true, message: "Project deleted successfully" });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // CRUD Skills
  app.post("/api/skills", authenticateJWT, upload.single("image"), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { name, category } = req.body;
      let iconUrl = req.body.iconUrl || null;
      if (req.file) {
        iconUrl = await storeUpload(req.file);
      }
      if (!name || !category) {
        res.status(400).json({ error: "Name and category are required" });
        return;
      }
      const data = await loadDB();
      const newSkill = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        name,
        category,
        iconUrl: iconUrl || null,
      };
      data.skills.push(newSkill);
      await saveDB(data);
      res.status(201).json(newSkill);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.put("/api/skills/:id", authenticateJWT, upload.single("image"), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { name, category } = req.body;
      let iconUrl = req.body.iconUrl || null;
      if (req.file) {
        iconUrl = await storeUpload(req.file);
      }
      const data = await loadDB();
      const idx = data.skills.findIndex((s: any) => s.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Skill not found" });
        return;
      }
      data.skills[idx] = { ...data.skills[idx], id, name, category, iconUrl: iconUrl || null };
      await saveDB(data);
      res.json(data.skills[idx]);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.delete("/api/skills/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = await loadDB();
      data.skills = data.skills.filter((s: any) => s.id !== id);
      await saveDB(data);
      res.json({ success: true, message: "Skill deleted successfully" });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // CRUD Educations
  // GPA is free text such as "3.85 / 4.00"; keep it short and drop it when blank.
  const cleanGpa = (v: unknown) => {
    const s = typeof v === "string" ? v.trim().slice(0, 20) : "";
    return s || undefined;
  };

  app.post("/api/educations", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { institution, degree, startYear, endYear, gpa } = req.body;
      if (!institution || !degree || !startYear) {
        res.status(400).json({ error: "Institution, degree, and startYear are required" });
        return;
      }
      const data = await loadDB();
      const newEdu = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        institution,
        degree,
        startYear: Number(startYear),
        endYear: endYear ? Number(endYear) : null,
        gpa: cleanGpa(gpa),
      };
      data.educations.push(newEdu);
      await saveDB(data);
      res.status(201).json(newEdu);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.put("/api/educations/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { institution, degree, startYear, endYear, gpa } = req.body;
      const data = await loadDB();
      const idx = data.educations.findIndex((e: any) => e.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Education not found" });
        return;
      }
      data.educations[idx] = {
        ...data.educations[idx],
        id,
        institution,
        degree,
        startYear: Number(startYear),
        endYear: endYear ? Number(endYear) : null,
        gpa: cleanGpa(gpa),
      };
      await saveDB(data);
      res.json(data.educations[idx]);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.delete("/api/educations/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = await loadDB();
      data.educations = data.educations.filter((e: any) => e.id !== id);
      await saveDB(data);
      res.json({ success: true, message: "Education deleted successfully" });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // CRUD Experiences
  app.post("/api/experiences", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { company, role, description, startDate, endDate, imageUrl } = req.body;
      if (!company || !role || !description || !startDate) {
        res.status(400).json({ error: "Company, role, description, and startDate are required" });
        return;
      }
      const data = await loadDB();
      const newExp = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        company,
        role,
        description,
        startDate,
        endDate: endDate || null,
        imageUrl: imageUrl || "",
      };
      data.experiences.push(newExp);
      await saveDB(data);
      res.status(201).json(newExp);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.put("/api/experiences/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { company, role, description, startDate, endDate, imageUrl } = req.body;
      const data = await loadDB();
      const idx = data.experiences.findIndex((e: any) => e.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Experience not found" });
        return;
      }
      data.experiences[idx] = {
        ...data.experiences[idx],
        id,
        company,
        role,
        description,
        startDate,
        endDate: endDate || null,
        imageUrl: imageUrl || "",
      };
      await saveDB(data);
      res.json(data.experiences[idx]);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.delete("/api/experiences/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = await loadDB();
      data.experiences = data.experiences.filter((e: any) => e.id !== id);
      await saveDB(data);
      res.json({ success: true, message: "Experience deleted successfully" });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // CRUD Certifications
  // Certificate, bootcamp/training, or competition/award; anything else = certificate.
  const certCategory = (v: unknown) => (v === "bootcamp" || v === "competition" ? v : "certification");
  app.post("/api/certifications", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { title, issuer, credentialUrl, credentialId, featured, imageUrl, issuedAt, category } = req.body;
      if (!title || !issuer) {
        res.status(400).json({ error: "Title and issuer are required" });
        return;
      }
      const data = await loadDB();
      const newCert = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        title,
        issuer,
        credentialUrl: credentialUrl || "",
        credentialId: credentialId || "",
        featured: !!featured,
        imageUrl: imageUrl || "",
        issuedAt: issuedAt || "",
        category: certCategory(category),
      };
      data.certifications.push(newCert);
      await saveDB(data);
      res.status(201).json(newCert);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.put("/api/certifications/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { title, issuer, credentialUrl, credentialId, featured, imageUrl, issuedAt, category } = req.body;
      const data = await loadDB();
      const idx = data.certifications.findIndex((c: any) => c.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Certification not found" });
        return;
      }
      data.certifications[idx] = { ...data.certifications[idx], id, title, issuer, credentialUrl: credentialUrl || "", credentialId: credentialId || "", featured: !!featured, imageUrl: imageUrl || "", issuedAt: issuedAt || "", category: certCategory(category) };
      await saveDB(data);
      res.json(data.certifications[idx]);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.delete("/api/certifications/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = await loadDB();
      data.certifications = data.certifications.filter((c: any) => c.id !== id);
      await saveDB(data);
      res.json({ success: true, message: "Certification deleted successfully" });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // GET Messages (Inbox)
  app.get("/api/contacts", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const data = await loadDB();
      res.json(data.contacts || []);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // DELETE Message
  app.delete("/api/contacts/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = await loadDB();
      data.contacts = data.contacts.filter((c: any) => c.id !== id);
      await saveDB(data);
      res.json({ success: true, message: "Message deleted successfully" });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // ---------------- CUSTOM SECTIONS (dynamic CMS sections) ----------------

  const slugify = (v: string) =>
    String(v || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  const ml = (v: any) => ({ id: v?.id || "", en: v?.en || "" });

  const pickSectionFields = (body: any) => {
    const out: any = {};
    for (const key of ["navLabel", "title", "subtitle"]) {
      if (body[key] !== undefined) out[key] = ml(body[key]);
    }
    if (body.icon !== undefined) out.icon = body.icon || "";
    if (body.mode !== undefined) out.mode = body.mode === "text" ? "text" : "items";
    if (body.text !== undefined) {
      out.text = {
        body: ml(body.text?.body),
        imageUrl: body.text?.imageUrl || "",
        linkUrl: body.text?.linkUrl || "",
        linkLabel: ml(body.text?.linkLabel),
      };
    }
    if (Array.isArray(body.items)) {
      out.items = body.items.map((it: any) => ({
        id: it.id || Date.now() + "-" + Math.round(Math.random() * 1e9),
        title: ml(it.title),
        subtitle: ml(it.subtitle),
        description: ml(it.description),
        icon: it.icon || "",
        imageUrl: it.imageUrl || "",
        linkUrl: it.linkUrl || "",
      }));
    }
    return out;
  };

  app.get("/api/custom-sections", async (req: Request, res: Response) => {
    try {
      const data = await loadDB();
      res.json(data.customSections || []);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.post("/api/custom-sections", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const fields = pickSectionFields(req.body);
      if (!fields.title?.id && !fields.title?.en) {
        res.status(400).json({ error: "Title is required" });
        return;
      }
      const data = await loadDB();
      let slug = slugify(req.body.slug || fields.title.en || fields.title.id) || "section";
      const builtIn = ["home", "about", "education", "resume", "projects", "skills", "certifications", "contact"];
      while (builtIn.includes(slug) || data.customSections.some((c: any) => c.slug === slug)) slug += "-1";
      const maxOrder = data.customSections.reduce((m: number, c: any) => Math.max(m, c.order ?? 0), -1);
      const section = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        slug,
        navLabel: { id: "", en: "" },
        subtitle: { id: "", en: "" },
        icon: "",
        mode: "items",
        items: [],
        text: { body: { id: "", en: "" }, imageUrl: "", linkUrl: "", linkLabel: { id: "", en: "" } },
        ...fields,
        isVisible: req.body.isVisible !== false,
        order: maxOrder + 1,
      };
      data.customSections.push(section);
      await saveDB(data);
      res.status(201).json(section);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.put("/api/custom-sections/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = await loadDB();
      const idx = data.customSections.findIndex((c: any) => c.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Section not found" });
        return;
      }
      const updated = { ...data.customSections[idx], ...pickSectionFields(req.body) };
      if (req.body.slug) {
        const slug = slugify(req.body.slug);
        if (slug && !data.customSections.some((c: any) => c.slug === slug && c.id !== id)) updated.slug = slug;
      }
      data.customSections[idx] = updated;
      await saveDB(data);
      res.json(updated);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  app.delete("/api/custom-sections/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = await loadDB();
      data.customSections = data.customSections.filter((c: any) => c.id !== id);
      await saveDB(data);
      res.json({ success: true });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // ---------------- VISIBILITY & ORDER (shared by all collections) ----------------

  const META_COLLECTIONS = ["projects", "skills", "experiences", "educations", "certifications", "customSections"];

  // PUT new order for a collection: { ids: string[] }
  app.put("/api/meta/:collection/order", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { collection } = req.params;
      const ids: string[] = Array.isArray(req.body.ids) ? req.body.ids : [];
      if (!META_COLLECTIONS.includes(collection)) {
        res.status(400).json({ error: "Unknown collection" });
        return;
      }
      const data: any = await loadDB();
      for (const item of data[collection] || []) {
        const pos = ids.indexOf(item.id);
        item.order = pos === -1 ? ids.length + (item.order ?? 0) : pos;
      }
      await saveDB(data);
      res.json({ success: true });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // PATCH visibility of one item: { isVisible: boolean }
  app.patch("/api/meta/:collection/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { collection, id } = req.params;
      if (!META_COLLECTIONS.includes(collection)) {
        res.status(400).json({ error: "Unknown collection" });
        return;
      }
      const data: any = await loadDB();
      const item = (data[collection] || []).find((x: any) => x.id === id);
      if (!item) {
        res.status(404).json({ error: "Item not found" });
        return;
      }
      if (typeof req.body.isVisible === "boolean") item.isVisible = req.body.isVisible;
      await saveDB(data);
      res.json(item);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // ---------------- GENERIC IMAGE UPLOAD ----------------

  app.post("/api/upload", authenticateJWT, upload.single("image"), async (req: AuthenticatedRequest, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: "No image uploaded" });
      return;
    }
    try {
      res.status(201).json({ imageUrl: await storeUpload(req.file) });
    } catch (err: any) {
      console.error("Upload failed:", err.message);
      res.status(502).json({ error: err.message || "Gagal mengunggah gambar" });
    }
  });

  // API errors thrown outside the handlers (bad JSON, too-large body, rejected upload)
  // get a short JSON answer instead of Express's default page with a stack trace.
  app.use("/api", (err: any, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(err);
    if (err instanceof multer.MulterError) {
      res.status(400).json({ error: err.code === "LIMIT_FILE_SIZE" ? "Ukuran file maksimal 5MB" : "Upload tidak valid" });
    } else if (err?.type === "entity.too.large") {
      res.status(413).json({ error: "Data terlalu besar" });
    } else if (err?.type === "entity.parse.failed") {
      res.status(400).json({ error: "Format data tidak valid" });
    } else if (err instanceof Error && err.message.startsWith("Hanya file gambar")) {
      res.status(400).json({ error: err.message });
    } else {
      sendServerError(res, err);
    }
  });

  // ---------------- VITE MIDDLEWARE SETUP ----------------

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log("\n=================================================================");
    console.log(" ✅  PORTFOLIO WEB & ADMIN CMS SERVER BERHASIL DIJALANKAN! ✅ ");
    console.log("=================================================================");
    console.log(` ➜  Buka Web App di Browser : http://localhost:${PORT}`);
    console.log(` ➜  Buka Panel Admin CMS  : http://localhost:${PORT}/xadmin`);
    console.log(` ➜  Database Penyimpanan    : MySQL (${DB_NAME})`);
    console.log("-----------------------------------------------------------------");
    console.log(" [INFO] PENTING: Terminal memang AKAN DIAM DI SINI (menunggu");
    console.log("        koneksi browser). ITU NORMAL & ARTINYA SERVER BERHASIL!");
    console.log("        Jangan ditutup/dibatalkan jika ingin membuka webnya.");
    console.log("=================================================================\n");
  });
}

// Helper function to seed data if collections/files are empty
async function seedDatabaseIfEmpty() {
  try {
    const data = await loadDB();
    let modified = false;

    // 1. Seed default user if empty
    // The first admin comes from ADMIN_EMAIL / ADMIN_PASSWORD in .env (never hardcoded).
    if (data.users.length === 0) {
      const email = process.env.ADMIN_EMAIL;
      const password = process.env.ADMIN_PASSWORD;
      if (email && password && password.length >= 8) {
        data.users.push({ id: "admin_1", email, password: await bcrypt.hash(password, 12) });
        console.log(`Created admin account for ${email}.`);
        modified = true;
      } else {
        console.warn("No admin account yet: set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in .env and restart.");
      }
    }

    // 2. Seed default profile settings if empty
    if (!data.profileSettings["main"]) {
      data.profileSettings["main"] = {
        heroTitle: {
          id: "Halo, Saya Amel 🚀",
          en: "Hello, I am Amel 🚀",
        },
        heroSubtitle: {
          id: "Full-Stack Web Developer & Frontend Specialist",
          en: "Full-Stack Web Developer & Frontend Specialist",
        },
        aboutMe: {
          id: "Saya adalah seorang Software Engineer yang berfokus pada pembuatan website modern berkualitas tinggi. Dengan keahlian mendalam di React, Node.js, dan Firebase, saya membangun sistem yang cepat, aman, dan responsif sesuai kebutuhan industri.",
          en: "I am a Software Engineer focused on crafting high-quality, modern web applications. With in-depth expertise in React, Node.js, and Firebase, I build fast, secure, and responsive systems customized for industry needs.",
        },
        cvUrl: "https://example.com/amel-resume.pdf",
      };
      console.log("Seeded default profile settings.");
      modified = true;
    }

    // 3. Seed default skills if empty
    if (data.skills.length === 0) {
      const defaultSkills = [
        { name: "React.js", category: "Frontend", iconUrl: null },
        { name: "Tailwind CSS", category: "Frontend", iconUrl: null },
        { name: "TypeScript", category: "Frontend", iconUrl: null },
        { name: "Node.js", category: "Backend", iconUrl: null },
        { name: "Express.js", category: "Backend", iconUrl: null },
        { name: "MySQL", category: "Backend", iconUrl: null },
        { name: "Git & GitHub", category: "Tools", iconUrl: null },
        { name: "VS Code", category: "Tools", iconUrl: null },
      ];
      for (const sk of defaultSkills) {
        data.skills.push({
          id: Date.now() + "-" + Math.round(Math.random() * 1e9),
          ...sk,
        });
      }
      console.log("Seeded default skills.");
      modified = true;
    }

    // 4. Seed default experiences if empty
    if (data.experiences.length === 0) {
      data.experiences.push({
        id: "exp_1",
        company: "TechInovasi Digital",
        role: "Lead Frontend Engineer",
        startDate: "2024-01-15",
        endDate: null,
        description: {
          id: "Memimpin tim beranggotakan 4 orang untuk mengembangkan aplikasi web enterprise responsif berbasis React dan Redux Toolkit. Mengoptimalkan performa loading page hingga 45%.",
          en: "Led a 4-person frontend team to build responsive enterprise web applications using React and Redux Toolkit. Optimized loading speed and performance by up to 45%.",
        },
      });
      data.experiences.push({
        id: "exp_2",
        company: "Solusi Software Nusantara",
        role: "Junior Web Developer",
        startDate: "2022-06-01",
        endDate: "2023-12-31",
        description: {
          id: "Membangun API menggunakan Node.js dan Express, mengintegrasikan autentikasi JWT, dan memelihara modul frontend e-commerce menggunakan Tailwind CSS.",
          en: "Built backend APIs using Node.js and Express, integrated secure JWT authentication, and maintained dynamic e-commerce frontend modules styled with Tailwind CSS.",
        },
      });
      console.log("Seeded default experiences.");
      modified = true;
    }

    // 5. Seed default educations if empty
    if (data.educations.length === 0) {
      data.educations.push({
        id: "edu_1",
        institution: "Universitas Bina Nusantara",
        degree: "Sarjana Komputer (S.Kom) - Teknik Informatika",
        startYear: 2018,
        endYear: 2022,
      });
      console.log("Seeded default educations.");
      modified = true;
    }

    // 6. Seed default certifications if empty
    if (data.certifications.length === 0) {
      data.certifications.push({
        id: "cert_1",
        title: "Google UX Design Professional Certificate",
        issuer: "Coursera",
        credentialUrl: "https://coursera.org/verify/example-ux",
      });
      data.certifications.push({
        id: "cert_2",
        title: "AWS Certified Developer - Associate",
        issuer: "Amazon Web Services (AWS)",
        credentialUrl: "https://aws.amazon.com/verification",
      });
      console.log("Seeded default certifications.");
      modified = true;
    }

    // 7. Seed default projects if empty
    if (data.projects.length === 0) {
      data.projects.push({
        id: "proj_1",
        title: "E-Commerce Premium AmelShop",
        imageUrl: "https://images.unsplash.com/photo-1557821552-17105176677c?w=800&auto=format&fit=crop&q=60",
        demoUrl: "https://example-shop.com",
        repoUrl: "https://github.com/amel/shop-premium",
        description: {
          id: "Platform belanja online mewah yang mendukung katalog dinamis, keranjang belanja interaktif, pembayaran multipihak, dan pelacakan pesanan real-time.",
          en: "A premium online shopping platform featuring a dynamic product catalog, interactive cart management, payment integration, and real-time order tracking.",
        },
        skills: ["React.js", "Tailwind CSS", "Node.js", "MySQL"],
      });

      data.projects.push({
        id: "proj_2",
        title: "Sistem Manajemen Rumah Sakit",
        imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=60",
        demoUrl: "",
        repoUrl: "https://github.com/amel/hospital-cms",
        description: {
          id: "Aplikasi portal administrasi rumah sakit untuk pencatatan pasien, penjadwalan janji dokter, manajemen resep, dan laporan statistik internal.",
          en: "A hospital administration portal for patient onboarding, scheduling doctor appointments, digital prescription logs, and reporting analytics dashboards.",
        },
        skills: ["React.js", "TypeScript", "Express.js", "MySQL"],
      });
      console.log("Seeded default projects.");
      modified = true;
    }

    if (modified) {
      await saveDB(data);
    }
  } catch (err) {
    console.error("Error during database seeding:", err);
  }
}

startServer();
