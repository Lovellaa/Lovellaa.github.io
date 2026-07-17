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
