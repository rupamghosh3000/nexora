# NEXORA — Student Technical Event Portal

> **DISCOVER. BUILD. COMPETE.**

NEXORA is a student-focused technical event management & discovery portal engineered for **CodeForge WebSprint 2026**. 

Built with WebGL 3D graphics, GLSL shaders, real-time search/filtering, a dynamic Smart Event Match recommendation engine, LocalStorage persistence, verified digital registration passes, and dark/light theme switching.

---

## 🌟 Key Features

### 1. 3D Spatial Environment & WebGL Shaders
- **Interactive Three.js Scene**: Floating 3D technical objects (Terminal Box, AI Brain Icosahedron, Cyber Torus Ring, Octahedron Gem, Quantum Node) featuring physics-inspired mouse repulsion/attraction, scroll pitch, and active category highlighting.
- **Atmospheric GLSL Shader Background**: WebGL 2D Simplex noise dark void shader with dynamic mouse lighting refraction.

### 2. Real-Time Event Discovery & Filtering
- **Dynamic Search**: Instant, case-insensitive keyword search across event titles, descriptions, categories, and technology tags.
- **Category Filter Pills**: Filter events by category (`HACKATHON`, `CODING`, `AI / ML`, `WEB DEVELOPMENT`, `CYBERSECURITY`, `ROBOTICS`, `CLOUD`, `WORKSHOP`).
- **Event Detail Modals**: Deep-dive into event specifications, eligibility, team size, prize pools, date/time/venue, and direct registration CTAs.

### 3. Smart Event Match (Custom Recommendation Engine)
- Select your core tech interests (AI / ML, WebGL, Cybersecurity, Robotics, etc.).
- A transparent scoring algorithm dynamically calculates match percentages (`95% MATCH`) and highlights corresponding 3D spatial nodes.

### 4. Event Registration & Verified Digital Passes (`MY PASSES`)
- **Custom Client-side Validation**: Inline validation for Full Name, Email (regex checked), Institution/College, Event selection, and optional Team Name.
- **Digital Ticket Generation**: Generates unique ticket badges (e.g. `TICKET #NEX-842910`) upon submission.
- **My Passes Dashboard (`#view-passes`)**: Dedicated section displaying confirmed event passes, attendee specifications, venue details, simulated barcodes, and pass cancellation controls.

### 5. Live Flagship Event Countdown
- Real-time interval timer (`DAYS`, `HOURS`, `MINUTES`, `SECONDS`) counting down to the flagship Aethersignal Hackathon 2026.

### 6. Dark / Light Theme System & LocalStorage Persistence
- Sleek spatial dark mode by default with one-click toggle to crisp Light Mode.
- Saved bookmarks, registrations, and theme selection persist across page reloads via `localStorage`.

### 7. Micro-Interactions & Desktop Custom Pointer
- Desktop cursor dot & trailing ring with state-aware text prompts (`JOIN`, `VIEW`, `OPEN`).

---

## 🛠️ Technology Stack

| Layer | Technology Used |
| :--- | :--- |
| **Frontend Core** | HTML5, JavaScript (ES6+ Modules), CSS3 |
| **Styling & UI** | Design System CSS Tokens, Tailwind CSS CDN |
| **3D & Shaders** | Three.js (r128), WebGL GLSL Fragment Shaders |
| **Typography** | Google Fonts (`Bebas Neue`, `Hanken Grotesk`, `JetBrains Mono`) |
| **Icons** | Google Material Symbols Outlined |
| **Storage** | Client-Side `localStorage` (`nexora_saved_events`, `nexora_registrations`, `nexora_theme`) |
| **Hosting Config** | Netlify Static Configuration (`netlify.toml`) |

---

## 📁 Project Directory Structure

```text
stitch_nexora_tech_event_universe/
├── index.html              # Main SPA Entry Point
├── netlify.toml            # Netlify Static SPA Deployment Configuration
├── README.md               # Project Documentation
├── css/
│   └── styles.css          # Design System Stylesheet & Light/Dark Theme Tokens
└── js/
    ├── app.js              # Core SPA Router & Navigation Controller
    ├── data.js             # Centralized Technical Event Dataset (9 Events)
    ├── storage.js          # LocalStorage API Wrapper (Saved Events, Registrations, Theme)
    ├── three-scene.js      # Three.js 3D WebGL Canvas Manager & Object Physics
    ├── shader-bg.js        # WebGL GLSL Atmospheric Shader Background Canvas
    ├── events.js           # Search Engine, Category Chips, Cards & Detail Modal
    ├── smart-match.js      # Smart Match Recommendation Engine & Scoring Algorithm
    ├── registration.js     # Form Validation, Ticket Generation & My Passes Renderer
    ├── countdown.js        # Real-time Interval Countdown Timer
    └── cursor.js           # Interactive Desktop Custom Pointer
```

---

## 🚀 Local Setup Instructions

No build step, node modules, or external backend setup required!

1. **Clone or Download the Repository**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/nexora.git
   cd nexora
   ```

2. **Serve Locally**:
   Using Python:
   ```bash
   py -m http.server 8080
   ```
   Or using Node / Serve:
   ```bash
   npx serve -l 8080 .
   ```

3. **Open in Browser**:
   Navigate to `http://localhost:8080/` in any modern web browser.

---

## 🌐 Netlify Deployment

1. Sign into [Netlify](https://app.netlify.com/).
2. Drag and drop the project folder directly into the **Sites** dashboard, **OR** import the GitHub repository.
3. Leave build settings default (**Publish Directory**: `.`, **Build Command**: blank).
4. Netlify will deploy the application instantly!

---

## 📋 CodeForge WebSprint 2026 Requirements Checklist

- [x] Responsive web application (Desktop, Laptop, Tablet, Mobile)
- [x] Discovery & registration for technical events (Minimum 6 events; NEXORA provides 9)
- [x] HTML / CSS / JavaScript-based frontend (No backend required)
- [x] Search by event name & keyword
- [x] Filter by category
- [x] Registration form with Name, Email, College, Event selection & custom validation
- [x] Dark mode / Light mode toggle & LocalStorage persistence
- [x] Animated UI & WebGL 3D experience
- [x] Custom Feature: Smart Event Match & Digital Verified Passes (`MY PASSES`)

---

### 📜 License & Credits

Built for **CodeForge WebSprint 2026**. Designed & engineered for student developers worldwide.
