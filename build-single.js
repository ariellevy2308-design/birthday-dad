/* =========================================================
   בונה קובץ HTML יחיד ועצמאי לשליחה (כולל תמונות מוטמעות).
   הרצה:  node build-single.js
   ========================================================= */
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
const OUT = path.join(DIR, "יום-הולדת-שמח-אבא.html");

const read = (f) => fs.readFileSync(path.join(DIR, f), "utf8");

// 1) קריאת הקבצים
let html = read("index.html");
const css = read("style.css");
const scripts = ["music.js", "script.js", "agent.js", "candles.js"].map((f) => ({
  name: f,
  code: read(f),
}));

// 2) הטמעת התמונות כ-base64
const PHOTOS = ["family1.jpg", "family2.jpg", "family3.jpg"];
const mime = (f) => (f.endsWith(".png") ? "image/png" : "image/jpeg");
const photoData = {};
PHOTOS.forEach((f) => {
  const p = path.join(DIR, "images", f);
  if (fs.existsSync(p)) {
    const b64 = fs.readFileSync(p).toString("base64");
    photoData[f] = `data:${mime(f)};base64,${b64}`;
  } else {
    console.warn("⚠️  חסרה תמונה:", f);
  }
});

// 3) הטמעת ה-CSS במקום ה-link
html = html.replace(
  '<link rel="stylesheet" href="style.css" />',
  "<style>\n" + css + "\n</style>"
);

// 4) הרכבת בלוק הסקריפטים המוטמע (כולל נתוני התמונות)
let inlineScripts = '<script>window.PHOTO_DATA = ' + JSON.stringify(photoData) + ";<\/script>\n";
scripts.forEach((s) => {
  // מניעת סגירת תג מוקדמת אם יש מחרוזת כזו בקוד
  const safe = s.code.replace(/<\/script>/gi, "<\\/script>");
  inlineScripts += "<script>/* " + s.name + " */\n" + safe + "\n<\/script>\n";
});

// 5) החלפת תגי ה-script החיצוניים בבלוק המוטמע
html = html.replace(
  /\s*<script src="music\.js"><\/script>\s*<script src="script\.js"><\/script>\s*<script src="agent\.js"><\/script>\s*<script src="candles\.js"><\/script>/,
  "\n" + inlineScripts
);

fs.writeFileSync(OUT, html, "utf8");
const kb = (fs.statSync(OUT).size / 1024).toFixed(0);
console.log("✅ נוצר קובץ יחיד:", path.basename(OUT), "(" + kb + "KB)");
console.log("   תמונות מוטמעות:", Object.keys(photoData).length, "/", PHOTOS.length);
