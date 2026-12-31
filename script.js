// ===== Starfield + Realistic Fireworks Engine =====
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');

let stars = [];
let rockets = [];
let sparks = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

for (let i = 0; i < 140; i++) {
  stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.4 + 0.3,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.015 + 0.004
  });
}

function launchFirework(startX, targetY, color = '#ffd166') {
  rockets.push({
    x: startX,
    y: canvas.height + 10,
    targetY,
    vx: (Math.random() - 0.5) * 1.6,
    vy: -(Math.random() * 3.5 + 10.5),
    color,
    trail: []
  });
}

function explode(x, y, baseColor) {
  const palette = [baseColor, '#fff6d6', '#ffd166', '#ff9f1c'];
  const count = 90;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * 5.8 + 1.4;
    sparks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: Math.random() * 0.012 + 0.009,
      size: Math.random() * 2.2 + 1,
      color: palette[Math.floor(Math.random() * palette.length)],
      trail: []
    });
  }
}

function animate() {
  ctx.fillStyle = 'rgba(4, 3, 11, 0.24)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const s of stars) {
    s.phase += s.speed;
    const alpha = 0.25 + Math.abs(Math.sin(s.phase)) * 0.75;
    ctx.fillStyle = `rgba(255, 245, 220, ${alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 10) r.trail.shift();

    r.x += r.vx;
    r.y += r.vy;
    r.vy += 0.14;

    ctx.strokeStyle = r.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    r.trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();

    ctx.fillStyle = '#fff9db';
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    if (r.y <= r.targetY || r.vy >= -0.5) {
      explode(r.x, r.y, r.color);
      rockets.splice(i, 1);
    }
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 5) p.trail.shift();

    p.vx *= 0.975;
    p.vy *= 0.975;
    p.vy += 0.055;
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;

    if (p.life <= 0) {
      sparks.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = p.life;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.size;
    ctx.beginPath();
    p.trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  requestAnimationFrame(animate);
}
animate();

// ===== Floating Background Lanterns =====
const lanternBg = document.getElementById('lantern-bg');
setInterval(() => {
  const l = document.createElement('div');
  l.className = 'bg-lantern';
  l.style.left = Math.random() * 100 + 'vw';
  l.style.setProperty('--drift', (Math.random() * 90 - 45) + 'px');
  l.style.animationDuration = (Math.random() * 6 + 10) + 's';
  lanternBg.appendChild(l);
  setTimeout(() => l.remove(), 16000);
}, 1600);

// ===== Navigation =====
let finaleInterval = null;
function goToScreen(num) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`screen-${num}`).classList.add('active');

  if (num === 3) typeNote();
  if (num === 8) {
    renderWishes();
    playFinale();
  }
}

// Screen 1 -> 2 -> 3
function startExperience() {
  goToScreen(2);
  setTimeout(() => document.getElementById('hero-lantern').classList.add('rise'), 350);
  setTimeout(() => goToScreen(3), 2900);
}

// Screen 3: Typewriter Note
const noteText =
  `Sakshi, thank you for making 2026 so bright.\n` +
  `You made me feel like the luckiest person in this world.\n` +
  `So before we step into a new year,\n` +
  `here are a few lights I lit just for you.`;

let typed = false;
function typeNote() {
  if (typed) return;
  typed = true;
  const el = document.getElementById('typewriter');
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += noteText[i++];
    if (i >= noteText.length) {
      clearInterval(timer);
      document.getElementById('note-next').classList.remove('hidden');
    }
  }, 34);
}

// Screen 4: Lovely Bouquets
let pickedCount = 0;
function pickBouquet(btn) {
  if (btn.classList.contains('picked')) return;
  btn.classList.add('picked');

  const rect = btn.getBoundingClientRect();
  launchFirework(rect.left + rect.width / 2, window.innerHeight * (0.18 + Math.random() * 0.14), btn.dataset.color);

  const wishEl = document.getElementById('wish-display');
  wishEl.style.opacity = '0';
  setTimeout(() => {
    wishEl.textContent = btn.dataset.wish;
    wishEl.style.opacity = '1';
  }, 220);

  pickedCount++;
  if (pickedCount === 3) {
    document.getElementById('bouquets-next').classList.remove('hidden');
  }
}

// Screen 5: Promises + Background Firework on EVERY click
const promises = [
  'Choosing you, every single day',
  'Clearing the noise when life gets loud',
  'Listening to your stories, even at 2 AM',
  'Never letting you forget how loved you are'
];
const promiseColors = ['#ffd166', '#ff8fa3', '#72efdd', '#e0aaff'];
let promiseIdx = 0;

function nextPromise() {
  // Fire a celebratory firework in the background on every click
  const fxX = window.innerWidth * (0.18 + Math.random() * 0.64);
  const fxY = window.innerHeight * (0.16 + Math.random() * 0.22);
  launchFirework(fxX, fxY, promiseColors[promiseIdx % promiseColors.length]);

  promiseIdx++;
  if (promiseIdx >= promises.length) {
    goToScreen(6);
    return;
  }

  const card = document.getElementById('promise-card');
  card.style.opacity = '0';
  card.style.transform = 'translateY(10px) scale(0.96)';
  setTimeout(() => {
    document.getElementById('promise-index').textContent = `0${promiseIdx + 1} / 04`;
    document.getElementById('promise-text').textContent = promises[promiseIdx];
    card.style.opacity = '1';
    card.style.transform = 'translateY(0) scale(1)';
  }, 240);

  if (promiseIdx === promises.length - 1) {
    document.getElementById('promise-btn').textContent = 'Raise a toast →';
  }
}

// Screen 6: Realistic Two-Glass Toast
function clinkGlasses() {
  const wrap = document.getElementById('glasses');
  const btn = document.getElementById('toast-btn');
  btn.disabled = true;
  wrap.classList.add('clink');

  // Firework burst right after glasses clink
  setTimeout(() => {
    launchFirework(window.innerWidth * 0.62, window.innerHeight * 0.22, '#ffd166');
  }, 300);

  setTimeout(() => goToScreen(7), 1500);
}

// Screen 7: Polaroid Memories
const memories = [
  { img: '', mark: 'I', caption: 'Our favorite moment together' },
  { img: '', mark: 'II', caption: 'The night we could not stop laughing' },
  { img: '', mark: 'III', caption: 'Here is to a thousand more in 2027' }
];
let memIdx = 0;

function nextMemory() {
  memIdx = (memIdx + 1) % memories.length;
  const m = memories[memIdx];
  const imgBox = document.getElementById('polaroid-img');
  const mark = document.getElementById('memory-mark');
  if (m.img) {
    imgBox.style.backgroundImage = `url('${m.img}')`;
    mark.textContent = '';
  } else {
    imgBox.style.backgroundImage = '';
    mark.textContent = m.mark;
  }
  document.getElementById('polaroid-caption').textContent = m.caption;
}

// Screen 8: Finale Fireworks
function playFinale() {
  const lines = document.querySelectorAll('#finale-lines p');
  lines.forEach((p, idx) => {
    setTimeout(() => p.classList.add('show'), idx * 850);
  });

  setTimeout(() => {
    document.getElementById('finale-lines').style.display = 'none';
    document.getElementById('finale-reveal').classList.remove('hidden');

    const colors = ['#ffd166', '#ff8fa3', '#72efdd', '#ffb703'];
    launchFirework(window.innerWidth * 0.25, window.innerHeight * 0.22, colors[0]);
    launchFirework(window.innerWidth * 0.75, window.innerHeight * 0.24, colors[1]);
    setTimeout(() => launchFirework(window.innerWidth * 0.5, window.innerHeight * 0.18, colors[2]), 450);

    if (!finaleInterval) {
      finaleInterval = setInterval(() => {
        const rx = window.innerWidth * (0.15 + Math.random() * 0.7);
        const ry = window.innerHeight * (0.16 + Math.random() * 0.22);
        const rc = colors[Math.floor(Math.random() * colors.length)];
        launchFirework(rx, ry, rc);
      }, 1700);
    }
  }, lines.length * 850 + 900);
}

// ===== Permanent Wishes & Reviews Wall (No Delete Button) =====
const STORAGE_KEY = 'ny2027_permanent_wishes';

function getWishes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function renderWishes() {
  const list = document.getElementById('wishes-list');
  const wishes = getWishes();
  list.innerHTML = '';

  if (wishes.length === 0) {
    list.innerHTML = `<div class="wish-item"><p class="wish-item-msg" style="opacity:0.7;text-align:center;">Be the first to leave a wish for 2027.</p></div>`;
    return;
  }

  // Show newest first
  [...wishes].reverse().forEach(w => {
    const card = document.createElement('div');
    card.className = 'wish-item';
    const msg = document.createElement('p');
    msg.className = 'wish-item-msg';
    msg.textContent = w.text;

    const meta = document.createElement('div');
    meta.className = 'wish-item-meta';
    const author = document.createElement('span');
    author.textContent = `— ${w.name}`;
    const date = document.createElement('span');
    date.className = 'wish-item-date';
    date.textContent = w.date;

    meta.appendChild(author);
    meta.appendChild(date);
    card.appendChild(msg);
    card.appendChild(meta);
    list.appendChild(card);
  });
}

function openGuestbook() {
  document.getElementById('wish-modal').classList.remove('hidden');
}

function closeGuestbook() {
  document.getElementById('wish-modal').classList.add('hidden');
}

function submitWish(e) {
  e.preventDefault();
  const name = document.getElementById('wish-name').value.trim();
  const text = document.getElementById('wish-text').value.trim();
  if (!name || !text) return;

  const entry = {
    name,
    text,
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  };

  const wishes = getWishes();
  wishes.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));

  // Optional: To save across ALL visitors on GitHub Pages, send `entry` via fetch() to a Firebase/Google Apps Script URL here.

  document.getElementById('wish-form').reset();
  closeGuestbook();
  renderWishes();

  // Small celebratory burst when wish is recorded
  launchFirework(window.innerWidth * 0.5, window.innerHeight * 0.24, '#ffd166');
}