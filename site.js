if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

window.addEventListener("load", () => {
  if (!window.location.hash) {
    window.scrollTo(0, 0);
  }
});

const yearNode = document.getElementById("year");
const siteNav = document.querySelector(".nav");
const logoLink = document.querySelector(".logo");
const menuToggle = document.querySelector(".menu-toggle");
const siteMenu = document.getElementById("site-menu");
const mobileQuery = window.matchMedia("(max-width: 860px)");
const backToTopBtn = document.querySelector(".back-to-top");
const themeToggle = document.querySelector(".theme-toggle");
const themeStorageKey = "portfolio-theme";
let previousBodyOverflow = "";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

const progressBar = document.createElement("div");
progressBar.setAttribute("aria-hidden", "true");
progressBar.style.cssText = "position:fixed;top:0;left:0;width:100%;height:3px;transform:scaleX(0);transform-origin:left;z-index:500;background:linear-gradient(90deg,#4a2b22,#c89a45,#31566b,#a85f3a);pointer-events:none;box-shadow:0 2px 10px rgba(200,154,69,.35)";
document.body.prepend(progressBar);

function updateCinematicScroll() {
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  progressBar.style.transform = `scaleX(${Math.min(window.scrollY / maxScroll, 1)})`;
  siteNav?.classList.toggle("is-scrolled", window.scrollY > 18);
}

function initializeScrollReveals() {
  if (reducedMotion.matches) {
    return;
  }

  const targets = document.querySelectorAll(".hero-copy, .hero-photo-wrap, .page-hero h1, .page-hero .subtitle, .page-hero .badge, .section h2, .section > .grid, .section > .about-layout, .proof-strip, .proof-item, .card, .about-pillar, .contact-showcase");

  targets.forEach((target, index) => {
    target.classList.add("scroll-reveal");
    target.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px" });

  targets.forEach((target) => observer.observe(target));
}

function initializeTailoredMotion() {
  if (reducedMotion.matches || !finePointer.matches) {
    return;
  }

  const portrait = document.querySelector(".hero-photo-wrap");
  portrait?.addEventListener("pointermove", (event) => {
    const rect = portrait.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    portrait.querySelector(".hero-photo")?.style.setProperty("transform", `translateY(-5px) rotateX(${-y * 3}deg) rotateY(${x * 4}deg) rotate(-1deg)`);
  });
  portrait?.addEventListener("pointerleave", () => {
    portrait.querySelector(".hero-photo")?.style.removeProperty("transform");
  });

  document.querySelectorAll(".card, .proof-item, .about-pillar, .contact-item").forEach((target) => {
    target.addEventListener("pointermove", (event) => {
      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      target.style.transform = `perspective(900px) translateY(-7px) rotateX(${-y * 2.4}deg) rotateY(${x * 2.4}deg)`;
    });
    target.addEventListener("pointerleave", () => target.style.removeProperty("transform"));
  });
}

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  if (!themeToggle) {
    return;
  }
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
}

function initializeTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  if (currentTheme === "light" || currentTheme === "dark") {
    setTheme(currentTheme);
    return;
  }
  const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  setTheme(preferredTheme);
}

function setMenuState(isOpen) {
  if (!siteMenu || !menuToggle) {
    return;
  }
  const wasOpen = siteMenu.classList.contains("is-open");
  siteMenu.classList.toggle("is-open", isOpen);
  siteMenu.setAttribute("aria-hidden", String(!isOpen));
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  if (isOpen) {
    if (!wasOpen) {
      previousBodyOverflow = document.body.style.overflow;
    }
    document.body.style.overflow = "hidden";
    return;
  }
  if (wasOpen) {
    document.body.style.overflow = previousBodyOverflow || "";
  }
}

function closeMenu() {
  setMenuState(false);
}

function isMenuOpen() {
  return Boolean(siteMenu && siteMenu.classList.contains("is-open"));
}

function setActivePage() {
  if (!siteMenu) {
    return;
  }
  const currentPage = document.body.dataset.page;
  const navLinks = Array.from(siteMenu.querySelectorAll("a[data-page]"));
  navLinks.forEach((link) => {
    if (link.dataset.page === currentPage) {
      link.setAttribute("aria-current", "page");
      return;
    }
    link.removeAttribute("aria-current");
  });
}

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    setMenuState(!isMenuOpen());
  });
}

if (siteMenu) {
  Array.from(siteMenu.querySelectorAll("a")).forEach((link) => {
    link.addEventListener("click", () => {
      if (mobileQuery.matches) {
        closeMenu();
      }
    });
  });
}

window.addEventListener("resize", () => {
  if (!mobileQuery.matches) {
    closeMenu();
  }
});

document.addEventListener("click", (event) => {
  if (!siteNav || !mobileQuery.matches || !isMenuOpen()) {
    return;
  }
  if (!siteNav.contains(event.target)) {
    closeMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isMenuOpen()) {
    closeMenu();
  }
});

if (logoLink) {
  logoLink.addEventListener("click", () => {
    if (mobileQuery.matches) {
      closeMenu();
    }
  });
}

function toggleBackToTop() {
  if (!backToTopBtn) {
    return;
  }
  backToTopBtn.classList.toggle("is-visible", window.scrollY > 280);
}

if (backToTopBtn) {
  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (mobileQuery.matches && isMenuOpen()) {
      closeMenu();
    }
    try {
      localStorage.setItem(themeStorageKey, nextTheme);
    } catch (error) {
      // Ignore storage access issues and keep runtime theme state.
    }
  });
}

initializeTheme();
setMenuState(false);
setActivePage();
window.addEventListener("scroll", toggleBackToTop, { passive: true });
window.addEventListener("touchmove", toggleBackToTop, { passive: true });
window.addEventListener("wheel", toggleBackToTop, { passive: true });
toggleBackToTop();
initializeScrollReveals();
initializeTailoredMotion();
updateCinematicScroll();
window.addEventListener("scroll", updateCinematicScroll, { passive: true });
