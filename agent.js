/* =========================================================
   המשחק: "צור את האיג'נט" 🤖
   בונים איג'נט ב-3 שלבים, שולחים לו הודעה,
   והוא מפנה את אבא ל"אזור הברכות" (תמונות + ברכה).
   ========================================================= */
(function () {
  const stage = document.getElementById("agentStage");
  const intro = document.getElementById("agentIntro");
  const startBtn = document.getElementById("agentStartBtn");

  let state = { name: "", charge: 0, parts: {} };
  let navigated = false;

  // שורות הברכה (נכתבות באפקט הקלדה)
  const GREETING = [
    "אבא היקר, יום הולדת שמח! 🎉",
    "אתה כבר בן 42 ואתה רק משתפר כל שנה.",
    "תודה על כל מה שאתה עושה למעני.",
    "אני אוהב אותך מאוד! ❤️",
    "— אריאל",
  ];

  function confetti(n) { if (window.spawnConfetti) window.spawnConfetti(n); }

  let history = [];

  /* ----- משימות קוד פייתון לבניית האיג'נט ----- */
  const TASKS = [
    {
      title: "שלב 1 / 4 — תן לאיג'נט שם",
      desc: "בפייתון, צור משתנה <b>name</b> עם שם לאיג'נט (מחרוזת בתוך גרשיים):",
      hint: 'name = "ariel"',
      test: (s) => /^name\s*=\s*["']([^"']+)["']$/.exec(s),
      pass: (m) => { state.name = m[1]; },
      out: (m) => ">>> name\n'" + m[1] + "'",
    },
    {
      title: "שלב 2 / 4 — תן לו אנרגיה",
      desc: "צור משתנה <b>power</b> עם הערך 100 (מספר שלם, בלי גרשיים):",
      hint: "power = 100",
      test: (s) => /^power\s*=\s*100$/.test(s),
      out: () => ">>> power\n100",
    },
    {
      title: "שלב 3 / 4 — תן לו כישורים",
      desc: "צור רשימה (list) בשם <b>skills</b> עם שני כישורים, למשל:",
      hint: 'skills = ["love", "fun"]',
      test: (s) => /^skills\s*=\s*\[\s*["'][^"']+["']\s*,\s*["'][^"']+["']\s*\]$/.test(s),
      out: () => ">>> len(skills)\n2",
    },
    {
      title: "שלב 4 / 4 — הפעל את האיג'נט",
      desc: "הדפס הודעת הפעלה עם השם, באמצעות <b>print</b> ו-<b>f-string</b>:",
      hint: 'print(f"{name} is alive!")',
      test: (s) => /^print\s*\(\s*f["'].*["']\s*\)$/.test(s),
      out: () => ">>> " + state.name + " is alive! 🤖",
    },
  ];

  function start() {
    intro.classList.add("hidden");
    startBtn.classList.add("hidden");
    state = { name: "אלפא", charge: 0, parts: {} };
    history = [];
    runTask(0);
  }

  function runTask(i) {
    if (i >= TASKS.length) { activate(); return; }
    const task = TASKS[i];
    stage.innerHTML =
      '<div class="agent-step code-step">' +
      '  <div class="agent-robot">🤖</div>' +
      '  <h3>' + task.title + '</h3>' +
      '  <p class="code-desc">' + task.desc + '</p>' +
      '  <div class="code-terminal" id="codeTerm" dir="ltr"></div>' +
      '  <div class="code-inputline" dir="ltr">' +
      '    <span class="code-prompt">&gt;&gt;&gt;</span>' +
      '    <input id="codeInput" class="code-input" dir="ltr" spellcheck="false" autocomplete="off" autocapitalize="off" />' +
      '  </div>' +
      '  <div class="code-actions">' +
      '    <button id="runBtn" class="confetti-btn">הרץ ▶</button>' +
      '    <button id="hintBtn" class="hint-btn">רמז 💡</button>' +
      '  </div>' +
      '  <p class="code-feedback" id="codeFeedback"></p>' +
      '</div>';
    const term = document.getElementById("codeTerm");
    term.textContent = history.join("\n");
    const input = document.getElementById("codeInput");
    const fb = document.getElementById("codeFeedback");
    input.placeholder = task.hint;
    input.focus();
    const run = () => {
      const raw = input.value.trim();
      if (!raw) return;
      const m = task.test(raw);
      if (m) {
        if (task.pass) task.pass(m);
        history.push(">>> " + raw);
        if (task.out) history.push(task.out(m));
        confetti(30);
        fb.textContent = "✓ עבר! מצוין";
        fb.className = "code-feedback ok";
        setTimeout(() => runTask(i + 1), 750);
      } else {
        fb.textContent = "✗ SyntaxError — בדוק את התחביר, או לחץ 'רמז 💡'";
        fb.className = "code-feedback err";
        input.classList.add("shake");
        setTimeout(() => input.classList.remove("shake"), 400);
      }
    };
    document.getElementById("runBtn").addEventListener("click", run);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") run(); });
    document.getElementById("hintBtn").addEventListener("click", () => {
      input.value = task.hint;
      input.focus();
    });
  }

  /* ----- הפעלה ----- */
  function activate() {
    stage.innerHTML =
      '<div class="agent-step">' +
      '  <div class="agent-robot booting">🤖</div>' +
      '  <h3>מפעיל את ' + state.name + '<span class="dots"></span></h3>' +
      '</div>';
    confetti(120);
    setTimeout(deliver, 2400);
  }

  /* ----- האיג'נט מתעורר, אומר את המשימה, ומפנה לאזור הברכות ----- */
  function deliver() {
    stage.innerHTML =
      '<div class="agent-reveal">' +
      '  <div class="agent-robot alive">🤖</div>' +
      '  <div class="agent-bubble" id="agBubble"></div>' +
      '</div>';
    const bubble = document.getElementById("agBubble");
    const msg = "שלום אבא! אני " + state.name + ", האיג'נט שאריאל בנה במיוחד בשבילך. " +
      "יש לי רק משימה אחת — והיא למסור לך את זה...";
    typewriter(bubble, msg, () => {
      const btn = document.createElement("button");
      btn.className = "confetti-btn";
      btn.style.marginTop = "1rem";
      btn.textContent = "קח אותי לאזור הברכות ←";
      btn.addEventListener("click", goToGreetings);
      bubble.after(btn);
      setTimeout(goToGreetings, 1600); // מביא אותו לשם אוטומטית
    });
  }

  function goToGreetings() {
    if (navigated) return;
    navigated = true;
    const g = document.getElementById("greetings");
    g.classList.remove("hidden");
    g.classList.add("visible");
    g.scrollIntoView({ behavior: "smooth", block: "start" });
    confetti(250);
    setTimeout(() => confetti(180), 500);
    setTimeout(typeGreeting, 700);
  }

  /* ----- כתיבת הברכה באפקט הקלדה ----- */
  function typeGreeting() {
    const el = document.getElementById("greeting");
    if (!el || el.dataset.done) return;
    el.dataset.done = "1";
    el.innerHTML = "";
    let li = 0;
    (function nextLine() {
      if (li >= GREETING.length) return;
      const p = document.createElement("p");
      if (li === GREETING.length - 1) p.className = "signature";
      el.appendChild(p);
      const text = GREETING[li];
      let ci = 0;
      (function tick() {
        if (ci < text.length) { p.textContent += text[ci++]; setTimeout(tick, 40); }
        else { li++; setTimeout(nextLine, 350); }
      })();
    })();
  }

  /* ----- אפקט הקלדה ----- */
  function typewriter(el, text, done) {
    let i = 0;
    el.textContent = "";
    (function tick() {
      if (i < text.length) { el.textContent += text[i++]; setTimeout(tick, 35); }
      else if (done) setTimeout(done, 500);
    })();
  }

  startBtn.addEventListener("click", start);
})();
