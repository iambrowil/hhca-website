# Holy Heart Christian Academy website

A responsive one-page public website for Holy Heart Christian Academy
(1957 Juan Luna Street, Tondo, Manila).

## Files

```
hhca-website/
├── index.html            Page structure and all text content
├── css/
│   └── style.css         All visual design and responsive layout
├── js/
│   └── script.js         Menu, header, active-link and footer-year behaviour
├── assets/
│   ├── hhca-logo.webp    School emblem (header and footer)
│   └── hero-lobby.webp   Hero background photo
└── README.md
```

Everything is plain HTML, CSS and JavaScript — there is no build step and no
framework.

## Features

- **Responsive layout** with breakpoints for desktop, tablet (`850px`) and
  phone (`620px`).
- **Sticky header** that gains a soft shadow once the page is scrolled.
- **Mobile navigation** that toggles open, closes on link tap, outside click or
  the `Escape` key, and returns focus to the menu button.
- **Active navigation highlighting** that follows the section you are reading
  (based on scroll position; no library needed).
- **Hero section** using `assets/hero-lobby.webp` with a maroon vignette,
  centred decorative circles and readable text.
- **Sections:** About (expandable Mission / Vision / School history), HHCA at a
  glance, Academics, Admissions, Student Life, Photo gallery, Announcements,
  News and Contact.
- **Automatic footer year.**
- **Accessibility touches:** skip link, visible keyboard focus, labelled
  navigation and menu button, decorative images/icons hidden from screen
  readers, reduced-motion support, and text colours chosen for contrast.
- **Commented hero video placeholder** for a future 20–30 second school clip.

## Preview locally

Open `index.html` in a browser. If you have Python 3 installed, you can also
run a small local server from this folder:

```sh
cd /public/hhca-website
python3 -m http.server 8000   # then open http://localhost:8000
```

Any other static server also works. A server is recommended so relative paths
behave the same way as on the live site.

## Published site

- Repository: <https://github.com/iambrowil/hhca-website>
- Live site (GitHub Pages): <https://iambrowil.github.io/hhca-website/>

Pushing to the `main` branch updates the live site automatically (allow about a
minute, then refresh).

## Editing quick guide

- **Text** lives in `index.html`.
- **Colours and spacing** start in the `:root` design tokens at the top of
  `css/style.css`.
- **Behaviour** lives in `js/script.js`.
- To replace a photo, overwrite the file in `assets/` using the same filename,
  or update the `src` / `url(...)` path in the HTML / CSS.

## Current limitations

- Mission, vision, school history, statistics, programs and news cards are
  **placeholders** and must be replaced with verified, school-approved content.
- Photos in the gallery, student-life and news areas are **placeholders**.
  Use only images approved by the school, with parent/guardian permission for
  students.
- Contact and enrollment currently link to the school's **Facebook page**;
  there is no contact form, email address or phone number on the page.
- There is **no login, student records, grades, attendance or database**, and
  no forms that collect personal information.
- The page uses `<meta name="robots" content="noindex, nofollow">`, so search
  engines are asked not to index it while it is a draft.
- Fonts are loaded from Google Fonts, so the page needs an internet connection
  to show the intended typefaces (system fallbacks are used offline).

## Before going fully public

1. Verify all school history, programs and statistics with the administration.
2. Replace introductory copy with approved school messaging.
3. Add approved photographs with the required permissions.
4. Add verified contact details (phone/email) if the school wants them public.
5. Add a privacy notice before introducing any forms or student information.
6. Remove the `noindex, nofollow` meta tag once the site is ready to be found.
