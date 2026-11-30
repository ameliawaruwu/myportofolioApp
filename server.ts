/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import { createServer as createViteServer } from "vite";

// Define extend interface for Request to store user from JWT
interface AuthenticatedRequest extends Request {
  user?: {
    email: string;
  };
}

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "default_jwt_secret_amel_portfolio";

// Local JSON Database Helper
interface DBData {
  users: Array<any>;
  profileSettings: Record<string, any>;
  skills: Array<any>;
  experiences: Array<any>;
  educations: Array<any>;
  certifications: Array<any>;
  projects: Array<any>;
  contacts: Array<any>;
}

const dbFilePath = path.join(process.cwd(), "data", "database.json");

function loadLocalDB(): DBData {
  if (!fs.existsSync(path.dirname(dbFilePath))) {
    fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  }
  if (!fs.existsSync(dbFilePath)) {
    const initialData: DBData = {
      users: [],
      profileSettings: {},
      skills: [],
      experiences: [],
      educations: [],
      certifications: [],
      projects: [],
      contacts: [],
    };
    fs.writeFileSync(dbFilePath, JSON.stringify(initialData, null, 2), "utf8");
    return initialData;
  }
  try {
    return JSON.parse(fs.readFileSync(dbFilePath, "utf8"));
  } catch {
    return {
      users: [],
      profileSettings: {},
      skills: [],
      experiences: [],
      educations: [],
      certifications: [],
      projects: [],
      contacts: [],
    };
  }
}

function saveLocalDB(data: DBData) {
  if (!fs.existsSync(path.dirname(dbFilePath))) {
    fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  }
  fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2), "utf8");
}

// Set up Multer for local file storage (uploads)
const uploadDir = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/") || file.originalname.endsWith(".svg") || file.mimetype.includes("svg")) {
      cb(null, true);
    } else {
      cb(new Error("Only images and SVGs are allowed"));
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

  const token = authHeader.split(" ")[1];
  if (!token) {
    res.status(401).json({ error: "Bearer token required" });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { email: string };
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired token" });
  }
};

async function startServer() {
  const app = express();

  // Basic Middleware
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Static directory for uploaded files
  app.use("/uploads", express.static(uploadDir));

  // Seed Default Data if empty
  await seedDatabaseIfEmpty();

  // ---------------- PUBLIC API ENDPOINTS ----------------

  // GET Profile Settings
  app.get("/api/profile", async (req: Request, res: Response) => {
    try {
      const data = loadLocalDB();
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
        contactLinkedin: "https://linkedin.com",
        contactWhatsapp: "https://wa.me/6281234567890",
        contactGithub: "https://github.com",
        contactInstagram: "https://instagram.com",
        footerQuote: {
          id: "Berkomitmen pada arsitektur bersih berkinerja tinggi",
          en: "Dedicated to high-performance clean architecture",
        },
      };
      res.json(fallback);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET Educations
  app.get("/api/educations", async (req: Request, res: Response) => {
    try {
      const data = loadLocalDB();
      res.json(data.educations || []);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET Experiences
  app.get("/api/experiences", async (req: Request, res: Response) => {
    try {
      const data = loadLocalDB();
      res.json(data.experiences || []);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET Skills
  app.get("/api/skills", async (req: Request, res: Response) => {
    try {
      const data = loadLocalDB();
      res.json(data.skills || []);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET Certifications
  app.get("/api/certifications", async (req: Request, res: Response) => {
    try {
      const data = loadLocalDB();
      res.json(data.certifications || []);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET Projects
  app.get("/api/projects", async (req: Request, res: Response) => {
    try {
      const data = loadLocalDB();
      res.json(data.projects || []);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST Submit Contact Form
  app.post("/api/contacts", async (req: Request, res: Response) => {
    try {
      const { name, email, message } = req.body;
      if (!name || !email || !message) {
        res.status(400).json({ error: "Name, email, and message are required" });
        return;
      }

      const data = loadLocalDB();
      const newContact = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        name,
        email,
        message,
        createdAt: new Date().toISOString(),
      };
      data.contacts.push(newContact);
      saveLocalDB(data);
      res.status(201).json({ success: true, message: "Message submitted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ---------------- AUTHENTICATION ENDPOINTS ----------------

  // POST Login Admin
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: "Email and password are required" });
        return;
      }

      const data = loadLocalDB();
      const user = data.users.find((u: any) => u.email === email);
      if (!user) {
        res.status(401).json({ error: "Invalid credentials" });
        return;
      }
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        res.status(401).json({ error: "Invalid credentials" });
        return;
      }
      const token = jwt.sign({ email: user.email }, JWT_SECRET, { expiresIn: "7d" });
      res.json({ token, user: { email: user.email } });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ---------------- ADMIN API ENDPOINTS (JWT Required) ----------------

  // POST Profile Settings
  app.post("/api/profile", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const data = loadLocalDB();
      const existing = data.profileSettings["main"] || {};
      data.profileSettings["main"] = {
        ...existing,
        ...req.body,
        cvUrl: req.body.cvUrl || "",
        aboutPhotos: Array.isArray(req.body.aboutPhotos) ? req.body.aboutPhotos : existing.aboutPhotos || [],
      };
      saveLocalDB(data);
      res.json({ success: true, message: "Profile settings updated successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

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
          imageUrl = `/uploads/${req.file.filename}`;
        }

        if (!title || !description || !imageUrl) {
          res.status(400).json({ error: "Title, description, and image are required" });
          return;
        }

        const data = loadLocalDB();
        const newProject = {
          id: Date.now() + "-" + Math.round(Math.random() * 1e9),
          title,
          description,
          imageUrl,
          demoUrl: demoUrl || "",
          repoUrl: repoUrl || "",
          skills: parsedSkills,
        };
        data.projects.push(newProject);
        saveLocalDB(data);
        res.status(201).json(newProject);
      } catch (err: any) {
        res.status(500).json({ error: err.message });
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
          imageUrl = `/uploads/${req.file.filename}`;
        }

        const data = loadLocalDB();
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
        if (imageUrl) {
          updated.imageUrl = imageUrl;
        }
        data.projects[idx] = updated;
        saveLocalDB(data);
        res.json(updated);
      } catch (err: any) {
        res.status(500).json({ error: err.message });
      }
    }
  );

  // DELETE Project
  app.delete("/api/projects/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = loadLocalDB();
      data.projects = data.projects.filter((p: any) => p.id === id);
      saveLocalDB(data);
      res.json({ success: true, message: "Project deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // CRUD Skills
  app.post("/api/skills", authenticateJWT, upload.single("image"), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { name, category } = req.body;
      let iconUrl = req.body.iconUrl || null;
      if (req.file) {
        iconUrl = `/uploads/${req.file.filename}`;
      }
      if (!name || !category) {
        res.status(400).json({ error: "Name and category are required" });
        return;
      }
      const data = loadLocalDB();
      const newSkill = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        name,
        category,
        iconUrl: iconUrl || null,
      };
      data.skills.push(newSkill);
      saveLocalDB(data);
      res.status(201).json(newSkill);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/skills/:id", authenticateJWT, upload.single("image"), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { name, category } = req.body;
      let iconUrl = req.body.iconUrl || null;
      if (req.file) {
        iconUrl = `/uploads/${req.file.filename}`;
      }
      const data = loadLocalDB();
      const idx = data.skills.findIndex((s: any) => s.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Skill not found" });
        return;
      }
      data.skills[idx] = { ...data.skills[idx], id, name, category, iconUrl: iconUrl || null };
      saveLocalDB(data);
      res.json(data.skills[idx]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/skills/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = loadLocalDB();
      data.skills = data.skills.filter((s: any) => s.id === id);
      saveLocalDB(data);
      res.json({ success: true, message: "Skill deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // CRUD Educations
  app.post("/api/educations", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { institution, degree, startYear, endYear } = req.body;
      if (!institution || !degree || !startYear) {
        res.status(400).json({ error: "Institution, degree, and startYear are required" });
        return;
      }
      const data = loadLocalDB();
      const newEdu = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        institution,
        degree,
        startYear: Number(startYear),
        endYear: endYear ? Number(endYear) : null,
      };
      data.educations.push(newEdu);
      saveLocalDB(data);
      res.status(201).json(newEdu);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/educations/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { institution, degree, startYear, endYear } = req.body;
      const data = loadLocalDB();
      const idx = data.educations.findIndex((e: any) => e.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Education not found" });
        return;
      }
      data.educations[idx] = {
        id,
        institution,
        degree,
        startYear: Number(startYear),
        endYear: endYear ? Number(endYear) : null,
      };
      saveLocalDB(data);
      res.json(data.educations[idx]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/educations/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = loadLocalDB();
      data.educations = data.educations.filter((e: any) => e.id === id);
      saveLocalDB(data);
      res.json({ success: true, message: "Education deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // CRUD Experiences
  app.post("/api/experiences", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { company, role, description, startDate, endDate } = req.body;
      if (!company || !role || !description || !startDate) {
        res.status(400).json({ error: "Company, role, description, and startDate are required" });
        return;
      }
      const data = loadLocalDB();
      const newExp = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        company,
        role,
        description,
        startDate,
        endDate: endDate || null,
      };
      data.experiences.push(newExp);
      saveLocalDB(data);
      res.status(201).json(newExp);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/experiences/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { company, role, description, startDate, endDate } = req.body;
      const data = loadLocalDB();
      const idx = data.experiences.findIndex((e: any) => e.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Experience not found" });
        return;
      }
      data.experiences[idx] = {
        id,
        company,
        role,
        description,
        startDate,
        endDate: endDate || null,
      };
      saveLocalDB(data);
      res.json(data.experiences[idx]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/experiences/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = loadLocalDB();
      data.experiences = data.experiences.filter((e: any) => e.id === id);
      saveLocalDB(data);
      res.json({ success: true, message: "Experience deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // CRUD Certifications
  app.post("/api/certifications", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { title, issuer, credentialUrl } = req.body;
      if (!title || !issuer) {
        res.status(400).json({ error: "Title and issuer are required" });
        return;
      }
      const data = loadLocalDB();
      const newCert = {
        id: Date.now() + "-" + Math.round(Math.random() * 1e9),
        title,
        issuer,
        credentialUrl: credentialUrl || "",
      };
      data.certifications.push(newCert);
      saveLocalDB(data);
      res.status(201).json(newCert);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/certifications/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { title, issuer, credentialUrl } = req.body;
      const data = loadLocalDB();
      const idx = data.certifications.findIndex((c: any) => c.id === id);
      if (idx === -1) {
        res.status(404).json({ error: "Certification not found" });
        return;
      }
      data.certifications[idx] = { id, title, issuer, credentialUrl: credentialUrl || "" };
      saveLocalDB(data);
      res.json(data.certifications[idx]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/certifications/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = loadLocalDB();
      data.certifications = data.certifications.filter((c: any) => c.id === id);
      saveLocalDB(data);
      res.json({ success: true, message: "Certification deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET Messages (Inbox)
  app.get("/api/contacts", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const data = loadLocalDB();
      res.json(data.contacts || []);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // DELETE Message
  app.delete("/api/contacts/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = loadLocalDB();
      data.contacts = data.contacts.filter((c: any) => c.id === id);
      saveLocalDB(data);
      res.json({ success: true, message: "Message deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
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
    console.log(" ➜  Buka Web App di Browser : http://localhost:3000");
    console.log(" ➜  Buka Panel Admin CMS  : http://localhost:3000/admin");
    console.log(" ➜  Database Penyimpanan    : data/database.json");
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
    const data = loadLocalDB();
    let modified = false;

    // 1. Seed default user if empty
    if (data.users.length === 0) {
      const hashedPassword = await bcrypt.hash("amelia123", 10);
      data.users.push({
        id: "admin_1",
        email: "ameliawaruwu50@gmail.com",
        password: hashedPassword,
      });
      console.log("Seeded default admin user: ameliawaruwu50@gmail.com / amelia123");
      modified = true;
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
        { name: "Local JSON DB", category: "Backend", iconUrl: null },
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
        skills: ["React.js", "Tailwind CSS", "Node.js", "Local JSON DB"],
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
        skills: ["React.js", "TypeScript", "Express.js", "Local JSON DB"],
      });
      console.log("Seeded default projects.");
      modified = true;
    }

    if (modified) {
      saveLocalDB(data);
    }
  } catch (err) {
    console.error("Error during database seeding:", err);
  }
}

startServer();
