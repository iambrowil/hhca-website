/* Holy Heart Christian Academy — site behaviour
   1. Mobile navigation (toggle, Escape, outside click, resize cleanup)
   2. Footer year
   3. Sticky header shadow on scroll
   4. Active navigation link highlighting
*/

/* ---------- 1. Mobile navigation ---------- */
/** @type {HTMLButtonElement | null} */
const menuButton = document.querySelector(".menu-toggle");

/** @type {HTMLElement | null} */
const navigation = document.querySelector("#primary-nav");

if (menuButton && navigation) {
  const mobileQuery = window.matchMedia("(max-width: 1040px)");

  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  };

  const openMenu = () => {
    menuButton.setAttribute("aria-expanded", "true");
    navigation.classList.add("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  /* Close after tapping a link */
  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  /* Escape closes the menu and returns focus to the button */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuButton.focus();
    }
  });

  /* A click outside the menu closes it */
  document.addEventListener("click", (event) => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    if (!isOpen) return;
    if (!(event.target instanceof Node)) return;
    if (navigation.contains(event.target) || menuButton.contains(event.target)) return;
    closeMenu();
  });

  /* Reset the menu state when the layout grows back to desktop */
  mobileQuery.addEventListener("change", (event) => {
    if (!event.matches) closeMenu();
  });
}

/* ---------- 2. Footer year ---------- */
/** @type {HTMLElement | null} */
const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

/* ---------- 3. Sticky header shadow ---------- */
const siteHeader = document.querySelector(".site-header");

if (siteHeader) {
  const updateHeader = () => {
    siteHeader.classList.toggle("scrolled", window.scrollY > 10);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

/* ---------- 4. Active navigation link highlighting ---------- */
const navLinks = [...document.querySelectorAll(".primary-nav a")];

/* Only follow in-page links, and read them with getElementById so any id is safe */
const trackedSections = navLinks
  .map((link) => {
    const href = link.getAttribute("href") || "";
    return href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
  })
  .filter(Boolean);

if (trackedSections.length) {
  const setActive = (id) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  /* The active section is the last one whose top has passed 35% of the
     viewport. This switches at the right moment even when two neighbouring
     sections are on screen at the same time. */
  const updateActive = () => {
    const marker = window.innerHeight * 0.35;
    let current = null;

    trackedSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) current = section;
    });

    setActive((current || trackedSections[0]).id);
  };

  let ticking = false;
  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      ticking = false;
      updateActive();
    });
  };

  updateActive();
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
}
