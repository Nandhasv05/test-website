<p align="center">
  <img src="assets/readme-banner.svg" alt="Hanu Reddy Realty animated banner" width="100%" />
</p>

<p align="center">
  <b>Responsive 3D Real Estate Website</b><br/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/MAMP-921c1f?style=for-the-badge&logo=apache&logoColor=white" alt="MAMP" />
</p>

<p align="center">
  <a href="http://localhost:8888/website/"><b>🚀 Open Website</b></a> ·
  <a href="http://localhost:8888/website/readme.html"><b>✨ Animated README</b></a> ·
  <a href="http://localhost:8888/website/#view3d"><b>🏙 3D View</b></a>
</p>

---

## ✨ Animated README

For the full motion experience (typing text, floating cards, animated flow), open:

> **[http://localhost:8888/website/readme.html](http://localhost:8888/website/readme.html)**

This Markdown file also embeds animated SVGs that play on GitHub and most Markdown viewers.

<p align="center">
  <img src="assets/readme-flow.svg" alt="Animated HTML CSS JS Three.js flow" width="100%" />
</p>

---

## 🏠 Live local URL

With MAMP running (Apache on port **8888**):

```text
http://localhost:8888/website/
http://localhost:8888/website/readme.html
```

### Section anchors

| Section | Anchor |
|---------|--------|
| Home / Hero | `#home` |
| Featured Properties | `#properties` |
| 3D View | `#view3d` |
| Agents | `#agents` |
| Agents of the Month | `#agents-month` |
| Our Impact | `#presence` |
| Odyssey Ventures | `#odyssey` |
| Events | `#events` |
| Testimonials | `#testimonials` |
| Enquire | `#enquire` |

---

## 🔥 Features

- ⏳ Full-page **loading spinner** with brand mark
- 📱 Responsive header (desktop dropdowns + mobile drawer)
- 🔍 Hero search panel (`All` / `Buy` / `Rent`)
- 🎠 Featured properties orbit carousel (swipe / tilt / arrows)
- 🏗 **Interactive 3D View** (Three.js)
  - Villa / Tower / Office models
  - Orbit · Zoom · Pan
  - Floor focus
  - Auto-rotate
  - Day / Night lighting
  - Fullscreen mode
- 👥 Top Agents (Year + Month)
- 📊 Animated impact counters + city chips
- 🧩 Odyssey ventures carousel
- 📅 Events · Testimonials · Enquire form
- 💬 Floating WhatsApp + Call buttons

---

## 🛠 Tech stack

| Layer | Technology |
|-------|------------|
| Markup | HTML5 |
| Styles | CSS3 (custom properties, Flexbox, Grid, motion) |
| Logic | Vanilla JavaScript |
| 3D | Three.js `r160` + OrbitControls |
| Fonts | Outfit + Lato |
| Local host | MAMP / Apache |

> No build step. No npm install required.

---

## 📁 Project structure

```text
website/
├── index.html              # Main website (all sections)
├── readme.html             # ✨ Animated README page
├── README.md               # This file
├── css/
│   └── styles.css          # Design system + responsive styles
├── js/
│   ├── main.js             # Loader, nav, carousels, form, stats
│   └── view3d.js           # Three.js 3D property viewer
└── assets/
    ├── readme-banner.svg   # Animated README banner
    └── readme-flow.svg     # Animated stack flow
```

---

## 📑 Page sections (in order)

1. **Loader** — Dark overlay, brand, red spinner  
2. **Header** — Logo, menus, 3D View, Agents, Contact  
3. **Hero (`#home`)** — Full-bleed visual + glass search  
4. **Featured Properties (`#properties`)** — Listings + 3D CTA  
5. **3D View (`#view3d`)** — Immersive Three.js tour  
6. **Top Agents Of The Year (`#agents`)**  
7. **Top Agents Of The Month (`#agents-month`)**  
8. **Global Presence (`#presence`)** — Stats + cities  
9. **Hanu Reddy Odyssey (`#odyssey`)** — Ventures  
10. **Events (`#events`)**  
11. **Testimonials (`#testimonials`)**  
12. **Enquire (`#enquire`)**  
13. **Footer** — Explore, cities, office  
14. **FAB** — WhatsApp + Call  

---

## ▶️ How to run (MAMP)

1. Keep the project at:
   ```text
   C:\MAMP\htdocs\website
   ```
2. Start **MAMP** (Apache).
3. Open:
   ```text
   http://localhost:8888/website/
   ```
4. Open animated docs:
   ```text
   http://localhost:8888/website/readme.html
   ```

### Alternative static server

```bash
python -m http.server 8080
# or
npx serve .
```

> Serve over `http://` (not `file://`) so Three.js ES modules load correctly.

---

## 🕹 3D viewer controls

| Control | Action |
|---------|--------|
| Drag | Orbit / rotate |
| Scroll | Zoom |
| Right-drag | Pan |
| Villa / Tower / Office | Switch model |
| Floor buttons | Focus a level |
| Auto Rotate | Toggle spin |
| Lighting | Day ↔ Night |
| Reset Camera | Default framing |
| Fullscreen 3D | Immersive modal |
| `Esc` | Close fullscreen |

Source: `js/view3d.js`

---

## 🎨 Design tokens

| Token | Value | Use |
|-------|-------|-----|
| Brick red | `#921c1f` | Brand / CTAs |
| Page background | `#f9f8f6` | Surfaces |
| Text dark | `#373f55` | Headings |
| Text body | `#617196` | Body copy |
| Dark stage | `#0d0f14` | Loader / 3D |

Defined in `:root` inside `css/styles.css`.

---

## 🧩 Customize

- Content → `index.html`
- Colors / motion → `css/styles.css`
- 3D models → `js/view3d.js`
- Animated docs → `readme.html` + `assets/*.svg`
- Contact / WhatsApp / email → footer + FAB links

---

## 🌐 Browser support

- Chrome · Edge · Firefox · Safari (recent)
- WebGL required for 3D viewer
- Responsive from ~360px to large desktop

---

## 🙌 Credits

- Design reference: [Hanu Reddy Realty](https://www.hanureddyrealty.com/)
- 3D engine: [Three.js](https://threejs.org/)
- Sample photography: Unsplash

This is a front-end demo / learning build and is **not** an official Hanu Reddy Realty product.

---

## 📄 License

For personal, educational, and portfolio use.  
Brand names and trademarks belong to their respective owners.
