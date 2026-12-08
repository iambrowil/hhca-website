/* Holy Heart Christian Academy — site behaviour
   1. Mobile navigation (toggle, Escape, outside click, resize cleanup)
   2. Footer year
   3. Sticky header shadow on scroll
   4. Active navigation link highlighting
   5. Gallery and News sliders (content comes from the /data folder)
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


/* ---------- 5. Gallery and News sliders ----------
   Content comes from JSON files in the /data folder. Every entry has a
   date, and the slider always shows the newest first on the left, no matter
   what order the entries are in the file. Text is inserted with textContent
   (never as HTML), so nothing typed in an admin page can inject code. */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const dateFormatter = new Intl.DateTimeFormat("en-PH", { year: "numeric", month: "short", day: "numeric" });

/** Reads "YYYY-MM-DD" as a local date, so the day never shifts by timezone. */
const parseDate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
};

/** Accepts only normal web addresses. Blocks "javascript:" and similar. */
const safeUrl = (value) => {
  if (!value || typeof value !== "string") return null;
  try {
    const url = new URL(value, window.location.href);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch (error) {
    return null;
  }
};

/** Recognises YouTube and Facebook video links. Other links are ignored. */
const parseVideo = (value) => {
  const url = safeUrl(value);
  if (!url) return null;
  const parsed = new URL(url);
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
  const youtubeId = /^[A-Za-z0-9_-]{6,}$/;

  if (host === "youtu.be") {
    const id = parsed.pathname.split("/")[1];
    if (!youtubeId.test(id)) return null;
    return {
      provider: "YouTube",
      watch: url,
      embed: `https://www.youtube-nocookie.com/embed/${id}`,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === "youtube.com" || host.endsWith(".youtube.com")) {
    let id = parsed.searchParams.get("v");
    if (!id) {
      const match = /^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{6,})/.exec(parsed.pathname);
      if (match) id = match[1];
    }
    if (!id || !youtubeId.test(id)) return null;
    return {
      provider: "YouTube",
      watch: url,
      embed: `https://www.youtube-nocookie.com/embed/${id}`,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === "fb.watch" || host === "facebook.com" || host.endsWith(".facebook.com")) {
    const isPost = /\/(posts|permalink\.php|story\.php)/.test(parsed.pathname) || parsed.searchParams.has("story_fbid");
    const plugin = isPost ? "post" : "video";
    return {
      provider: "Facebook",
      watch: url,
      embed: `https://www.facebook.com/plugins/${plugin}.php?href=${encodeURIComponent(url)}&show_text=false`,
      thumbnail: null,
    };
  }

  return null;
};

/** Small helper: create an element with a class and plain text. */
const makeEl = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
};

/** Builds one card. Used by both the gallery and the news slider. */
const buildSlide = (item, date, index, kind) => {
  const slide = makeEl("article", "slide");
  const media = makeEl("div", "slide-media");
  const video = parseVideo(item.video_url);
  const title = kind === "news" && item.title ? String(item.title) : "";
  const caption = item.caption ? String(item.caption) : "";
  const videoLabel = title || caption || "school video";

  const showPlaceholder = (text) => media.append(makeEl("span", "slide-empty", text));
  const addImage = (src, alt) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => {
      img.remove();
      media.prepend(makeEl("span", "slide-empty", video ? "VIDEO" : "PHOTO PLACEHOLDER"));
    });
    media.append(img);
  };

  const imageUrl = safeUrl(item.image);
  if (imageUrl) {
    addImage(imageUrl, item.alt ? String(item.alt) : "");
  } else if (video && video.thumbnail) {
    /* YouTube supplies a thumbnail, so a separate cover image is optional. */
    addImage(video.thumbnail, "");
  } else {
    showPlaceholder(video ? "VIDEO" : "PHOTO PLACEHOLDER");
  }

  if (index === 0) media.append(makeEl("span", "slide-badge", "LATEST"));

  if (video) {
    const play = makeEl("button", "slide-play");
    play.type = "button";
    play.setAttribute("aria-label", `Play video: ${videoLabel}`);
    play.append(makeEl("span", "slide-play-icon"));

    play.addEventListener("click", () => {
      /* The player is only loaded after a click, so the page stays fast. */
      const iframe = document.createElement("iframe");
      iframe.className = "slide-embed";
      iframe.src = video.provider === "YouTube"
        ? `${video.embed}?autoplay=1&rel=0`
        : `${video.embed}&autoplay=true`;
      iframe.title = `${videoLabel} (${video.provider} video)`;
      iframe.loading = "lazy";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      media.replaceChildren(iframe);
      iframe.focus();
    });

    media.append(play);
  }

  slide.append(media);

  const body = makeEl("div", "slide-body");

  if (date) {
    const time = makeEl("time", "slide-date", dateFormatter.format(date));
    time.dateTime = String(item.date).slice(0, 10);
    body.append(time);
  }

  if (title) body.append(makeEl("h3", "slide-title", title));
  if (caption) body.append(makeEl("p", "slide-text", caption));

  if (video) {
    const videoLink = makeEl("a", "slide-link", `Watch on ${video.provider} ↗`);
    videoLink.href = video.watch;
    videoLink.target = "_blank";
    videoLink.rel = "noopener noreferrer";
    body.append(videoLink);
  }

  const postUrl = safeUrl(item.facebook_url);
  if (kind === "news" && postUrl && (!video || postUrl !== video.watch)) {
    const link = makeEl("a", "slide-link", "Read on Facebook ↗");
    link.href = postUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    body.append(link);
  }

  slide.append(body);
  return slide;
};

/** Loads the JSON file, sorts newest first, and wires up the arrows. */
const initSlider = async (root) => {
  const track = root.querySelector(".slider-track");
  const prev = root.querySelector('[data-dir="-1"]');
  const next = root.querySelector('[data-dir="1"]');
  const source = root.dataset.src;
  const kind = root.dataset.slider;

  if (!track || !prev || !next || !source) return;

  const showMessage = () => {
    track.replaceChildren(makeEl("p", "slider-status", root.dataset.empty || "Content is coming soon."));
    prev.disabled = true;
    next.disabled = true;
  };

  let items = [];
  try {
    const response = await fetch(source, { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    items = Array.isArray(data.items) ? data.items.filter((item) => item && typeof item === "object") : [];
  } catch (error) {
    showMessage();
    return;
  }

  /* Newest first. Entries without a valid date go to the end. */
  const entries = items
    .map((item) => ({ item, date: parseDate(item.date) }))
    .sort((a, b) => (b.date ? b.date.getTime() : 0) - (a.date ? a.date.getTime() : 0));

  if (!entries.length) {
    showMessage();
    return;
  }

  const cards = entries.map(({ item, date }, index) => buildSlide(item, date, index, kind));
  track.replaceChildren(...cards);

  /* Cards fade up as they come into view */
  if ("IntersectionObserver" in window) {
    track.classList.add("js-reveal");
    const revealObserver = new IntersectionObserver(
      (observed) => {
        observed.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { root: track, threshold: 0.15 }
    );
    cards.forEach((card, index) => {
      card.style.transitionDelay = `${(index % 4) * 70}ms`;
      revealObserver.observe(card);
    });
  }

  /* Arrow buttons: left = newer, right = older */
  const updateButtons = () => {
    const maxScroll = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= maxScroll;
  };

  const slideBy = (direction) => {
    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.85, 240),
      behavior: reduceMotion.matches ? "auto" : "smooth",
    });
  };

  prev.addEventListener("click", () => slideBy(-1));
  next.addEventListener("click", () => slideBy(1));
  track.addEventListener("scroll", updateButtons, { passive: true });
  window.addEventListener("resize", updateButtons);
  updateButtons();
};

document.querySelectorAll("[data-slider]").forEach((root) => {
  initSlider(root);
});
