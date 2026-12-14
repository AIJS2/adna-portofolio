# ADNA. — Portfolio

Personal portfolio of **Abdul Aziz Adnan (Aziz)** — a horizontal, editorial-style site with a little controlled chaos.

**Live:** [adnaiz.site](https://adnaiz.site)

![ADNA. portfolio hero](docs/preview.webp)

## Highlights

- **Horizontal page navigation** — spring-physics slider, keyboard arrows, mouse wheel, touch swipe, and mobile page buttons. Arrow keys and swipes are ignored while typing or when a dialog is open.
- **Case-study modal** — project cards open an accessible dialog (focus moves in, Tab stays inside, Esc closes and returns focus) with tags, highlights, screenshots, and links.
- **Contact form** — Netlify Forms with a honeypot field and Netlify's built-in spam filtering; topic chips prefill the subject.
- **Fast and light** — no framework, no build step, no third-party JavaScript. Icons are an inline SVG sprite, images are WebP and lazy-loaded.
- **Accessible** — WCAG-contrast color tokens, keyboard-operable cards, visible focus styles, and `prefers-reduced-motion` support.
- **Hardened headers** — strict Content Security Policy (`script-src 'self'`), `X-Frame-Options`, and friends via Netlify `_headers`.

Lighthouse (mobile, live site): Accessibility 100 · Best Practices 100 · SEO 100.

## Stack

Plain HTML, CSS, and JavaScript, deployed on Netlify.

```
index.html      single-page site (4 horizontal sections + project modal)
style.css       layout, motion system, and responsive rules
script.js       navigation, slider physics, modal, and contact form logic
404.html        branded not-found page
_headers        security and cache headers for Netlify
images/         favicons, profile photo, OG image, project screenshots
```

## Run locally

Any static file server works:

```bash
python -m http.server 8080
```

Then open <http://localhost:8080>. The contact form only submits on Netlify; locally it shows the error message.

## Deploy

Pushes to `main` deploy automatically on Netlify. Netlify detects the `contact` form at build time.

## Credits

- Icons: [Font Awesome Free 6.7.2](https://fontawesome.com) (CC BY 4.0), inlined as SVG.
- Fonts: Poppins, Montserrat, Playfair Display, and Source Code Pro via Google Fonts.

Featured project: [ANALYZIZ — F1 Analytics](https://github.com/AIJS2/adnaizf1).
