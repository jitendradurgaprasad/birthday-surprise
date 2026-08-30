const intro = document.getElementById("intro");
const openBtn = document.getElementById("openBtn");
const main = document.getElementById("main");
const loader = document.getElementById("loader");
const letterBtn = document.getElementById("letterBtn");
const letterModal = document.getElementById("letterModal");
const closeLetter = document.getElementById("closeLetter");
const fireworkBtn = document.getElementById("fireworkBtn");
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");

document.body.classList.add("locked");

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("hide"), 500);
});

const birthdayMusic = document.getElementById("birthdayMusic");

openBtn.addEventListener("click", () => {

  // Start the song from 6 seconds
  birthdayMusic.currentTime = 4
  birthdayMusic.volume = 0.9

  birthdayMusic.play().catch(error => {
    console.log("Music couldn't start:", error);
  });

  // Birthday animation
  launchConfetti(150);

  intro.classList.add("opened");
  main.classList.add("visible");
  main.setAttribute("aria-hidden", "false");
  document.body.classList.remove("locked");

  setTimeout(() => {
    document.getElementById("wish").scrollIntoView({
      behavior: "smooth"
    });
  }, 850);
});

letterBtn.addEventListener("click", () => {
  letterBtn.classList.add("open");
  setTimeout(() => {
    letterModal.classList.add("show");
    letterModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
  }, 650);
});

function closeLetterModal() {
  letterModal.classList.remove("show");
  letterModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
}
closeLetter.addEventListener("click", closeLetterModal);
document.querySelector(".modal-backdrop").addEventListener("click", closeLetterModal);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLetterModal(); });

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .14 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

/* Soft cursor glow on desktop */
const glow = document.querySelector(".cursor-glow");
window.addEventListener("pointermove", e => {
  if (window.innerWidth > 900) {
    glow.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:240px;height:240px;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;z-index:0;background:radial-gradient(circle,#e1a2b30d,transparent 65%);`;
  }
});

/* Confetti / tiny celebration particles */
let particles = [];
let animationId = null;
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function launchConfetti(amount = 100) {
  for (let i = 0; i < amount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * .2,
      vx: (Math.random() - .5) * 5,
      vy: Math.random() * 3 + 2,
      size: Math.random() * 7 + 3,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - .5) * .18,
      life: 120 + Math.random() * 90,
      type: Math.random() > .35 ? "rect" : "heart"
    });
  }
  if (!animationId) animateParticles();
}
function heartPath(x, y, s) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 4); ctx.bezierCurveTo(-12, -5, -8, -15, 0, -9);
  ctx.bezierCurveTo(8, -15, 12, -5, 0, 4); ctx.fill(); ctx.restore();
}
function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter(p => p.life > 0 && p.y < canvas.height + 30);
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += .025; p.rot += p.vr; p.life--;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life / 30);
    ctx.fillStyle = ["#e9aebc", "#d9a45b", "#ffffff", "#c46c84", "#f4d8b5"][Math.floor(Math.random() * 5)];
    if (p.type === "heart") { ctx.restore(); heartPath(p.x, p.y, p.size / 2); }
    else { ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * .55); ctx.restore(); }
  });
  if (particles.length) animationId = requestAnimationFrame(animateParticles);
  else { cancelAnimationFrame(animationId); animationId = null; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}

fireworkBtn.addEventListener("click", () => {
  launchConfetti(260);
  fireworkBtn.textContent = "Wish sent into the universe ✨";
  setTimeout(() => fireworkBtn.textContent = "Make a wish ✨", 3500);
});

/* Optional music: if you later add music/birthday.mp3, this button can be wired up. */
const musicBtn = document.getElementById("musicBtn");
let audio = null;
try { audio = new Audio("music/birthday.mp3"); audio.loop = true; } catch (e) { }
if (audio) {
  musicBtn.classList.add("show");
  musicBtn.addEventListener("click", async () => {
    try {
      if (audio.paused) { await audio.play(); musicBtn.classList.add("playing"); musicBtn.querySelector("span:last-child").textContent = "Pause"; }
      else { audio.pause(); musicBtn.classList.remove("playing"); musicBtn.querySelector("span:last-child").textContent = "Music"; }
    } catch (e) {
      musicBtn.querySelector("span:last-child").textContent = "Add music";
    }
  });
}
