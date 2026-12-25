// ==========================================
// 1. Page Flip Navigation Logic
// ==========================================
let currentPage = 0;
const pages = document.querySelectorAll('.card-page');
const dots = document.querySelectorAll('.dot');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

function updatePages() {
  pages.forEach((page, index) => {
    page.classList.remove('active', 'flipped', 'upcoming');
    if (index < currentPage) {
      page.classList.add('flipped');
    } else if (index === currentPage) {
      page.classList.add('active');
    } else {
      page.classList.add('upcoming');
    }
  });

  dots.forEach((dot, index) => {
    dot.classList.toggle('active', index === currentPage);
  });

  prevBtn.disabled = currentPage === 0;
  nextBtn.disabled = currentPage === pages.length - 1;
}

function goToPage(index) {
  if (index >= 0 && index < pages.length) {
    currentPage = index;
    updatePages();
  }
}

function nextPage() {
  if (currentPage < pages.length - 1) {
    currentPage++;
    updatePages();
  }
}

function prevPage() {
  if (currentPage > 0) {
    currentPage--;
    updatePages();
  }
}

// ==========================================
// 2. Local Photo Upload Preview (No Backend)
// ==========================================
function handleImageUpload(event, slotNumber) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = document.getElementById(`preview-${slotNumber}`);
    const placeholder = document.getElementById(`placeholder-${slotNumber}`);
    if (img && placeholder) {
      img.src = e.target.result;
      img.classList.remove('hidden');
      placeholder.classList.add('hidden');
    }
  };
  reader.readAsDataURL(file);
}

// ==========================================
// 3. Final Gift Box Reveal & Replay
// ==========================================
let giftTimer = null;
let flashEl = null;

function playFlash() {
  flashEl = document.createElement('div');
  flashEl.className = 'gift-flash';
  flashEl.addEventListener('animationend', () => flashEl && flashEl.remove());
  document.body.appendChild(flashEl);
}

function openFinalGift() {
  if (giftTimer) return; // ignore repeated taps

  const btn = document.getElementById('gift-box-btn');
  const giftStage = document.getElementById('gift-stage');
  const revealed = document.getElementById('gift-revealed');

  btn.classList.add('gift-opened');
  btn.classList.remove('gift-shake');
  playFlash();

  // swap content while the light is at its brightest
  giftTimer = setTimeout(() => {
    giftStage.classList.add('hidden');
    revealed.classList.remove('hidden');
  }, 450);
}

function resetCard() {
  window.location.href = "chrismas.html";
}

// ==========================================
// 4. Soft Falling Snow Canvas Animation
// ==========================================
const canvas = document.getElementById('snow-canvas');
const ctx = canvas.getContext('2d');
let snowflakes = [];

function resizeSnow() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function initSnow() {
  resizeSnow();
  const count = Math.min(80, Math.floor(window.innerWidth / 12));
  snowflakes = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.6 + 0.8,
    speedY: Math.random() * 0.9 + 0.4,
    speedX: Math.random() * 0.5 - 0.25,
    opacity: Math.random() * 0.65 + 0.25
  }));
}

function drawSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  snowflakes.forEach(f => {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 250, 240, ${f.opacity})`;
    ctx.fill();

    f.y += f.speedY;
    f.x += f.speedX;

    if (f.y > canvas.height + 5) {
      f.y = -5;
      f.x = Math.random() * canvas.width;
    }
    if (f.x > canvas.width + 5) f.x = -5;
    if (f.x < -5) f.x = canvas.width + 5;
  });
  requestAnimationFrame(drawSnow);
}

window.addEventListener('resize', resizeSnow);
window.addEventListener('load', () => {
  updatePages();
  initSnow();
  drawSnow();
});
