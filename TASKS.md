# Autonomous Portfolio Upgrade Plan (`TASKS.md`)

> **Target Project:** `C:\Users\admminbaru\Documents\Adnaiz Website\adna-portofolio` (`https://adnaiz.site/`)  
> **Git Branch:** `auto-portfolio-upgrade` (isolated from `main`)  
> **Backup Archive:** `C:\Users\admminbaru\Documents\Adnaiz Website\backup_adna_portofolio.zip`  
> **Security Policy:** 100% static code analysis & local (`127.0.0.1` / `localhost`) testing only. Zero external requests to `https://adnaiz.site/`.

---

## I. Codebase Debloat, Asset Hygiene & Design Token Foundation

- [x] **Task 01:** Clean up workspace-specific IDE bloat (`.vscode/settings.json`), create a comprehensive `.gitignore`, and normalize repository file hygiene
- [x] **Task 02:** Audit and remove dead/orphan DOM & CSS rules (`.color-block` unstyled stub, obsolete TODO comments, redundant font imports) and establish a CSS Custom Property design token system (`--bg-primary`, `--bg-surface`, `--text-primary`, `--accent-primary`, `--accent-telemetry`, border/shadow tokens)
- [x] **Task 03:** Replace render-blocking third-party FontAwesome Kit script (`kit.fontawesome.com/0052d9b045.js`) with zero-dependency inline SVG iconography and accessible icon components
- [x] **Task 04:** Upgrade `images/site.webmanifest` PWA manifest metadata (`name`, `short_name`, `description`, `start_url`, `theme_color`, `background_color`) and optimize image attributes (`width`, `height`, `decoding="async"`, `fetchpriority`) for zero Cumulative Layout Shift (CLS)

---

## II. Navigation Chrome, Loading Experience & Physics Slider Engine Overhaul

- [x] **Task 05:** Overhaul the Unfolding Line Loader (`#loader-wrapper`) — streamline initial animation timing from 5.8s to 1.6s, add an interactive `Skip Intro` button, `sessionStorage` repeat-visit instant bypass, and `prefers-reduced-motion` accessibility bypass
- [x] **Task 06:** Build a persistent, responsive Glassmorphic Top Navigation Bar (`header.site-header`) visible across all 4 sections on both Desktop and Mobile, with numbered section links (`01 Home`, `02 About`, `03 Work`, `04 Contact`), active state indicator, and mobile quick-navigation bar
- [x] **Task 07:** Implement Dual-Theme Architecture (**Editorial Warm Ivory** `#FAF7F2` vs **Obsidian Studio Dark** `#0B0D13`) with a persistent header theme toggle (`localStorage` + system `prefers-color-scheme` sync)
- [x] **Task 08:** Upgrade the Horizontal Navigation Engine in `script.js` — add smart Mouse Wheel / Trackpad navigation (`wheel` event that respects inner scrollable containers), clickable `.slider-track` position jumping, and interactive section pagination dots
- [x] **Task 09:** Optimize the `requestAnimationFrame` spring-physics loop in `script.js` so it automatically sleeps at rest (`Math.abs(restingX - handleX) < 0.05 && Math.abs(velocityX) < 0.01`) and wakes only on interaction, eliminating idle CPU/GPU drain
- [x] **Task 10:** Add Keyboard Navigation & Accessibility HUD (`1`–`4` section shortcuts, `←`/`→` arrows, `T` theme toggle, `Esc` modal close, `aria-current="page"`, and an `aria-live="polite"` section announcer)

---

## III. Section 01 (Hero) & Section 02 (About & Technical Arsenal) Overhaul

- [x] **Task 11:** Redesign Section 01 (`Hero Page`) with Editorial Kinetic Typography, a live availability status pill (`Available for Select Engineering & Design Projects — 2026`), dual action CTAs (`Explore Featured Work` & `Initiate Contact`), and a live local time readout (`WIB · UTC+7`)
- [x] **Task 12:** Add an interactive Engineering & Design Metrics Strip on Section 01 highlighting core capabilities (`Full-Stack Architecture`, `Real-Time Telemetry`, `370+ Automated Tests`, `Zero-Slop UI Systems`)
- [ ] **Task 13:** Overhaul Section 02 (`About Page`) layout, typography, and 3D tilt portrait framing — style the layered architectural accent frame, add an interactive role badge (`Full-Stack Engineer & Creative Technologist`), and bound 3D tilt transforms smoothly
- [ ] **Task 14:** Add a Categorized Technical Arsenal Bento Grid to Section 02 (`Frontend & UI`: React 19, TypeScript 5.7, Tailwind CSS v4, Vite 7, HTML5/CSS3; `Backend & Data`: Python, FastAPI, Redis, SQLite/Prisma, REST/SignalR; `Security & Quality`: OWASP Hardening, Vitest, Python Unittest, Docker, GitHub Actions CI)
- [ ] **Task 15:** Add an Engineering Pillars & Focus Highlights strip to Section 02 with interactive capability cards (`Mission-Critical Dashboards`, `Interactive Web Experiences`, `Security-First Engineering`)

---

## IV. Section 03 (Featured Portfolio Showcase & F1 Telemetry Case Study)

- [ ] **Task 16:** Transform Section 03 (`#bridge-page` / `#portfolio-page`) from a 1-line placeholder into a responsive **Featured Engineering & Design Portfolio Showcase** with interactive category filter pills (`All`, `Full-Stack & Telemetry`, `Interactive Web`, `Security & Systems`)
- [ ] **Task 17:** Add Flagship Case Study #1 — **F1 Pit Wall: Full-Stack Telemetry & Championship Intelligence Platform** (FastAPI, React 19, TypeScript 5.7, Tailwind v4, Redis, FastF1/OpenF1, SignalR Live Timing Tower, 60fps Ghost Race Duel, Championship Simulator, 374 automated tests) with live telemetry preview visualization
- [ ] **Task 18:** Add Featured Case Studies #2, #3, and #4 — **ADNA. Kinetic Editorial Portfolio Engine (`adnaiz.site`)**, **Automated Security Hardening & Chaos Verification Suite**, and **Geospatial Circuit Vector & Sector Telemetry Engine** with tech-stack badges and measurable engineering outcomes
- [ ] **Task 19:** Build an accessible **Interactive Case Study Deep-Dive Modal (`#project-modal`)** displaying architecture highlights, key technical challenges solved, verification metrics, and stack breakdowns for each portfolio project
- [ ] **Task 20:** Implement smart internal vertical scrolling and responsive layout adaptation for Section 02 (`About`) and Section 03 (`Portfolio`) across Desktop, Tablet (`1024px`), and Mobile (`768px` / `480px`) viewports

---

## V. Section 04 (Contact Hub), Technical SEO & Local Security Pen-Testing

- [ ] **Task 21:** Overhaul Section 04 (`Contact Page`) with an interactive **Project Inquiry & Direct Message Composer** (Name, Email, Project Scope selector pills, Message body, smart `mailto:` generator, and 1-click `Copy Email` button with clipboard toast notification)
- [ ] **Task 22:** Upgrade the Social & Professional Presence directory on Section 04 (GitHub, LinkedIn, X/Twitter, Instagram, Direct Email) with high-contrast editorial cards and handle badges
- [ ] **Task 23:** Remediate Open Graph, Twitter Card, and Canonical SEO tags in `index.html` — replace the placeholder Imgur URL with `https://adnaiz.site/images/ADNA_OG.jpg`, add `<link rel="canonical" href="https://adnaiz.site/" />`, and complete `twitter:*` & `og:*` metadata
- [ ] **Task 24:** Add Schema.org JSON-LD Structured Data (`@graph` with `Person`, `WebSite`, and `ItemList` of `SoftwareApplication` portfolio works) in `index.html` for rich search engine & AI citation visibility
- [ ] **Task 25:** Create production `robots.txt` and `sitemap.xml` files for `https://adnaiz.site/`
- [ ] **Task 26:** **Local Security Audit & Patch #1 (DOM XSS, Reverse Tabnabbing & Input Sanitization):** Enforce `rel="noopener noreferrer"` on all external `target="_blank"` links, replace `innerHTML` character splitting in `script.js` with safe `textContent` DOM nodes, and add honeypot anti-bot + strict input validation on the contact composer
- [ ] **Task 27:** **Local Security Audit & Patch #2 (CSP, Referrer-Policy & HTTP Security Headers):** Add strict `<meta http-equiv="Content-Security-Policy">` and `<meta name="referrer" content="strict-origin-when-cross-origin">` in `index.html` plus deployment security header rules (`_headers` and `vercel.json`)
- [ ] **Task 28:** **Local Penetration Testing & End-to-End Verification Suite:** Execute local static & localhost HTTP security/quality verification (XSS/DOM sink scan, tabnabbing audit, CSP enforcement check, HTML/CSS/JS integrity, SEO schema validation, and responsive accessibility checks)
