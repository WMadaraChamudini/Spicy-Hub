import "dotenv/config";
import express from "express";
import session from "express-session";
import connectSqlite3 from "connect-sqlite3";
import bcrypt from "bcryptjs";
import helmet from "helmet";
import multer from "multer";
import rateLimit from "express-rate-limit";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import db from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 4000);
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) throw new Error("Set SESSION_SECRET in server/.env before starting the server.");
const SQLiteStore = connectSqlite3(session);
const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(uploadDir));
app.use(session({
  store: new SQLiteStore({ db: "sessions.sqlite", dir: path.join(__dirname, "data") }),
  name: "spicyhub.sid",
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false });
const requireAuth = (req, res, next) => req.session.user ? next() : res.status(401).json({ error: "Please log in to continue." });
const requireAdmin = (req, res, next) => {
  if (req.session.user?.role === "admin") return next();
  return res.status(403).json({ error: "Admin access required." });
};
const safeUser = u => ({ id:u.id, name:u.name, email:u.email, role:u.role });

app.get("/api/health", (_req,res) => res.json({ status:"ok", app:"Spicy Hub" }));
app.get("/api/auth/me", (req,res) => res.json({ user:req.session.user || null }));

app.post("/api/auth/login", authLimiter, async (req,res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error:"Email and password are required." });
  const record = db.prepare("SELECT * FROM users WHERE email=?").get(String(email).trim().toLowerCase());
  if (!record || record.role !== "admin" || !(await bcrypt.compare(password, record.password_hash)))
    return res.status(401).json({ error:"Incorrect email or password." });
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error:"Could not start a session." });
    req.session.user = safeUser(record);
    res.json({ user:req.session.user });
  });
});

app.post("/api/auth/logout", (req,res) => req.session.destroy(() => {
  res.clearCookie("spicyhub.sid");
  res.json({ ok:true });
}));

app.get("/api/menu", (req,res) => {
  const { category, section, includeUnavailable } = req.query;
  let sql = "SELECT * FROM menu_items WHERE 1=1";
  const params = [];
  if (category) { sql += " AND category=?"; params.push(category); }
  if (section) { sql += " AND section=?"; params.push(section); }
  if (!(req.session.user?.role === "admin" && includeUnavailable === "true")) sql += " AND available=1";
  sql += " ORDER BY category, section, sort_order, id";
  res.json(db.prepare(sql).all(...params));
});

app.post("/api/menu", requireAuth, requireAdmin, (req,res) => {
  const { category, section="", name, sinhala_name="", description="", price=null, image_url="", available=true, featured=false } = req.body || {};
  if (!category || !name?.trim()) return res.status(400).json({ error:"Category and item name are required." });
  const result = db.prepare(`INSERT INTO menu_items
    (category,section,name,sinhala_name,description,price,image_url,available,featured,sort_order)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).run(
      category, section, name.trim(), sinhala_name, description,
      price === "" || price === null || price === undefined ? null : Number(price),
      image_url, available ? 1 : 0, featured ? 1 : 0,
      db.prepare("SELECT COALESCE(MAX(sort_order),0)+1 AS n FROM menu_items WHERE category=? AND section=?").get(category,section).n
    );
  res.status(201).json(db.prepare("SELECT * FROM menu_items WHERE id=?").get(result.lastInsertRowid));
});

app.patch("/api/menu/:id", requireAuth, requireAdmin, (req,res) => {
  const current = db.prepare("SELECT * FROM menu_items WHERE id=?").get(Number(req.params.id));
  if (!current) return res.status(404).json({ error:"Menu item not found." });
  const fields = ["category","section","name","sinhala_name","description","price","image_url","available","featured","sort_order"];
  const merged = { ...current, ...req.body };
  if (!merged.category || !merged.name?.trim()) return res.status(400).json({ error:"Category and item name are required." });
  db.prepare(`UPDATE menu_items SET category=@category, section=@section, name=@name,
    sinhala_name=@sinhala_name, description=@description, price=@price, image_url=@image_url,
    available=@available, featured=@featured, sort_order=@sort_order, updated_at=CURRENT_TIMESTAMP
    WHERE id=@id`).run({
      ...merged, id:current.id, name:merged.name.trim(),
      price: merged.price === "" || merged.price === null ? null : Number(merged.price),
      available: merged.available ? 1 : 0, featured: merged.featured ? 1 : 0
    });
  res.json(db.prepare("SELECT * FROM menu_items WHERE id=?").get(current.id));
});

app.delete("/api/menu/:id", requireAuth, requireAdmin, (req,res) => {
  const result = db.prepare("DELETE FROM menu_items WHERE id=?").run(Number(req.params.id));
  if (!result.changes) return res.status(404).json({ error:"Menu item not found." });
  res.json({ ok:true });
});

const storage = multer.diskStorage({
  destination: (_req,_file,cb) => cb(null, uploadDir),
  filename: (_req,file,cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`);
  }
});
const uploader = multer({
  storage, limits:{ fileSize:5*1024*1024 },
  fileFilter: (_req,file,cb) => {
    if (!["image/jpeg","image/png","image/webp"].includes(file.mimetype)) return cb(new Error("Only JPG, PNG and WebP images are allowed."));
    cb(null,true);
  }
});
app.post("/api/upload", requireAuth, requireAdmin, (req,res) => {
  uploader.single("image")(req,res,err => {
    if (err) return res.status(400).json({ error:err.message });
    if (!req.file) return res.status(400).json({ error:"Choose an image to upload." });
    res.status(201).json({ image_url:`/uploads/${req.file.filename}` });
  });
});

app.post("/api/inquiries", (req,res) => {
  const { name, phone, email="", event_date="", guest_count=null, event_type="", details="" } = req.body || {};
  if (!name?.trim() || !phone?.trim()) return res.status(400).json({ error:"Name and phone number are required." });
  const result = db.prepare(`INSERT INTO inquiries
    (name,phone,email,event_date,guest_count,event_type,details) VALUES (?,?,?,?,?,?,?)`)
    .run(name.trim(), phone.trim(), email.trim(), event_date, guest_count ? Number(guest_count) : null, event_type, details);
  res.status(201).json({ ok:true, id:result.lastInsertRowid });
});
app.get("/api/inquiries", requireAuth, requireAdmin, (_req,res) => {
  res.json(db.prepare("SELECT * FROM inquiries ORDER BY created_at DESC").all());
});
app.patch("/api/inquiries/:id", requireAuth, requireAdmin, (req,res) => {
  const { status } = req.body || {};
  if (!["new","contacted","completed"].includes(status)) return res.status(400).json({ error:"Invalid inquiry status." });
  const result = db.prepare("UPDATE inquiries SET status=? WHERE id=?").run(status, Number(req.params.id));
  if (!result.changes) return res.status(404).json({ error:"Inquiry not found." });
  res.json({ ok:true });
});

app.use((err,_req,res,_next) => {
  console.error(err);
  res.status(500).json({ error:"Something went wrong. Please try again." });
});

app.listen(PORT, () => console.log(`Spicy Hub API running at http://localhost:${PORT}`));
