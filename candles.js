/* =========================================================
   עוגת יום הולדת עם נרות לכיבוי 🎂
   לחיצה על נר מכבה אותו, או נשיפה למיקרופון מכבה הכל.
   ========================================================= */
(function () {
  const COUNT = 5;
  const container = document.getElementById("candles");
  const micBtn = document.getElementById("micBtn");
  const wishMsg = document.getElementById("wishMsg");
  if (!container) return;

  let lit = COUNT;
  let micStream = null;
  let lastBlow = 0;

  function build() {
    for (let i = 0; i < COUNT; i++) {
      const c = document.createElement("div");
      c.className = "candle";
      c.innerHTML = '<div class="flame"></div>';
      c.addEventListener("click", () => blowOut(c));
      container.appendChild(c);
    }
  }

  function blowOut(candle) {
    if (!candle || candle.classList.contains("out")) return;
    candle.classList.add("out");
    lit--;
    if (window.popBurst) {
      const r = candle.getBoundingClientRect();
      window.popBurst(r.left + r.width / 2, r.top, "#dddddd");
    }
    if (lit <= 0) allOut();
  }

  function allOut() {
    wishMsg.classList.remove("hidden");
    if (window.spawnConfetti) {
      window.spawnConfetti(250);
      setTimeout(() => window.spawnConfetti(180), 500);
    }
    stopMic();
    if (micBtn) micBtn.classList.add("hidden");
  }

  /* ----- זיהוי נשיפה במיקרופון ----- */
  async function startMic() {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const src = ac.createMediaStreamSource(micStream);
      const analyser = ac.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      micBtn.textContent = "נשוף עכשיו! 💨";
      micBtn.disabled = true;

      function check() {
        if (lit <= 0) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const vol = Math.sqrt(sum / data.length);
        const now = performance.now();
        if (vol > 0.16 && now - lastBlow > 320) {
          lastBlow = now;
          blowOut(container.querySelector(".candle:not(.out)"));
        }
        if (lit > 0) requestAnimationFrame(check);
      }
      check();
    } catch (e) {
      micBtn.textContent = "אין גישה למיקרופון 😕 לחץ על הנרות";
      micBtn.disabled = true;
    }
  }

  function stopMic() {
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
  }

  if (micBtn) micBtn.addEventListener("click", startMic);
  build();
})();
