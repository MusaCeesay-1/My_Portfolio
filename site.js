const root = document.documentElement;
const theme = document.querySelector(".theme-toggle");
const menuButton = document.querySelector(".menu-toggle");
const menu = document.getElementById("site-menu");
const backToTop = document.querySelector(".back-to-top");

document.getElementById("year").textContent = new Date().getFullYear();

function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
}
setTheme(root.dataset.theme === "dark");
theme.addEventListener("click", () => {
  setTheme(root.dataset.theme !== "dark");
  try {
    localStorage.setItem("portfolio-theme", root.dataset.theme);
  } catch {
    // The theme still works when storage is disabled.
  }
});

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  if (open) menu.querySelector("a").focus();
}

menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    setMenu(false);
    menuButton.focus();
  }
});
function dismissMenu(event) {
  if (!menuButton.contains(event.target) && !menu.contains(event.target)) setMenu(false);
}
document.addEventListener("click", dismissMenu);
document.addEventListener("focusin", dismissMenu);
window.matchMedia("(max-width: 900px)").addEventListener("change", () => setMenu(false));
window.addEventListener("pageshow", () => setMenu(false));

function updateTopButton() {
  backToTop.classList.toggle("is-visible", window.scrollY > 420);
}
window.addEventListener("scroll", updateTopButton, { passive: true });
updateTopButton();
backToTop.addEventListener("click", () => {
  document.querySelector(".logo").focus({ preventScroll: true });
  window.scrollTo(0, 0);
});

const clock = document.getElementById("stockholm");
if (clock) {
  const stockholm = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm", hour: "2-digit", minute: "2-digit"
  });
  const updateClock = () => { clock.textContent = stockholm.format(new Date()); };
  updateClock();
  setInterval(updateClock, 10000);
}

const header = document.querySelector("header.container");
function updateHeader() {
  header.classList.toggle("floating", window.scrollY > 50);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const workspace = document.getElementById("workspace");
if (workspace) {
  const launcher = document.querySelector(".launch");
  launcher.hidden = false;
  launcher.addEventListener("click", () => workspace.showModal());
  const folders = workspace.querySelectorAll(".folders button");
  folders.forEach(button => button.addEventListener("click", () => {
    folders.forEach(item => {
      item.setAttribute("aria-pressed", String(item === button));
      document.getElementById(item.getAttribute("aria-controls")).hidden = item !== button;
    });
  }));
  workspace.addEventListener("click", event => {
    if (event.target.closest("a") || event.target === workspace) workspace.close();
  });
  const art = document.querySelector(".art");
  const photo = art.querySelector(".photo");
  const orbit = art.querySelector(".orbits");
  const motion = matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)");
  art.addEventListener("pointermove", event => {
    if (!motion.matches) return;
    const rect = art.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    photo.style.setProperty("--x", x * 100 + "%");
    photo.style.setProperty("--y", y * 100 + "%");
    orbit.style.transform = "translate(" + (x - .5) * 22 + "px," + (y - .5) * 22 + "px)";
  });
  const reset = () => {
    photo.style.removeProperty("--x");
    photo.style.removeProperty("--y");
    orbit.style.transform = "";
  };
  art.addEventListener("pointerleave", reset);
  motion.addEventListener("change", reset);

  const places = [...document.querySelectorAll(".journey li")];
  const markPlace = () => {
    const current = places.filter(place => place.getBoundingClientRect().top <= innerHeight * .54).pop() || places[0];
    places.forEach(place => place.classList.toggle("current", place === current));
  };
  window.addEventListener("scroll", markPlace, { passive: true });
  window.addEventListener("resize", markPlace);
  markPlace();
}
