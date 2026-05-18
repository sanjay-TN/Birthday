const loader = document.getElementById("loader");
const introScreen = document.getElementById("introScreen");
const surpriseScreen = document.getElementById("surpriseScreen");
const nameForm = document.getElementById("nameForm");
const personName = document.getElementById("personName");
const sisterNames = document.querySelectorAll(".sister-name");
const typingMessage = document.getElementById("typingMessage");
const birthdayMusic = document.getElementById("birthdayMusic");
const musicBtn = document.getElementById("musicBtn");
const musicIcon = document.getElementById("musicIcon");
const restartBtn = document.getElementById("restartBtn");
const floatingLayer = document.getElementById("floatingLayer");
const cursorGlow = document.getElementById("cursorGlow");
const starsCanvas = document.getElementById("starsCanvas");
const effectsCanvas = document.getElementById("effectsCanvas");
const starsCtx = starsCanvas.getContext("2d");
const effectsCtx = effectsCanvas.getContext("2d");

let stars = [];
let confetti = [];
let fireworks = [];
let typingTimer;
let musicIsPlaying = false;
let usingFallbackMelody = false;
let fallbackContext;
let fallbackOscillators = [];

const emotionalMessages = [
  "You are my safe place, my guide, and one of the most beautiful blessings in my life.",
  "Thank you for caring for me in ways I noticed, and in many ways I probably never understood.",
  "I may be your younger brother, but my respect and love for you are bigger than words.",
  "No matter where life takes us, you will always be one of my favorite people in the world."
];

const colors = ["#ff5ca8", "#ffd166", "#65e8ff", "#61e7b2", "#ad8cff", "#ffffff"];

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("is-hidden"), 700);
});

nameForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = cleanName(personName.value);

  setSisterName(name);
  introScreen.classList.add("is-leaving");
  const musicPromise = startMusic();

  setTimeout(() => {
    document.body.classList.add("surprise-open");
    introScreen.classList.remove("is-active");
    surpriseScreen.classList.add("is-active");

    createFloatingItems();
    launchConfetti(260);
    launchFirework(window.innerWidth * 0.3, window.innerHeight * 0.3);
    launchFirework(window.innerWidth * 0.72, window.innerHeight * 0.24);
    typeEmotionalMessage(name);
    revealCards();
  }, 650);

  await musicPromise;
});

restartBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  launchConfetti(220);
  launchFirework(window.innerWidth * 0.5, window.innerHeight * 0.26);
  typeEmotionalMessage(getCurrentName());
});

musicBtn.addEventListener("click", async () => {
  if (musicIsPlaying) {
    pauseMusic();
  } else {
    await startMusic();
  }
});

window.addEventListener("mousemove", (event) => {
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
});

window.addEventListener("resize", resizeCanvases);

function cleanName(name) {
  return name.trim().replace(/\s+/g, " ").slice(0, 28) || "Sister";
}

function getCurrentName() {
  return document.querySelector(".sister-name").textContent || "Sister";
}

function setSisterName(name) {
  sisterNames.forEach((nameElement) => {
    nameElement.textContent = name;
  });
}

function typeEmotionalMessage(name) {
  clearTimeout(typingTimer);
  typingMessage.textContent = "";

  const line = `${emotionalMessages[Math.floor(Math.random() * emotionalMessages.length)]} Happy Birthday, ${name}.`;
  let index = 0;

  function typeNextCharacter() {
    typingMessage.textContent = line.slice(0, index);
    index += 1;

    if (index <= line.length) {
      typingTimer = setTimeout(typeNextCharacter, 38);
    }
  }

  typeNextCharacter();
}

async function startMusic() {
  try {
    await birthdayMusic.play();
    musicIsPlaying = true;
    usingFallbackMelody = false;
  } catch (error) {
    // A fallback melody keeps the page emotional if the placeholder MP3 has not been replaced yet.
    startFallbackMelody();
    musicIsPlaying = true;
    usingFallbackMelody = true;
  }

  updateMusicButton();
}

function pauseMusic() {
  birthdayMusic.pause();
  stopFallbackMelody();
  musicIsPlaying = false;
  updateMusicButton();
}

function updateMusicButton() {
  musicIcon.textContent = musicIsPlaying ? "Pause Music" : "Play Music";
  musicBtn.setAttribute("aria-label", musicIsPlaying ? "Pause music" : "Play music");
}

function startFallbackMelody() {
  stopFallbackMelody();

  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    return;
  }

  fallbackContext = new AudioContext();
  const notes = [392, 440, 523.25, 587.33, 523.25, 493.88, 440, 392];
  const now = fallbackContext.currentTime;

  notes.forEach((frequency, index) => {
    const oscillator = fallbackContext.createOscillator();
    const gain = fallbackContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.001, now + index * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.06, now + index * 0.45 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.45 + 0.42);

    oscillator.connect(gain).connect(fallbackContext.destination);
    oscillator.start(now + index * 0.45);
    oscillator.stop(now + index * 0.45 + 0.44);
    fallbackOscillators.push(oscillator);
  });

  setTimeout(() => {
    if (usingFallbackMelody && musicIsPlaying) {
      startFallbackMelody();
    }
  }, notes.length * 450);
}

function stopFallbackMelody() {
  fallbackOscillators.forEach((oscillator) => {
    try {
      oscillator.stop();
    } catch (error) {
      // The oscillator may already have finished naturally.
    }
  });
  fallbackOscillators = [];

  if (fallbackContext) {
    fallbackContext.close();
    fallbackContext = null;
  }
}

function createFloatingItems() {
  floatingLayer.innerHTML = "";

  for (let i = 0; i < 18; i += 1) {
    const balloon = document.createElement("span");
    const color = colors[i % colors.length];
    balloon.className = "balloon";
    balloon.style.left = `${Math.random() * 96}%`;
    balloon.style.setProperty("--item-color", color);
    balloon.style.setProperty("--item-glow", `${color}aa`);
    balloon.style.setProperty("--duration", `${12 + Math.random() * 9}s`);
    balloon.style.setProperty("--sway", `${-70 + Math.random() * 140}px`);
    balloon.style.animationDelay = `${Math.random() * -14}s`;
    floatingLayer.appendChild(balloon);
  }

  for (let i = 0; i < 26; i += 1) {
    const heart = document.createElement("span");
    const color = i % 2 === 0 ? "#ff8fb7" : "#ffd166";
    heart.className = "heart";
    heart.textContent = "\u2665";
    heart.style.left = `${Math.random() * 96}%`;
    heart.style.setProperty("--item-color", color);
    heart.style.setProperty("--item-glow", `${color}aa`);
    heart.style.setProperty("--heart-size", `${1 + Math.random() * 1.8}rem`);
    heart.style.setProperty("--duration", `${9 + Math.random() * 8}s`);
    heart.style.setProperty("--sway", `${-55 + Math.random() * 110}px`);
    heart.style.animationDelay = `${Math.random() * -12}s`;
    floatingLayer.appendChild(heart);
  }
}

function revealCards() {
  const cards = document.querySelectorAll(".reveal-card");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  }, { threshold: 0.18 });

  cards.forEach((card) => observer.observe(card));
}

function resizeCanvases() {
  const ratio = window.devicePixelRatio || 1;
  [starsCanvas, effectsCanvas].forEach((canvas) => {
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
  });

  starsCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  effectsCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  buildStars();
}

function buildStars() {
  const count = Math.min(240, Math.floor((window.innerWidth * window.innerHeight) / 5200));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.7 + 0.35,
    speed: Math.random() * 0.32 + 0.06,
    twinkle: Math.random() * Math.PI * 2
  }));
}

function drawStars() {
  starsCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  stars.forEach((star) => {
    star.twinkle += 0.025;
    star.y += star.speed;

    if (star.y > window.innerHeight) {
      star.y = -4;
      star.x = Math.random() * window.innerWidth;
    }

    const opacity = 0.36 + Math.sin(star.twinkle) * 0.28;
    starsCtx.beginPath();
    starsCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    starsCtx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    starsCtx.fill();
  });

  requestAnimationFrame(drawStars);
}

function launchConfetti(amount) {
  for (let i = 0; i < amount; i += 1) {
    confetti.push({
      x: window.innerWidth / 2,
      y: window.innerHeight * 0.24,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 13,
      vy: Math.random() * -11 - 3,
      gravity: Math.random() * 0.18 + 0.1,
      rotation: Math.random() * 360,
      spin: (Math.random() - 0.5) * 15,
      alpha: 1
    });
  }
}

function launchFirework(x, y) {
  for (let i = 0; i < 90; i += 1) {
    const angle = (Math.PI * 2 * i) / 90;
    const speed = Math.random() * 4 + 2;
    fireworks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      radius: Math.random() * 2.4 + 1
    });
  }
}

function drawEffects() {
  effectsCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  confetti = confetti.filter((piece) => piece.alpha > 0 && piece.y < window.innerHeight + 40);
  confetti.forEach((piece) => {
    piece.vy += piece.gravity;
    piece.x += piece.vx;
    piece.y += piece.vy;
    piece.rotation += piece.spin;
    piece.alpha -= 0.006;

    effectsCtx.save();
    effectsCtx.globalAlpha = Math.max(piece.alpha, 0);
    effectsCtx.translate(piece.x, piece.y);
    effectsCtx.rotate((piece.rotation * Math.PI) / 180);
    effectsCtx.fillStyle = piece.color;
    effectsCtx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.55);
    effectsCtx.restore();
  });

  fireworks = fireworks.filter((spark) => spark.alpha > 0);
  fireworks.forEach((spark) => {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.035;
    spark.alpha -= 0.012;

    effectsCtx.beginPath();
    effectsCtx.globalAlpha = Math.max(spark.alpha, 0);
    effectsCtx.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
    effectsCtx.fillStyle = spark.color;
    effectsCtx.fill();
    effectsCtx.globalAlpha = 1;
  });

  requestAnimationFrame(drawEffects);
}

setInterval(() => {
  if (surpriseScreen.classList.contains("is-active")) {
    launchFirework(Math.random() * window.innerWidth, window.innerHeight * (0.16 + Math.random() * 0.32));
  }
}, 3600);

resizeCanvases();
drawStars();
drawEffects();
