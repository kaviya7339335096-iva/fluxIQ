import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "flux-iq-super-secret-key-123";

// Mock Database
const users: any[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Routes
  app.post("/api/register", async (req, res) => {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = {
        id: Date.now().toString(),
        fullName,
        email,
        password: hashedPassword,
        createdAt: new Date()
      };
      users.push(newUser);

      const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: "1d" });
      
      const { password: _, ...userWithoutPassword } = newUser;
      res.status(201).json({ user: userWithoutPassword, token });
    } catch (error) {
      res.status(500).json({ error: "Server error during registration" });
    }
  });

  app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    try {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "1d" });
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      res.status(500).json({ error: "Server error during login" });
    }
  });

  // Mock Data
  const dashboardData = {
    demandTrendData: [
      { name: '2022', python: 5000, ai_ml: 2000, c: 4000, cloud: 2500, jquery: 3000 },
      { name: '2023', python: 7000, ai_ml: 5000, c: 3400, cloud: 4850, jquery: 2100 },
      { name: '2024', python: 9000, ai_ml: 8000, c: 2800, cloud: 7200, jquery: 1200 },
    ],
    courses: [
      {
        name: "Machine Learning",
        demand: { "2022": 2000, "2023": 4500, "2024": 8000 },
        weightage: 9.5,
        avg_salary: "₹12L - ₹25L",
        growth: "High"
      },
      {
        name: "Cloud Computing",
        demand: { "2022": 2500, "2023": 5000, "2024": 7200 },
        weightage: 9.0,
        avg_salary: "₹10L - ₹22L",
        growth: "High"
      },
      {
        name: "C Programming",
        demand: { "2022": 4000, "2023": 3500, "2024": 2800 },
        weightage: 6.0,
        avg_salary: "₹4L - ₹8L",
        growth: "Declining"
      }
    ],
    obsolescenceData: [
      { name: 'Machine Learning', current: 80, past: 20, growth: 300 },
      { name: 'Data Science', current: 70, past: 30, growth: 133 },
      { name: 'C Programming', current: 28, past: 40, growth: -30 },
      { name: 'jQuery', current: 12, past: 30, growth: -60 },
    ],
    comparisonData: [
      { name: 'Python', curriculum: 85, market: 90 },
      { name: 'Machine Learning', curriculum: 20, market: 80 },
      { name: 'Data Science', curriculum: 45, market: 70 },
      { name: 'Cloud Computing', curriculum: 30, market: 72 },
      { name: 'jQuery', curriculum: 90, market: 12 },
    ],
    heatmapData: [
      { skill: 'Machine Learning', demand: 'High', coverage: 'Low', status: 'critical' },
      { skill: 'Cloud Computing', demand: 'High', coverage: 'Medium', status: 'at-risk' },
      { skill: 'Data Science', demand: 'Medium', coverage: 'High', status: 'balanced' },
      { skill: 'jQuery', demand: 'Low', coverage: 'High', status: 'over-taught' },
    ],
    emergingSkills: [
      { name: 'Generative AI', growth: '+1200%', type: 'High Opportunity' },
      { name: 'Prompt Engineering', growth: '+450%', type: 'High Opportunity' },
      { name: 'LLM Ops', growth: '+320%', type: 'High Opportunity' },
    ],
    obsoleteSkills: [
      { name: 'jQuery', growth: '-60%', type: 'Outdated' },
      { name: 'Flash', growth: '-100%', type: 'Obsolete' },
      { name: 'SVN', growth: '-60%', type: 'Declining' },
    ],
    kpis: {
      relevanceScore: "58/100",
      avgSkillGap: "42%",
      fastestTrend: "GenAI"
    }
  };

  // API Routes
  app.get("/api/dashboard-data", (req, res) => {
    res.json(dashboardData);
  });

  app.get("/api/news", async (req, res) => {
    const apiKey = process.env.NEWS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Newsletter API key not configured" });
    }

    try {
      const response = await fetch(
        `https://newsapi.org/v2/top-headlines?sources=techcrunch&apiKey=${apiKey}`
      );
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("News proxy error:", error);
      res.status(500).json({ error: "Failed to fetch news from secondary source" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
