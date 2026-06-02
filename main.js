'use strict';

// ===== CATEGORY CONFIG =====
const CATEGORIES = {
  milestone: { color: '#f59e0b', label: 'Milestone' },
  skill:     { color: '#10b981', label: 'Skill'      },
  education: { color: '#22d3ee', label: 'Education'  },
  family:    { color: '#f472b6', label: 'Family'     },
  travel:    { color: '#a78bfa', label: 'Travel'     },
  work:      { color: '#f97316', label: 'Work'       },
  default:   { color: '#6366f1', label: 'Other'      },
};

function categoryColor(cat) {
  return (CATEGORIES[cat] || CATEGORIES.default).color;
}

// ===== STATE =====
let config = null;
let canvas = null;
let ctx = null;
let noiseValues = [];
let animating = true;
let rafId = null;
let time = 0;
let hoveredAge = -1;

// ===== BOOTSTRAP =====
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('./config.json');
    if (!res.ok) throw new Error('Could not load config.json');
    config = await res.json();
  } catch (e) {
    alert('Failed to load config file. Make sure config.json exists and is valid JSON.\n' + e.message);
    return;
  }

  canvas = document.getElementById('waveform-canvas');
  ctx = canvas.getContext('2d');

  computeNoise();
  resizeCanvas();
  renderUI();
  bindEvents();
  startLoop();
});

// ===== CANVAS SIZING =====
function resizeCanvas() {
  const wrapper = canvas.parentElement;
  canvas.width  = wrapper.clientWidth;
  canvas.height = 280;
}

// ===== ORGANIC NOISE — wider amplitude for drama =====
function computeNoise() {
  const total = config.lifeExpectancy + 1;
  noiseValues = [];
  for (let i = 0; i < total; i++) {
    const n = 0.30
      + 0.22 * Math.sin(i * 0.41  + 1.23)
      + 0.16 * Math.sin(i * 0.17  + 2.71)
      + 0.13 * Math.sin(i * 0.83  + 0.53)
      + 0.09 * Math.sin(i * 1.57  + 3.14)
      + 0.06 * Math.sin(i * 2.31  + 1.82)
      + 0.04 * Math.sin(i * 3.71  + 0.97);
    noiseValues.push(Math.max(0.04, Math.min(0.90, n)));
  }
}

// ===== HELPERS =====
function getCurrentAge() {
  if (config.currentAge != null) return config.currentAge;
  return new Date().getFullYear() - config.birthYear;
}

function lerpColor(hexA, hexB, t) {
  t = Math.max(0, Math.min(1, t));
  const ah = parseInt(hexA.slice(1), 16);
  const bh = parseInt(hexB.slice(1), 16);
  const r = Math.round(((ah >> 16) & 0xff) + (((bh >> 16) & 0xff) - ((ah >> 16) & 0xff)) * t);
  const g = Math.round(((ah >>  8) & 0xff) + (((bh >>  8) & 0xff) - ((ah >>  8) & 0xff)) * t);
  const b = Math.round(( ah        & 0xff) + (( bh        & 0xff) - ( ah        & 0xff)) * t);
  return `rgb(${r},${g},${b})`;
}

function roundedBar(cx, x, y, w, h, r) {
  if (h < 0) { y += h; h = -h; }
  r = Math.min(r, w / 2, h / 2);
  cx.beginPath();
  cx.moveTo(x + r, y);
  cx.lineTo(x + w - r, y);
  cx.quadraticCurveTo(x + w, y,     x + w, y + r);
  cx.lineTo(x + w, y + h - r);
  cx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  cx.lineTo(x + r, y + h);
  cx.quadraticCurveTo(x,     y + h, x,     y + h - r);
  cx.lineTo(x, y + r);
  cx.quadraticCurveTo(x,     y,     x + r, y);
  cx.closePath();
}

// ===== DRAW =====
function draw() {
  if (!ctx || !config) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const currentAge = getCurrentAge();
  const total  = config.lifeExpectancy;
  const slotW  = canvas.width / (total + 1);
  const barW   = Math.max(2, slotW - Math.max(1, slotW * 0.18));
  const centerY = canvas.height / 2;
  const maxTop  = centerY - 6;    // ~134px of headroom above centre

  const eventMap = {};
  config.events.forEach(ev => { eventMap[ev.age] = ev; });

  // Subtle centre line
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  ctx.moveTo(0, centerY);
  ctx.lineTo(canvas.width, centerY);
  ctx.stroke();

  // ---- draw bars ----
  for (let age = 0; age <= total; age++) {
    const x  = age * slotW + (slotW - barW) / 2;
    const ev = eventMap[age];
    const isPast    = age <= currentAge;
    const isHovered = age === hoveredAge;

    let topH, botH, color;

    if (ev) {
      // Event bar — taller, vivid, dramatic pulse
      const ratio = 0.40 + (ev.importance / 5) * 0.60;
      const pulse = animating ? 1 + 0.10 * Math.sin(time * 2.0 + age * 0.1) : 1;
      topH  = ratio * pulse * maxTop;
      botH  = topH * 0.55;
      color = categoryColor(ev.category);
    } else {
      // Normal bar — wide noise range + aggressive wave
      const base = noiseValues[age];
      const wave = animating ? 0.20 * Math.sin(time * 3.5 + age * 0.52) : 0;
      topH  = (base + wave) * maxTop;
      botH  = topH * 0.60;
      const t = isPast ? (age / Math.max(1, currentAge)) : 0;
      color = lerpColor('#22d3ee', '#a855f7', t);
    }

    if (isHovered) { topH *= 1.35; botH *= 1.35; }

    const alpha = isPast ? (ev ? 1.0 : 0.85) : 0.12;

    ctx.save();

    if (ev && isPast) {
      // Triple-pass glow for maximum drama
      // Pass 1 — wide outer halo
      ctx.globalAlpha = alpha * 0.25;
      ctx.fillStyle   = color;
      ctx.shadowColor = color;
      ctx.shadowBlur  = 55;
      roundedBar(ctx, x, centerY - topH, barW, topH, 3);
      ctx.fill();

      // Pass 2 — mid glow
      ctx.globalAlpha = alpha * 0.55;
      ctx.shadowBlur  = 28;
      roundedBar(ctx, x, centerY - topH, barW, topH, 3);
      ctx.fill();

      // Pass 3 — bright core
      ctx.globalAlpha = alpha;
      ctx.shadowBlur  = 10;
      roundedBar(ctx, x, centerY - topH, barW, topH, 3);
      ctx.fill();
    } else {
      ctx.globalAlpha = alpha;
      ctx.fillStyle   = color;
      ctx.shadowBlur  = 0;
      roundedBar(ctx, x, centerY - topH, barW, topH, 3);
      ctx.fill();
    }

    // Mirror (bottom), dimmer
    ctx.shadowBlur  = 0;
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle   = color;
    roundedBar(ctx, x, centerY, barW, botH, 3);
    ctx.fill();

    ctx.restore();
  }

  // Future-region dark veil
  const playX = currentAge * slotW + slotW / 2;
  const futureFrac = Math.min(playX / canvas.width + 0.005, 1);
  const veil = ctx.createLinearGradient(0, 0, canvas.width, 0);
  veil.addColorStop(0,           'rgba(0,0,0,0)');
  veil.addColorStop(futureFrac,  'rgba(0,0,0,0)');
  veil.addColorStop(1,           'rgba(0,0,0,0.58)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Playhead — bright & glowing
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth   = 2.5;
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur  = 28;
  ctx.beginPath();
  ctx.moveTo(playX, 5);
  ctx.lineTo(playX, canvas.height - 5);
  ctx.stroke();

  // Second pass — cyan tint halo
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth   = 6;
  ctx.globalAlpha = 0.2;
  ctx.shadowBlur  = 40;
  ctx.shadowColor = '#22d3ee';
  ctx.beginPath();
  ctx.moveTo(playX, 5);
  ctx.lineTo(playX, canvas.height - 5);
  ctx.stroke();

  // Dot handles
  ctx.globalAlpha = 1;
  ctx.fillStyle   = '#ffffff';
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur  = 16;
  [[playX, 10], [playX, canvas.height - 10]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// ===== ANIMATION LOOP =====
function tick() {
  time += 0.025;
  draw();
  rafId = requestAnimationFrame(tick);
}

function startLoop() {
  if (!rafId) rafId = requestAnimationFrame(tick);
}

function stopLoop() {
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  draw();
}

// ===== RENDER UI =====
function renderUI() {
  const age = getCurrentAge();
  const pct = Math.min(100, (age / config.lifeExpectancy) * 100).toFixed(1);

  document.getElementById('user-name').textContent = config.name;
  document.getElementById('user-age').textContent  = `${age} yrs`;
  document.getElementById('life-percent').textContent = `${pct}%`;
  document.getElementById('age-now').textContent   = age;
  document.getElementById('age-max').textContent   = config.lifeExpectancy;
  document.getElementById('progress-fill').style.width = `${pct}%`;
  document.getElementById('playhead').style.left   = `${pct}%`;

  renderTimeLabels();
  renderEventsGrid();
}

function renderTimeLabels() {
  const container = document.getElementById('time-labels');
  container.innerHTML = '';
  for (let age = 0; age <= config.lifeExpectancy; age += 10) {
    const span = document.createElement('span');
    span.textContent = age;
    span.style.left  = `${(age / config.lifeExpectancy) * 100}%`;
    container.appendChild(span);
  }
}

function renderEventsGrid() {
  const grid = document.getElementById('events-grid');
  grid.innerHTML = '';
  const currentAge = getCurrentAge();
  const sorted = [...config.events].sort((a, b) => a.age - b.age);

  sorted.forEach(ev => {
    const color  = categoryColor(ev.category);
    const isPast = ev.age <= currentAge;

    const card = document.createElement('div');
    card.className = `event-card${isPast ? '' : ' future'}`;
    card.dataset.age = ev.age;
    card.style.setProperty('--event-color', color);
    card.style.setProperty('--event-color-rgb', hexToRgb(color));

    // Only show age label + description (no title, no category tag)
    card.innerHTML = `
      <div class="event-dot" style="background:${color}"></div>
      <div class="event-age">Age ${ev.age}</div>
      ${ev.description ? `<div class="event-desc">${ev.description}</div>` : ''}
    `;

    card.addEventListener('mouseenter', () => { hoveredAge = ev.age; if (!animating) draw(); });
    card.addEventListener('mouseleave', () => { hoveredAge = -1;     if (!animating) draw(); });

    grid.appendChild(card);
  });
}

function hexToRgb(hex) {
  const h = parseInt(hex.replace('#', ''), 16);
  return `${(h >> 16) & 0xff}, ${(h >> 8) & 0xff}, ${h & 0xff}`;
}

// ===== EVENT BINDINGS =====
function bindEvents() {
  const ro = new ResizeObserver(() => { resizeCanvas(); draw(); });
  ro.observe(canvas.parentElement);

  document.getElementById('toggle-animation').addEventListener('click', () => {
    animating = !animating;
    const svg = document.getElementById('btn-icon');
    svg.innerHTML = animating
      ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'
      : '<path d="M8 5v14l11-7z"/>';
    animating ? startLoop() : stopLoop();
  });

  canvas.addEventListener('mousemove', onCanvasMove);
  canvas.addEventListener('mouseleave', () => {
    hoveredAge = -1;
    hideTooltip();
    highlightCard(-1);
    if (!animating) draw();
  });
}

function onCanvasMove(e) {
  const rect   = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const mx     = (e.clientX - rect.left) * scaleX;
  const slotW  = canvas.width / (config.lifeExpectancy + 1);
  const age    = Math.max(0, Math.min(config.lifeExpectancy, Math.floor(mx / slotW)));

  if (age !== hoveredAge) {
    hoveredAge = age;
    highlightCard(age);
    if (!animating) draw();
  }

  const ev = config.events.find(x => x.age === age);
  if (ev) showTooltip(e, rect, ev);
  else    hideTooltip();
}

function showTooltip(e, wrapperRect, ev) {
  const tooltip = document.getElementById('tooltip');
  document.getElementById('tooltip-age').textContent   = `AGE ${ev.age}`;
  document.getElementById('tooltip-title').textContent = ev.title;
  document.getElementById('tooltip-desc').textContent  = ev.description || '';
  tooltip.classList.remove('hidden');

  let relX = e.clientX - wrapperRect.left;
  relX = Math.max(100, Math.min(relX, wrapperRect.width - 100));
  tooltip.style.left = relX + 'px';
}

function hideTooltip() {
  document.getElementById('tooltip').classList.add('hidden');
}

function highlightCard(age) {
  document.querySelectorAll('.event-card').forEach(card => {
    card.classList.toggle('highlighted', parseInt(card.dataset.age) === age);
  });
}
