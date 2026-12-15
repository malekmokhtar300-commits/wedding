/* Countdown: an absolute instant (Cairo is UTC+2 in January), so every device time zone agrees */
const eventDate = Date.parse("2027-01-13T15:00:00+02:00");
let timer;
function updateCountdown() {
  const distance = eventDate - Date.now();
  if (distance <= 0) {
    document.getElementById("countdown").hidden = true;
    document.getElementById("arrived").hidden = false;
    clearInterval(timer);
    return;
  }
  const total = Math.floor(distance / 1000);
  const parts = {
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60
  };
  for (const [id, value] of Object.entries(parts)) {
    document.getElementById(id).textContent = String(value).padStart(2, "0");
  }
}
timer = setInterval(updateCountdown, 1000);
updateCountdown();

/* Music */
const bgMusic = document.getElementById("bgMusic");
const musicBtn = document.getElementById("musicBtn");
function showMusicState() {
  const on = !bgMusic.paused;
  musicBtn.setAttribute("aria-pressed", on);
  musicBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
}
bgMusic.addEventListener("play", showMusicState);
bgMusic.addEventListener("pause", showMusicState);
const playMusic = () => bgMusic.play().catch(() => {});
musicBtn.addEventListener("click", () => bgMusic.paused ? playMusic() : bgMusic.pause());

/* Glide from the opening verse to the cover, unless the guest already moved */
const hero = document.getElementById("heroSection");
const autoScroll = setTimeout(() => hero.scrollIntoView({ behavior: "smooth" }), 5000);
["wheel", "touchstart", "keydown", "mousedown"].forEach(type =>
  addEventListener(type, () => clearTimeout(autoScroll), { once: true, passive: true }));

/* Falling gold petals */
function createPetals() {
  const box = document.getElementById("petals");
  if (box.children.length) return;
  for (let i = 0; i < 18; i++) {
    const petal = document.createElement("i");
    const size = 7 + Math.random() * 8;
    petal.className = "petal";
    petal.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
      `animation-duration:${6 + Math.random() * 6}s;animation-delay:${Math.random() * 5}s`;
    box.appendChild(petal);
  }
}

/* Open invitation: the card stays hidden until the guest taps the button */
document.getElementById("openBtn").addEventListener("click", event => {
  event.preventDefault();
  clearTimeout(autoScroll);
  playMusic();
  createPetals();
  hero.classList.add("hide");
  setTimeout(() => {
    document.body.classList.add("opened");
    window.scrollTo(0, 0);
    setTimeout(glideDown, 1000);
  }, 1000);
});

/* After the card appears: glide slowly down to the very end, then back up to the photo in about a second.
   Any touch or scroll by the guest stops it. */
function glideDown() {
  const root = document.documentElement;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let stopped = false;
  const stop = () => { stopped = true; root.style.scrollBehavior = ""; };
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(type =>
    addEventListener(type, stop, { once: true, passive: true }));
  root.style.scrollBehavior = "auto";
  const move = (to, duration, done) => {
    const from = window.scrollY, distance = to - from;
    if (Math.abs(distance) < 2) return done && done();
    let t0;
    const step = now => {
      if (stopped) return;
      t0 = t0 || now;
      const p = Math.min((now - t0) / duration, 1);
      window.scrollTo(0, from + distance * (1 - Math.cos(Math.PI * p)) / 2);
      if (p < 1) requestAnimationFrame(step); else if (done) done();
    };
    requestAnimationFrame(step);
  };
  const bottom = root.scrollHeight - window.innerHeight;
  move(bottom, Math.max(9000, bottom * 14), () => move(0, 1000, stop));
}
