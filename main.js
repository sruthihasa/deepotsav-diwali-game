import { LEVELS } from "./levels.js";
import { DiwaliAudio } from "./audio.js";
import { traceLightBeams } from "./raytracer.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const audio = new DiwaliAudio();

// Layout metrics
const PADDING_X = 65;
const PADDING_Y = 30;
const TILE_SIZE = 70;

// Game State
let currentLevelIdx = 0;
let totalScore = 0;
let mirrors = new Map(); // key: "col,row" -> "/" or "\"
let previouslyLitDiyas = new Set();
let previouslyLitRangolis = new Set();
let hoverTile = null;
let levelCompleted = false;
let particles = [];
let fireworks = [];
let animTime = 0;

// DOM Elements
const uiLevel = document.getElementById("ui-level");
const uiMirrors = document.getElementById("ui-mirrors");
const uiDiyas = document.getElementById("ui-diyas");
const uiScore = document.getElementById("ui-score");

const overlayStart = document.getElementById("overlay-start");
const overlayHelp = document.getElementById("overlay-help");
const overlayLevel = document.getElementById("overlay-level");
const overlayVictory = document.getElementById("overlay-victory");

function getCurrentLevel() {
  return LEVELS[currentLevelIdx];
}

function countTotalDiyas(level) {
  let count = 0;
  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      if (level.grid[r][c] === "D") count++;
    }
  }
  return count;
}

function loadLevel(idx) {
  currentLevelIdx = idx;
  mirrors.clear();
  previouslyLitDiyas.clear();
  previouslyLitRangolis.clear();
  particles = [];
  fireworks = [];
  levelCompleted = false;
  updateSimulation();
}

function spawnSparks(x, y, color = "#ffd166", count = 16) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 1.2 + Math.random() * 2.8;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.0,
      decay: 0.02 + Math.random() * 0.02,
      color,
      size: 2 + Math.random() * 2.5
    });
  }
}

function spawnFirework() {
  const x = 150 + Math.random() * (canvas.width - 300);
  const y = 90 + Math.random() * 240;
  const palette = ["#ffd166", "#ff2a85", "#4cc9f0", "#ff9f1c", "#a8ff78"];
  const color = palette[Math.floor(Math.random() * palette.length)];
  spawnSparks(x, y, color, 34);
}

function tileCenter(col, row) {
  return {
    x: PADDING_X + col * TILE_SIZE + TILE_SIZE / 2,
    y: PADDING_Y + row * TILE_SIZE + TILE_SIZE / 2
  };
}

function updateSimulation() {
  const level = getCurrentLevel();
  const { segments, litDiyas, litRangolis } = traceLightBeams(level, mirrors);

  // Trigger audio + particles when new diyas ignite
  let diyaIndex = 0;
  litDiyas.forEach((key) => {
    if (!previouslyLitDiyas.has(key)) {
      const [c, r] = key.split(",").map(Number);
      const pos = tileCenter(c, r);
      spawnSparks(pos.x, pos.y, "#ff9f1c", 22);
      audio.playDiyaLit(diyaIndex++);
    }
  });
  previouslyLitDiyas = new Set(litDiyas);

  // Trigger audio + particles when new rangoli petals ignite
  litRangolis.forEach((key) => {
    if (!previouslyLitRangolis.has(key)) {
      const [c, r] = key.split(",").map(Number);
      const pos = tileCenter(c, r);
      spawnSparks(pos.x, pos.y, "#ff2a85", 20);
      audio.playRangoli();
    }
  });
  previouslyLitRangolis = new Set(litRangolis);

  const totalDiyas = countTotalDiyas(level);
  uiLevel.textContent = `${level.id} / ${LEVELS.length}`;
  uiMirrors.textContent = `${mirrors.size} / ${level.maxMirrors}`;
  uiDiyas.textContent = `${litDiyas.size} / ${totalDiyas}`;
  uiScore.textContent = totalScore;

  // Check Win Condition
  if (!levelCompleted && litDiyas.size === totalDiyas && totalDiyas > 0) {
    levelCompleted = true;
    audio.playLevelWin();
    for (let i = 0; i < 4; i++) {
      setTimeout(spawnFirework, i * 260);
    }

    const unusedMirrors = Math.max(0, level.maxMirrors - mirrors.size);
    const mirrorBonus = unusedMirrors * 150;
    const rangoliBonus = litRangolis.size * 250;
    const baseClear = 500;
    totalScore += baseClear + mirrorBonus + rangoliBonus;
    uiScore.textContent = totalScore;

    setTimeout(() => {
      if (currentLevelIdx < LEVELS.length - 1) {
        document.getElementById("level-complete-title").textContent = `${level.name} Cleared!`;
        document.getElementById("bonus-mirrors").textContent = `+${mirrorBonus}`;
        document.getElementById("bonus-rangoli").textContent = `+${rangoliBonus}`;
        document.getElementById("bonus-total").textContent = totalScore;
        overlayLevel.classList.add("active");
      } else {
        document.getElementById("final-score-val").textContent = totalScore;
        overlayVictory.classList.add("active");
      }
    }, 1100);
  }

  return { segments, litDiyas, litRangolis };
}

// Drawing Helpers
function drawMandalaBackdrop() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(animTime * 0.05);
  ctx.strokeStyle = "rgba(255, 209, 102, 0.045)";
  ctx.lineWidth = 1.5;

  for (let r = 80; r <= 340; r += 65) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    const petals = 16;
    for (let i = 0; i < petals; i++) {
      const a = (Math.PI * 2 * i) / petals;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - 20), Math.sin(a) * (r - 20));
      ctx.lineTo(Math.cos(a + 0.12) * r, Math.sin(a + 0.12) * r);
      ctx.lineTo(Math.cos(a) * (r + 20), Math.sin(a) * (r + 20));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawDiya(x, y, isLit, isSource = false) {
  ctx.save();
  ctx.translate(x, y);

  // Ambient glow if lit
  if (isLit || isSource) {
    const pulse = 1 + Math.sin(animTime * 6) * 0.08;
    const grad = ctx.createRadialGradient(0, -4, 4, 0, -4, 38 * pulse);
    grad.addColorStop(0, "rgba(255, 225, 125, 0.65)");
    grad.addColorStop(0.5, "rgba(247, 127, 0, 0.25)");
    grad.addColorStop(1, "rgba(247, 127, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -4, 38 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clay lamp base
  ctx.fillStyle = isSource ? "#d97706" : isLit ? "#b45309" : "#4a3b32";
  ctx.strokeStyle = isLit || isSource ? "#ffd166" : "#78655a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 6, 16, 0, Math.PI, false);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flame
  if (isLit || isSource) {
    const flicker = Math.sin(animTime * 14 + x) * 2;
    ctx.fillStyle = "#ff9f1c";
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-9, -8, flicker, -22);
    ctx.quadraticCurveTo(9, -8, 0, 2);
    ctx.fill();

    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-4, -6, flicker * 0.5, -14);
    ctx.quadraticCurveTo(4, -6, 0, 0);
    ctx.fill();
  } else {
    // Unlit wick
    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, -3);
    ctx.stroke();
  }

  ctx.restore();
}

function drawMirror(x, y, type) {
  ctx.save();
  ctx.translate(x, y);

  // Subtle brass pedestal ring
  ctx.strokeStyle = "rgba(255, 209, 102, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.stroke();

  const angle = type === "/" ? -Math.PI / 4 : Math.PI / 4;
  ctx.rotate(angle);

  // Brass frame
  ctx.fillStyle = "#92400e";
  ctx.fillRect(-24, -4, 48, 8);

  // Reflective silver-gold glass face
  ctx.fillStyle = "#fef08a";
  ctx.shadowColor = "#ffd166";
  ctx.shadowBlur = 10;
  ctx.fillRect(-22, -2, 44, 4);

  ctx.restore();
}

function drawPrism(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(animTime * 0.8);

  ctx.fillStyle = "rgba(76, 201, 240, 0.25)";
  ctx.strokeStyle = "#4cc9f0";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#4cc9f0";
  ctx.shadowBlur = 12;

  ctx.beginPath();
  const r = 18;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawRangoli(x, y, isLit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(animTime * (isLit ? 1.5 : 0.3));

  const petals = 8;
  for (let i = 0; i < petals; i++) {
    ctx.rotate((Math.PI * 2) / petals);
    ctx.fillStyle = isLit ? "#ff2a85" : "rgba(255, 42, 133, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, -10, 4, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = isLit ? "#ffd166" : "#6b21a8";
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawObsidianWall(x, y) {
  ctx.save();
  ctx.translate(x, y);

  const half = TILE_SIZE * 0.42;
  ctx.fillStyle = "#17112b";
  ctx.strokeStyle = "#3b2d63";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.roundRect(-half, -half, half * 2, half * 2, 10);
  ctx.fill();
  ctx.stroke();

  // Carved inner diamond motif
  ctx.strokeStyle = "rgba(167, 139, 250, 0.25)";
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(14, 0);
  ctx.lineTo(0, 14);
  ctx.lineTo(-14, 0);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

function render() {
  animTime += 0.016;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawMandalaBackdrop();

  const level = getCurrentLevel();
  const { segments, litDiyas, litRangolis } = traceLightBeams(level, mirrors);

  // Level Title Header on Canvas
  ctx.fillStyle = "rgba(255, 209, 102, 0.85)";
  ctx.font = "600 14px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    `COURTYARD ${level.id}: ${level.name.toUpperCase()} — ${level.subtitle}`,
    canvas.width / 2,
    20
  );

  // Draw Courtyard Grid
  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      const x = PADDING_X + c * TILE_SIZE;
      const y = PADDING_Y + r * TILE_SIZE;
      const center = tileCenter(c, r);
      const cell = level.grid[r][c];
      const cellKey = `${c},${r}`;

      // Tile floor
      ctx.fillStyle = (r + c) % 2 === 0 ? "rgba(255,255,255,0.025)" : "rgba(255,255,255,0.012)";
      ctx.strokeStyle = "rgba(255, 209, 102, 0.1)";
      ctx.lineWidth = 1;
      ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);

      // Hover highlight
      if (hoverTile && hoverTile.col === c && hoverTile.row === r && cell === ".") {
        ctx.fillStyle = "rgba(255, 209, 102, 0.12)";
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      }

      // Draw static entities
      if (cell === "#") drawObsidianWall(center.x, center.y);
      if (cell === "S") drawDiya(center.x, center.y, true, true);
      if (cell === "D") drawDiya(center.x, center.y, litDiyas.has(cellKey), false);
      if (cell === "P") drawPrism(center.x, center.y);
      if (cell === "R") drawRangoli(center.x, center.y, litRangolis.has(cellKey));

      // Draw player mirrors
      if (mirrors.has(cellKey)) {
        drawMirror(center.x, center.y, mirrors.get(cellKey));
      }
    }
  }

  // Draw Golden Light Beams
  ctx.save();
  ctx.lineCap = "round";
  segments.forEach((seg) => {
    const p1 = tileCenter(seg.from.col, seg.from.row);
    const p2 = tileCenter(seg.to.col, seg.to.row);

    // Outer warm aura
    ctx.strokeStyle = "rgba(247, 127, 0, 0.35)";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    // Inner bright core
    ctx.strokeStyle = "#fff3b0";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  });
  ctx.restore();

  // Update and draw particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  requestAnimationFrame(render);
}

// Mouse Input Handling
function getGridCoordsFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  const col = Math.floor((mx - PADDING_X) / TILE_SIZE);
  const row = Math.floor((my - PADDING_Y) / TILE_SIZE);
  const level = getCurrentLevel();

  if (col >= 0 && col < level.cols && row >= 0 && row < level.rows) {
    return { col, row };
  }
  return null;
}

canvas.addEventListener("mousemove", (e) => {
  hoverTile = getGridCoordsFromEvent(e);
});

canvas.addEventListener("mouseleave", () => {
  hoverTile = null;
});

canvas.addEventListener("click", (e) => {
  if (levelCompleted) return;
  const coords = getGridCoordsFromEvent(e);
  if (!coords) return;

  const level = getCurrentLevel();
  const cell = level.grid[coords.row][coords.col];
  if (cell !== ".") return; // Can only place mirrors on empty floor tiles

  const key = `${coords.col},${coords.row}`;
  const pos = tileCenter(coords.col, coords.row);

  if (mirrors.has(key)) {
    // Rotate existing mirror
    const nextType = mirrors.get(key) === "/" ? "\\" : "/";
    mirrors.set(key, nextType);
    audio.playMirrorRotate();
    spawnSparks(pos.x, pos.y, "#ffd166", 8);
  } else if (mirrors.size < level.maxMirrors) {
    // Place new mirror
    mirrors.set(key, "/");
    audio.playMirrorPlace();
    spawnSparks(pos.x, pos.y, "#ffd166", 12);
  }

  updateSimulation();
});

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  if (levelCompleted) return;
  const coords = getGridCoordsFromEvent(e);
  if (!coords) return;

  const key = `${coords.col},${coords.row}`;
  if (mirrors.has(key)) {
    mirrors.delete(key);
    audio.playMirrorRemove();
    updateSimulation();
  }
});

// UI Button Events
document.getElementById("btn-start-game").addEventListener("click", () => {
  audio.init();
  overlayStart.classList.remove("active");
  loadLevel(0);
});

document.getElementById("btn-help").addEventListener("click", () => {
  overlayHelp.classList.add("active");
});

document.getElementById("btn-close-help").addEventListener("click", () => {
  overlayHelp.classList.remove("active");
});

document.getElementById("btn-clear").addEventListener("click", () => {
  if (levelCompleted) return;
  mirrors.clear();
  audio.playMirrorRemove();
  updateSimulation();
});

document.getElementById("btn-audio").addEventListener("click", (e) => {
  const isOn = audio.toggle();
  e.target.textContent = isOn ? "🔊 Audio: ON" : "🔇 Audio: OFF";
});

document.getElementById("btn-next-level").addEventListener("click", () => {
  overlayLevel.classList.remove("active");
  loadLevel(currentLevelIdx + 1);
});

document.getElementById("btn-replay").addEventListener("click", () => {
  overlayVictory.classList.remove("active");
  totalScore = 0;
  loadLevel(0);
});

// Initialize
loadLevel(0);
render();
