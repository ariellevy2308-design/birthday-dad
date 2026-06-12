/* =========================================================
   מוזיקת רקע — מנגינת "יום הולדת שמח" מסונתזת ב-Web Audio
   (ללא קובץ חיצוני). נשלטת דרך window.birthdayMusic
   ========================================================= */
(function () {
  let ctx = null;
  let master = null;
  let playing = false;
  let timer = null;

  // תווים (Hz)
  const N = {
    G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25,
    D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  };

  // [תו, משך בפעימות] — "יום הולדת שמח"
  const SONG = [
    ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
    ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
    ["G4", 0.75], ["G4", 0.25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
    ["F5", 0.75], ["F5", 0.25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 2],
  ];

  const BEAT = 0.42; // שניות לפעימה

  function playNote(freq, start, dur) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const end = start + dur * BEAT;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(0.5, start + 0.03);
    g.gain.setValueAtTime(0.5, end - 0.06);
    g.gain.linearRampToValueAtTime(0, end - 0.01);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(end);
  }

  function schedule() {
    let t = ctx.currentTime + 0.1;
    SONG.forEach(([note, beats]) => {
      playNote(N[note], t, beats);
      t += beats * BEAT;
    });
    const total = (t - ctx.currentTime + 0.6) * 1000;
    if (playing) timer = setTimeout(schedule, total); // לולאה
  }

  function start() {
    if (playing) return;
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.18; // עוצמה עדינה
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    playing = true;
    schedule();
    updateBtn();
  }

  function stop() {
    playing = false;
    if (timer) clearTimeout(timer);
    if (master) master.gain.value = 0;
    updateBtn();
  }

  function toggle() {
    if (playing) { stop(); }
    else { if (master) master.gain.value = 0.18; start(); }
  }

  function updateBtn() {
    const btn = document.getElementById("musicBtn");
    if (!btn) return;
    btn.classList.toggle("playing", playing);
    btn.textContent = playing ? "🎵" : "🔇";
  }

  window.birthdayMusic = { start, stop, toggle };
})();
