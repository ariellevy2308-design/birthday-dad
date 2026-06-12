/* =========================================================
   רשימת התמונות — ערוך כאן!
   הוסף את שמות הקבצים שתשים בתיקיית images
   דוגמה: const PHOTOS = ["aba1.jpg", "aba2.jpg", "family.png"];
   ========================================================= */
const PHOTOS = [
  "family1.jpg",
  "family2.jpg",
  "family3.jpg",
];

/* ===== טעינת הגלריה ===== */
function loadGallery() {
  const gallery = document.getElementById("gallery");
  const empty = document.getElementById("galleryEmpty");
  if (!PHOTOS.length) return;
  if (empty) empty.remove();
  PHOTOS.forEach((file) => {
    const img = document.createElement("img");
    // בגרסת הקובץ הבודד התמונות מוטמעות ב-window.PHOTO_DATA
    img.src = (window.PHOTO_DATA && window.PHOTO_DATA[file]) ? window.PHOTO_DATA[file] : "images/" + file;
    img.alt = "תמונה";
    img.loading = "lazy";
    img.onerror = () => { img.style.display = "none"; };
    img.addEventListener("click", () => openLightbox(img.src));
    gallery.appendChild(img);
  });
}

/* ===== Lightbox ===== */
function openLightbox(src) {
  const box = document.createElement("div");
  box.className = "lightbox";
  const big = document.createElement("img");
  big.src = src;
  box.appendChild(big);
  document.body.appendChild(box);
  requestAnimationFrame(() => box.classList.add("show"));
  box.addEventListener("click", () => {
    box.classList.remove("show");
    setTimeout(() => box.remove(), 300);
  });
}

/* ===== קונפטי ===== */
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");
let pieces = [];
const colors = ["#ff6ec4", "#7873f5", "#4ADEDE", "#ffd86b", "#ffcf5c", "#ffffff"];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function spawnConfetti(amount = 120) {
  for (let i = 0; i < amount; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      r: 4 + Math.random() * 6,
      c: colors[(Math.random() * colors.length) | 0],
      vx: -1.5 + Math.random() * 3,
      vy: 2 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      vr: -0.1 + Math.random() * 0.2,
      shape: Math.random() > 0.5 ? "rect" : "circ",
    });
  }
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.vy += 0.02;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.c;
    if (p.shape === "rect") {
      ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.r / 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
  pieces = pieces.filter((p) => p.y < canvas.height + 30);
  requestAnimationFrame(drawConfetti);
}
drawConfetti();

// פיצוץ חלקיקים בנקודה מסוימת (משמש גם את המשחק)
window.popBurst = function (x, y, color) {
  for (let i = 0; i < 14; i++) {
    pieces.push({
      x, y,
      r: 3 + Math.random() * 5,
      c: color || colors[(Math.random() * colors.length) | 0],
      vx: -3 + Math.random() * 6,
      vy: -5 + Math.random() * 3,
      rot: Math.random() * Math.PI,
      vr: -0.2 + Math.random() * 0.4,
      shape: Math.random() > 0.5 ? "rect" : "circ",
    });
  }
};
window.spawnConfetti = spawnConfetti;

/* ===== בלונים ===== */
function makeBalloons() {
  const wrap = document.getElementById("balloons");
  const cols = ["#ff6ec4", "#7873f5", "#4ADEDE", "#ffd86b", "#ff8a5c", "#a685ff"];
  for (let i = 0; i < 14; i++) {
    const b = document.createElement("div");
    b.className = "balloon";
    b.style.left = Math.random() * 100 + "vw";
    b.style.background = `radial-gradient(circle at 30% 30%, #fff6, ${cols[i % cols.length]})`;
    b.style.animationDuration = 8 + Math.random() * 10 + "s";
    b.style.animationDelay = Math.random() * 8 + "s";
    b.style.setProperty("--drift", (-40 + Math.random() * 80) + "px");
    const scale = 0.6 + Math.random() * 0.9;
    b.style.transform = `scale(${scale})`;
    wrap.appendChild(b);
  }
}

/* ===== חשיפת כרטיסים בגלילה ===== */
function setupReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll(".card").forEach((c) => observer.observe(c));
}

/* ===== מוזיקה (מנגינת יום הולדת מסונתזת) ===== */
function setupMusic() {
  const btn = document.getElementById("musicBtn");
  btn.classList.remove("hidden");
  btn.addEventListener("click", () => {
    if (window.birthdayMusic) window.birthdayMusic.toggle();
  });
}

/* ===== התחלה ===== */
let started = false;
function start() {
  if (started) return;
  started = true;
  // מציגים את התוכן קודם — גם אם משהו אחר ייכשל
  document.getElementById("intro").classList.add("hidden");
  document.getElementById("main").classList.remove("hidden");
  try {
    spawnConfetti(200);
    setTimeout(() => spawnConfetti(120), 600);
    makeBalloons();
    setupReveal();
    loadGallery();
    setupMusic();
    // התחל מוזיקה (מותר כי זו לחיצת המשתמש על "פתח את ההפתעה")
    if (window.birthdayMusic) window.birthdayMusic.start();
  } catch (e) { /* לא חוסם את הצגת התוכן */ }
}

const _startBtn = document.getElementById("startBtn");
_startBtn.addEventListener("click", start);
// תמיכה במגע בטלפון (כמה דפדפנים ניידים לא תמיד מפעילים click)
_startBtn.addEventListener("touchend", (e) => { e.preventDefault(); start(); }, { passive: false });
// גיבוי: נגיעה בכל אזור מסך הפתיחה גם מפעילה
document.getElementById("intro").addEventListener("touchend", (e) => { e.preventDefault(); start(); }, { passive: false });
const _confettiBtn = document.getElementById("confettiBtn");
if (_confettiBtn) _confettiBtn.addEventListener("click", () => spawnConfetti(180));

// קונפטי קטן בלחיצה בכל מקום
document.addEventListener("click", (e) => {
  if (e.target.closest(".start-btn, .confetti-btn")) return;
  for (let i = 0; i < 10; i++) {
    pieces.push({
      x: e.clientX, y: e.clientY,
      r: 4 + Math.random() * 5,
      c: colors[(Math.random() * colors.length) | 0],
      vx: -3 + Math.random() * 6,
      vy: -4 + Math.random() * 3,
      rot: Math.random() * Math.PI, vr: -0.2 + Math.random() * 0.4,
      shape: Math.random() > 0.5 ? "rect" : "circ",
    });
  }
});
