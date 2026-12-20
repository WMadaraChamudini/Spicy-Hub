import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";

const dataDir = path.join(process.cwd(), "data");
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "spicyhub.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('admin','customer')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    section TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL,
    sinhala_name TEXT DEFAULT '',
    description TEXT DEFAULT '',
    price REAL DEFAULT NULL,
    image_url TEXT DEFAULT '',
    available INTEGER NOT NULL DEFAULT 1,
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT DEFAULT '',
    event_date TEXT DEFAULT '',
    guest_count INTEGER DEFAULT NULL,
    event_type TEXT DEFAULT '',
    details TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const count = db.prepare("SELECT COUNT(*) AS n FROM menu_items").get().n;
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO menu_items
    (category, section, name, sinhala_name, description, price, sort_order, featured)
    VALUES (@category, @section, @name, @sinhala_name, @description, @price, @sort_order, @featured)
  `);
  const seed = [
    // Catering menu A
    ["Catering","Menu A","Fruit Drink","පළතුරු බීම","",null],
    ["Catering","Menu A","Plain Rice","සුදු බත්","",null],
    ["Catering","Menu A","Yellow Rice","කහ බත්","",null],
    ["Catering","Menu A","Chicken Curry","කුකුල් මස් කරි","",null],
    ["Catering","Menu A","Fish Ambulthial","මාළු ඇඹුල්තියල්","",null],
    ["Catering","Menu A","Dhal Curry","පරිප්පු","",null],
    ["Catering","Menu A","Devilled Potatoes","අල බැදුම","",null],
    ["Catering","Menu A","Malay Pickle","මැලේ අච්චාරු","",null],
    ["Catering","Menu A","Fish Cutlets","මාළු කට්ලට්","",null],
    ["Catering","Menu A","Maldive Fish (Fried) Sambal","උම්බලකඩ සම්බෝල","",null],
    ["Catering","Menu A","Papadam","පපඩම්","",null],
    ["Catering","Menu A","Watalappan or Ice Cream","වටලප්පන් හෝ අයිස් ක්‍රීම්","",null],
    // Catering menu B
    ["Catering","Menu B","Fruit Drink","පළතුරු බීම","",null],
    ["Catering","Menu B","Plain Rice","සුදු බත්","",null],
    ["Catering","Menu B","Fried Rice","එළවළු මිශ්‍ර තෙම්පරාදු බත්","",null],
    ["Catering","Menu B","Noodles","නූඩ්ල්ස්","",null],
    ["Catering","Menu B","Chicken Curry","කුකුල් මස් කරි","",null],
    ["Catering","Menu B","Fish Ambulthial","මාළු ඇඹුල්තියල්","",null],
    ["Catering","Menu B","Potatoes Curry","අල හොද්ද","",null],
    ["Catering","Menu B","Kadju Curry","කජු වංජනය","",null],
    ["Catering","Menu B","Maldive Fish (Fried) Sambal","උම්බලකඩ සම්බෝල","",null],
    ["Catering","Menu B","Malay Pickle","මැලේ අච්චාරු","",null],
    ["Catering","Menu B","Brinjal Moju","වම්බටු මෝජු","",null],
    ["Catering","Menu B","Fish Cutlets","මාළු කට්ලට්","",null],
    ["Catering","Menu B","Papadam / Mixed Salad","පපඩම් / සලාද","",null],
    ["Catering","Menu B","Watalappan or Ice Cream","වටලප්පන් හෝ අයිස් ක්‍රීම්","",null],
    // Catering menu C
    ["Catering","Menu C","Fruit Drink","පළතුරු බීම","",null],
    ["Catering","Menu C","Plain Rice","සුදු බත්","",null],
    ["Catering","Menu C","Yellow Rice","කහ බත්","",null],
    ["Catering","Menu C","Chicken Curry","කුකුල් මස් කරි","",null],
    ["Catering","Menu C","Fish Ambulthial / Devil","මාළු ඇඹුල්තියල් / ඩෙවල්","",null],
    ["Catering","Menu C","Brinjal Moju","වම්බටු මෝජු","",null],
    ["Catering","Menu C","Dhal Curry","පරිප්පු","",null],
    ["Catering","Menu C","Devilled Potatoes","අල බැදුම","",null],
    ["Catering","Menu C","Maldive Fish (Fried) Sambal","උම්බලකඩ සම්බෝල","",null],
    ["Catering","Menu C","Fish Cutlets","මාළු කට්ලට්","",null],
    ["Catering","Menu C","Papadam","පපඩම්","",null],
    ["Catering","Menu C","Watalappan or Ice Cream","වටලප්පන් හෝ අයිස් ක්‍රීම්","",null],
    // Catering menu D
    ["Catering","Menu D","Fruit Drink","පළතුරු බීම","",null],
    ["Catering","Menu D","Plain Rice","සුදු බත්","",null],
    ["Catering","Menu D","Fried Rice","එළවළු මිශ්‍ර තෙම්පරාදු බත්","",null],
    ["Catering","Menu D","Noodles","නූඩ්ල්ස්","",null],
    ["Catering","Menu D","Chicken Curry","කුකුල් මස් කරි","",null],
    ["Catering","Menu D","Deviled Prawns","ඩෙවල් ඉස්සෝ","",null],
    ["Catering","Menu D","Fried Fish","මාළු බැදුම්","",null],
    ["Catering","Menu D","Kadju Curry","කජු වංජනය","",null],
    ["Catering","Menu D","Brinjal Moju","වම්බටු මෝජු","",null],
    ["Catering","Menu D","Vegetable Salad","එළවළු සලාද","",null],
    ["Catering","Menu D","Potato Badum / Curry","අල බැදුම් / කරි","",null],
    ["Catering","Menu D","Maldive Fish (Fried) Sambal","උම්බලකඩ සම්බෝල","",null],
    ["Catering","Menu D","Fish Cutlets","මාළු කට්ලට්","",null],
    ["Catering","Menu D","Papadam","පපඩම්","",null],
    ["Catering","Menu D","Desserts","අතුරුපස","",null],
    ["Catering","Menu D","Watalappan or Ice Cream","වටලප්පන් හෝ අයිස් ක්‍රීම්","",null],
    // Catering menu E
    ["Catering","Menu E","Fruit Drink","පළතුරු බීම","",null],
    ["Catering","Menu E","Plain Rice","සුදු බත්","",null],
    ["Catering","Menu E","Fried Rice","එළවළු මිශ්‍ර තෙම්පරාදු බත්","",null],
    ["Catering","Menu E","Chicken Curry","කුකුල් මස් කරි","",null],
    ["Catering","Menu E","Fish Ambulthial","මාළු ඇඹුල්තියල්","",null],
    ["Catering","Menu E","Potatoes Curry","අල හොද්ද","",null],
    ["Catering","Menu E","Kadju Curry","කජු වංජනය","",null],
    ["Catering","Menu E","Maldive Fish (Fried) Sambal","උම්බලකඩ සම්බෝල","",null],
    ["Catering","Menu E","Malay Pickle","මැලේ අච්චාරු","",null],
    ["Catering","Menu E","Fish Cutlets","මාළු කට්ලට්","",null],
    ["Catering","Menu E","Papadam","පපඩම්","",null],
    ["Catering","Menu E","Watalappan or Ice Cream","වටලප්පන් හෝ අයිස් ක්‍රීම්","",null],
    // Editable starter entries, no invented prices
    ["Chinese","Rice & Noodles","Chicken Fried Rice","","Starter item — update details and price","",],
    ["Chinese","Rice & Noodles","Seafood Fried Rice","","Starter item — update details and price","",],
    ["Chinese","Rice & Noodles","Chicken Noodles","","Starter item — update details and price","",],
    ["Chinese","Sides","Hot Butter Cuttlefish","","Starter item — update details and price","",],
    ["Chinese","Sides","Chilli Chicken","","Starter item — update details and price","",],
    ["Daily Menu","Today","Daily Rice & Curry","","Update this section with today's dishes","",],
    ["Bites","Devilled","Devilled Fish","","",],
    ["Bites","Devilled","Devilled Chicken","","",],
    ["Bites","Devilled","Devilled Sausages","","",],
    ["Bites","Snacks","Chickpea","","",]
  ];
  const tx = db.transaction(() => {
    seed.forEach((r, i) => insert.run({
      category:r[0], section:r[1], name:r[2], sinhala_name:r[3] || "",
      description:r[4] || "", price:r[5] === "" ? null : r[5], sort_order:i, featured:0
    }));
  });
  tx();
}

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const admin = adminEmail && db.prepare("SELECT id FROM users WHERE email = ?").get(adminEmail);
if (!admin) {
  const password = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before initializing the admin account.");
  }
  const hash = bcrypt.hashSync(password, 12);
  db.prepare("INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,'admin')")
    .run(process.env.ADMIN_NAME || "Spicy Hub Admin", adminEmail, hash);
}

export default db;
