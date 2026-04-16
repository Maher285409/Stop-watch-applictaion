let time = 0;
let interval = null;
let lastLapTime = 0;
let lapCount = 0;
let isRunning = false;

// ── DISPLAY ──

function updateDisplay() {
  const minutes      = Math.floor(time / 6000);
  const seconds      = Math.floor((time % 6000) / 100);
  const milliseconds = time % 100;

  document.getElementById("display").innerText =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0") + ":" +
    String(milliseconds).padStart(2, "0");
}

// ── ANALOG HAND ──

let currentAngle = 0;
let rafId = null;

function rotateHand() {
  const targetAngle = (time % 6000) * 0.06;
  currentAngle += (targetAngle - currentAngle) * 0.15;

  document.querySelector(".hand").style.transform =
    `translate(-50%, -100%) rotate(${currentAngle}deg)`;

  rafId = requestAnimationFrame(rotateHand);
}

function startRAF() {
  if (rafId) return;
  rotateHand();
}

function stopRAF() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

// ── CLOCK TICKS ──

(function buildTicks() {
  const container = document.querySelector(".ticks");
  const radius    = 100; // px offset from center

  for (let i = 0; i < 60; i++) {
    const tick = document.createElement("div");
    tick.classList.add("tick");
    if (i % 5 === 0) tick.classList.add("big");
    tick.style.transform = `rotate(${i * 6}deg) translate(-50%, -${radius}px)`;
    container.appendChild(tick);
  }
})();

// ── CLOCK NUMBERS ──

(function buildNumbers() {
  const container = document.querySelector(".numbers");
  const radius    = 75;

  for (let i = 5; i <= 60; i += 5) {
    const num   = document.createElement("div");
    num.classList.add("number");
    num.innerText = i;

    const angle = i * 6;
    num.style.transform = `rotate(${angle}deg) translate(0, -${radius}px) rotate(-${angle}deg)`;

    container.appendChild(num);
  }
})();

// ── TOGGLE (start / stop) ──

function toggle() {
  const btn = document.getElementById("toggleBtn");

  if (isRunning) {
    // Stop
    clearInterval(interval);
    interval  = null;
    isRunning = false;
    stopRAF();

    btn.innerHTML = '<i data-lucide="play"></i>';
    lucide.createIcons();
  } else {
    // Start
    interval  = setInterval(() => { time++; updateDisplay(); }, 10);
    isRunning = true;
    startRAF();

    btn.innerHTML = '<i data-lucide="pause"></i>';
    lucide.createIcons();
  }
}

// ── RESET ──

function reset() {
  clearInterval(interval);
  interval   = null;
  isRunning  = false;
  time       = 0;
  lapCount   = 0;
  lastLapTime = 0;
  currentAngle = 0;

  stopRAF();
  updateDisplay();

  document.querySelector(".hand").style.transform =
    "translate(-50%, -100%) rotate(0deg)";

  document.getElementById("laps").innerHTML = "";

  const btn = document.getElementById("toggleBtn");
  btn.innerHTML = '<i data-lucide="play"></i>';
  lucide.createIcons();
}

// ── LAP ──

function lap() {
  if (!isRunning && time === 0) {
    ("Stalertart the stopwatch first.");
    return;
  }

  lapCount++;

  const currentTime = time;
  const diff        = currentTime - lastLapTime;
  lastLapTime       = currentTime;

  function fmt(t) {
    const m  = Math.floor(t / 6000);
    const s  = Math.floor((t % 6000) / 100);
    const ms = t % 100;
    return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}:${String(ms).padStart(2,"0")}`;
  }

  const lapDiv = document.createElement("div");
  lapDiv.classList.add("lap");
  lapDiv.innerHTML = `
    <span class="lap-title">Lap ${lapCount}</span>
    <span class="lap-time">${fmt(currentTime)}</span>
    <span class="lap-diff">+${fmt(diff)}</span>
  `;

  document.getElementById("laps").prepend(lapDiv);
  highlightFastestSlowest();
}

// ── HIGHLIGHT FASTEST / SLOWEST ──

function highlightFastestSlowest() {
  const laps = document.querySelectorAll(".lap");
  if (laps.length < 2) return;

  const diffs = Array.from(laps).map(l => {
    const txt = l.querySelector(".lap-diff").innerText.replace("+", "");
    const [m, s, ms] = txt.split(":").map(Number);
    return m * 6000 + s * 100 + ms;
  });

  const min = Math.min(...diffs);
  const max = Math.max(...diffs);

  laps.forEach((l, i) => {
    l.querySelector(".lap-diff").classList.remove("fastest", "slowest");
    if (diffs[i] === min) l.querySelector(".lap-diff").classList.add("fastest");
    if (diffs[i] === max) l.querySelector(".lap-diff").classList.add("slowest");
  });
}

// ── RIPPLE ──

document.addEventListener("click", function (e) {
  const btn = e.target.closest("button, .btn-circle");
  if (!btn) return;

  const ripple = document.createElement("span");
  const rect   = btn.getBoundingClientRect();

  ripple.style.cssText = `
    position: absolute;
    width: 100px; height: 100px;
    background: rgba(255,255,255,0.2);
    border-radius: 50%;
    left: ${e.clientX - rect.left - 50}px;
    top:  ${e.clientY - rect.top  - 50}px;
    animation: ripple 0.6s linear;
    pointer-events: none;
  `;

  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

// ── THEME ──

function toggleTheme() {
  document.body.classList.toggle("light-mode");
}

const btn = document.getElementById("toggleBtn");

if (isRunning) {
  btn.style.background = "#ff6b6b"; // red-ish pause
} else {
  btn.style.background = "#7b61ff"; // purple start
}