# Inkfold Studio

> Websites, drawn by hand. Built to perform.

Inkfold is an animated, single-page landing site for a creative web studio with a
hand-drawn, sketchbook look. It uses smooth scrolling, scroll-triggered animations,
a custom ink cursor, and a few interactive 3D / canvas touches.

It is built with **React + Vite**, so it is fast to run locally and easy to deploy.

---

## ✨ Features

- **Smooth scrolling** powered by [Lenis](https://github.com/darkroomengineering/lenis)
- **Scroll & hover animations** powered by [GSAP](https://gsap.com/) + ScrollTrigger
- **3D / WebGL touches** via [Three.js](https://threejs.org/) and
  [react-three-fiber](https://r3f.docs.pmnd.rs/)
- **Custom "ink" cursor** that follows the mouse
- **Magnetic buttons** (elements gently pull toward the cursor)
- Sectioned layout: Hero → Services → Craft → Grid → Sketchbook → Why Us → Contact

---

## 🛠️ Tech Stack

| Tool | What it does |
|------|--------------|
| [React 19](https://react.dev/) | UI library (the components) |
| [Vite](https://vite.dev/) | Dev server + build tool (fast reloads) |
| [GSAP](https://gsap.com/) | Animations and scroll effects |
| [Lenis](https://github.com/darkroomengineering/lenis) | Smooth scrolling |
| [Three.js](https://threejs.org/) + [react-three-fiber](https://r3f.docs.pmnd.rs/) | 3D / WebGL |
| [ESLint](https://eslint.org/) | Code linting |

---

## ✅ Prerequisites

Before you start, install **[Node.js](https://nodejs.org/)** (version **18 or newer**).
This automatically gives you `npm`, which we use to install and run the project.

Check that it worked by running:

```bash
node -v
npm -v
```

Both commands should print a version number.

---

## 🚀 Getting Started

**1. Get the code** (clone with git, or download the ZIP and unzip it):

```bash
git clone https://github.com/<your-username>/inkfold.git
cd inkfold
```

**2. Install dependencies** (downloads everything the project needs):

```bash
npm install
```

**3. Start the development server:**

```bash
npm run dev
```

Vite will print a local URL — usually **http://localhost:5173**.
Open it in your browser. The page reloads automatically when you edit a file.

To stop the server, press `Ctrl + C` in the terminal.

---

## 📜 Available Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the local dev server with hot reload |
| `npm run build` | Build an optimized version for production (output goes to `dist/`) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Check the code for errors and style issues |

---

## 📁 Project Structure

```
inkfold/
├── index.html              # Page shell (fonts, root div)
├── public/                 # Static files served as-is (icons, favicon)
├── src/
│   ├── main.jsx            # App entry point — mounts React
│   ├── App.jsx             # Root component — lays out all sections
│   ├── fx.js               # Shared animation helpers (e.g. magnetize)
│   ├── index.css           # Global styles
│   ├── App.css             # App-level styles
│   ├── assets/             # Images used in the app (hero, logos)
│   └── components/         # Each section / piece of the page
│       ├── Hero.jsx        # Top banner
│       ├── TornServices.jsx
│       ├── CraftRing.jsx
│       ├── CircleGrid.jsx
│       ├── Sketchbook.jsx
│       ├── WhyUs.jsx
│       ├── Contact.jsx     # Contact section
│       └── InkCursor.jsx   # Custom mouse cursor
├── vite.config.js          # Vite configuration
├── eslint.config.js        # ESLint rules
└── package.json            # Project info, dependencies, and scripts
```

Each component in `src/components/` has a matching `.css` file for its styles.

---

## 🌐 Building & Deploying

To create a production build:

```bash
npm run build
```

This generates a `dist/` folder with static files. You can host that folder on any
static host such as **[Vercel](https://vercel.com/)**, **[Netlify](https://www.netlify.com/)**,
or **GitHub Pages**.

To preview the build locally before deploying:

```bash
npm run preview
```

---

## 🧩 Troubleshooting

- **`npm: command not found`** → Node.js isn't installed. Install it from
  [nodejs.org](https://nodejs.org/).
- **Port 5173 already in use** → Stop the other process, or Vite will offer a different
  port automatically.
- **Blank page or errors after pulling new code** → Re-run `npm install`, then `npm run dev`.

---

## 📄 License

This project is currently unlicensed (all rights reserved by default).
If you want others to reuse it, add a license file (for example, an
[MIT license](https://choosealicense.com/licenses/mit/)).
