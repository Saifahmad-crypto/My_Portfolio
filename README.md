# Saif Ahmad — Interactive Developer Portfolio

<p align="center">
  <img src="og-banner.jpg" alt="Saif Ahmad - Full-Stack Web Developer" width="100%" />
</p>

<p align="center">
  <a href="https://saifahmad-portfolio.vercel.app/"><strong>Live Portfolio (Vercel)</strong></a> &bull;
  <a href="https://saifahmad-crypto.github.io/My_Portfolio/">GitHub Pages Mirror</a> &bull;
  <a href="https://github.com/Saifahmad-crypto">GitHub</a> &bull;
  <a href="https://www.linkedin.com/in/saif-ahmad-tech">LinkedIn</a>
</p>

An interactive **10-slide torn-paper portfolio deck** built from scratch with zero CSS frameworks — designed to feel tactile, fast, and responsive across desktop, tablet, and mobile.

---

## Highlights & Features

- **10-Slide Interactive Deck**: Smooth keyboard (`←` / `→`), wheel, touch-swipe, and dot navigation with URL hash history (`#cover`, `#about`, `#projects`, `#connect`).
- **Quick Slide Map (`G` or `01/10 ▾`)**: Jump to any slide in one tap from an overview grid.
- **Interactive Dev Terminal (`Ctrl+K` or `~`)**: Built-in command shell (`help`, `whoami`, `skills`, `projects`, `github`, `contact`, `goto <1-10>`).
- **5-Track Music Switcher**: Muted by default with zero autoplay; plays only on tap with track selector and next-track controls.
- **Project Preview Modal**: `← Prev / Next →` project switching, lazy-loaded live iframe (`PyVerse`), and screenshot fallback banners for CSP-restricted apps (`sudo spandr`, `voxtrace`).
- **Live GitHub Stats**: Fetches public repo stats with a 20-minute `localStorage` cache and graceful fallback.
- **Fast & Offline-Ready**: Minified CSS/JS (`styles.min.css`, `script.min.js`), Vercel immutable cache headers (`vercel.json`), Service Worker (`sw.js`), custom `404.html`, and SEO/OpenGraph metadata (`Person` JSON-LD + `sitemap.xml`).

---

## Featured Projects

| Project | Focus | Live Link |
| :--- | :--- | :--- |
| **sudo spandr** | AI Email Threat Detection & Forensics (College Hackathon Pick — contributed to UI/UX research, interface planning & design) | [sudospandrsce.vercel.app](https://sudospandrsce.vercel.app/#/overview) |
| **voxtrace** | Voice Analysis Platform Prototype (contributed to frontend UI, UX exploration & documentation) | [voxtrace.vercel.app](https://voxtrace.vercel.app/) |
| **pyverse ai tutor** | Interactive Python Learning Platform | [pyversesaif.vercel.app](https://pyversesaif.vercel.app/) |

---

## Tech Stack

- **Frontend**: HTML5, CSS3 (custom properties, responsive grid/flex, SVG torn-paper edges), Vanilla JavaScript (ES6+)
- **Programming**: C, Python (`learning, built PyVerse`)
- **Tooling & Hosting**: Git, GitHub, VS Code, Vercel

---

## Run Locally

```bash
git clone https://github.com/Saifahmad-crypto/saif_portfolio.git
cd saif_portfolio
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
