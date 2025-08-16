
// ✅ ULTRA BRIGHT x2 script.js – Maximum Visibility (8x glow)

document.addEventListener("DOMContentLoaded", () => {
  const classCards = document.querySelectorAll(".class-card");
  const startButton = document.getElementById("start-button");
  let selectedClass = null;

  classCards.forEach(card => {
    card.addEventListener("click", () => {
      classCards.forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      selectedClass = card.dataset.class;

      startButton.disabled = false;
      startButton.classList.add("enabled");
    });
  });

  startButton.addEventListener("click", () => {
  // Only proceed if a class has been selected
  if (!selectedClass) return;
  // Persist the chosen class under a consistent key used by the rest of the app
  localStorage.setItem('playerClass', selectedClass);
    // Also store under the legacy key for backwards compatibility
    localStorage.setItem('selectedClass', selectedClass);
  // Clear out any existing run so each new game starts fresh
  localStorage.removeItem('frostboundSave');
  // Route the player to the dungeon map instead of the legacy combat page
  window.location.href = 'map.html';
});

  // EMBER PARTICLES
  const emberCanvas = document.getElementById("ember-canvas");
  const emberCtx = emberCanvas.getContext("2d");
  emberCanvas.width = window.innerWidth;
  emberCanvas.height = window.innerHeight;

  const embers = [];
  for (let i = 0; i < 200; i++) {
    embers.push({
      x: Math.random() * emberCanvas.width,
      y: Math.random() * emberCanvas.height,
      r: Math.random() * 3 + 2,
      alpha: Math.random() * 0.3 + 0.7,
      speed: Math.random() * 0.5 + 0.2
    });
  }

  function drawEmbers() {
    emberCtx.clearRect(0, 0, emberCanvas.width, emberCanvas.height);
    for (let ember of embers) {
      ember.y -= ember.speed;
      if (ember.y < 0) ember.y = emberCanvas.height;

      emberCtx.beginPath();
      emberCtx.arc(ember.x, ember.y, ember.r, 0, Math.PI * 2);
      emberCtx.fillStyle = `rgba(255, ${Math.floor(150 + ember.r * 70)}, 80, ${ember.alpha})`;
      emberCtx.shadowColor = 'rgba(255, 140, 0, 1)';
      emberCtx.shadowBlur = 120; // 🔥 ultra glow
      emberCtx.fill();
    }
    requestAnimationFrame(drawEmbers);
  }
  drawEmbers();

  // SNOW PARTICLES
  const snowCanvas = document.getElementById("snow-canvas");
  const snowCtx = snowCanvas.getContext("2d");
  snowCanvas.width = window.innerWidth;
  snowCanvas.height = window.innerHeight;

  const snowflakes = [];
  for (let i = 0; i < 300; i++) {
    snowflakes.push({
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: Math.random() * 3 + 1,
      d: Math.random() + 1,
      alpha: Math.random() * 0.4 + 0.6
    });
  }

  function drawSnow() {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    snowflakes.forEach(flake => {
      flake.y += flake.d;
      if (flake.y > snowCanvas.height) flake.y = 0;

      snowCtx.beginPath();
      snowCtx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
      snowCtx.shadowColor = 'rgba(255, 255, 255, 1)';
      snowCtx.shadowBlur = 120; // ❄️ ultra glow
      snowCtx.fill();
    });
    requestAnimationFrame(drawSnow);
  }
  drawSnow();
});
