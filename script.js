document.getElementById("year").textContent = new Date().getFullYear();

const BG_TOP = [11, 15, 20];
const BG_BOTTOM = [56, 78, 99];

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function updateScrollBackground() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
  const [r, g, b] = BG_TOP.map((c, i) => lerp(c, BG_BOTTOM[i], progress));
  document.body.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
}

window.addEventListener("scroll", updateScrollBackground, { passive: true });
window.addEventListener("resize", updateScrollBackground);
updateScrollBackground();

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

const slides = Array.from(document.querySelectorAll(".slide"));
const dots = Array.from(document.querySelectorAll(".slide-dot"));
const prevBtn = document.getElementById("slide-prev");
const nextBtn = document.getElementById("slide-next");

function nearestSlideIndex() {
  let closest = 0;
  let closestDist = Infinity;
  slides.forEach((slide, i) => {
    const dist = Math.abs(slide.getBoundingClientRect().top);
    if (dist < closestDist) {
      closestDist = dist;
      closest = i;
    }
  });
  return closest;
}

let scrollAnimId = null;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function animateScrollTo(targetY, duration = 650) {
  if (scrollAnimId !== null) cancelAnimationFrame(scrollAnimId);

  const startY = window.scrollY;
  const distance = targetY - startY;
  const startTime = performance.now();

  function step(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    window.scrollTo({ top: startY + distance * easeInOutCubic(t), behavior: "instant" });

    if (t < 1) {
      scrollAnimId = requestAnimationFrame(step);
    } else {
      scrollAnimId = null;
    }
  }

  scrollAnimId = requestAnimationFrame(step);
}

function goToSlide(index) {
  const clamped = Math.max(0, Math.min(slides.length - 1, index));
  animateScrollTo(slides[clamped].getBoundingClientRect().top + window.scrollY);
}

function updateActiveDot() {
  const current = nearestSlideIndex();
  dots.forEach((dot, i) => dot.classList.toggle("active", i === current));
  if (prevBtn) prevBtn.disabled = current === 0;
  if (nextBtn) nextBtn.disabled = current === slides.length - 1;
}

window.addEventListener("scroll", updateActiveDot, { passive: true });
window.addEventListener("scrollend", updateActiveDot);
updateActiveDot();

dots.forEach((dot, i) => {
  dot.addEventListener("click", () => goToSlide(i));
});

if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(nearestSlideIndex() - 1));
if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(nearestSlideIndex() + 1));

window.addEventListener("keydown", (e) => {
  const tag = document.activeElement.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;

  if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "PageDown") {
    e.preventDefault();
    goToSlide(nearestSlideIndex() + 1);
  } else if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp") {
    e.preventDefault();
    goToSlide(nearestSlideIndex() - 1);
  }
});
