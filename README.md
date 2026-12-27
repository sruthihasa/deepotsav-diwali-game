# 🪔 Jyoti Path: The Diwali Light Weaver

An interactive 2D optical puzzle game celebrating **Diwali (The Festival of Lights)**, built with HTML5 Canvas, Vanilla ES6 JavaScript, and the Web Audio API.

---

## 1. Project Overview & Objectives
**Jyoti Path** transforms the core spiritual symbolism of Diwali—the triumph of light over darkness (*Tamaso Ma Jyotirgamaya*)—into a tactile light-weaving puzzle. Rather than relying on generic arcade tropes, players strategically arrange brass mirrors and lotus crystal prisms across dark temple courtyards to guide sacred flames into every unlit clay *Diya*.

### Key Objectives
* Deliver a distinctive, culturally rooted gameplay mechanic with zero external runtime dependencies.
* Combine spatial optical puzzles with procedural particle effects and synthesized Bhupali Raga audio feedback.
* Provide instant browser playability suitable for static web hosting (GitHub Pages, Vercel, Netlify).

---

## 2. Festival Theme & Concept
During Diwali, homes and temple courtyards are illuminated with rows of clay oil lamps (*Diyas*) and vibrant floor patterns (*Rangoli*) to welcome prosperity and dispel the darkness of *Amavasya* (the new moon night).

In **Jyoti Path**:
* **Sacred Source Lamps:** Represent the primary hearth flame from which all festival lamps are lit.
* **Brass Mirrors (`/` and `\`):** Traditional polished metal reflectors used to angle light around dark obsidian courtyard pillars.
* **Lotus Crystal Prisms:** Sacred geometric crystals that refract a single beam of light into two perpendicular rays.
* **Rangoli Bonus Petals:** Intricate floral floor art that awards bonus blessings when illuminated by passing light beams.

---

## 3. Gameplay Mechanics & Features
* **5 Handcrafted Courtyards:** Progressive difficulty introducing obsidian barriers, twin light sources, and multi-prism refraction networks.
* **Tactile Mirror Controls:**
  * **Left-Click Empty Tile:** Place a brass mirror (within each courtyard's mirror budget).
  * **Left-Click Placed Mirror:** Toggle orientation between `45°` (`/`) and `135°` (`\`).
  * **Right-Click Placed Mirror:** Reclaim the mirror back into inventory.
* **Procedural Web Audio Synthesizer:** Plays notes from *Raga Bhupali* (an auspicious evening Indian pentatonic scale) as Diyas ignite, requiring zero external `.mp3` or `.wav` files.
* **Dynamic Particle & Glow Engine:** Real-time flame flicker, radial light halos, spark bursts upon ignition, and celebratory fireworks upon clearing a courtyard.

---

## 4. Technology Stack & Tools
* **Frontend & Rendering:** HTML5 `<canvas>` (2D Context), CSS3 Custom Properties & Backdrop Filters
* **Game Logic:** Vanilla JavaScript (ES6 Modules)
* **Audio Engine:** Native Browser Web Audio API (`AudioContext` oscillator synthesis)
* **Deployment:** Static web bundle compatible with GitHub Pages, Vercel, and Netlify

---

## 5. System Architecture & Project Structure
The codebase separates rendering, optical raycasting, level data, and audio synthesis into clean, modular ES6 files:

```text
diwali-light-weaver/
├── index.html          # Main application shell, HUD, and modal overlays
├── css/
│   └── style.css       # Festive dark-indigo & gold UI theme, responsive layout
├── js/
│   ├── main.js         # Game loop, canvas renderer, particle system, input handlers
│   ├── raytracer.js    # Grid-based optical beam propagation, reflection & prism splitting
│   ├── levels.js       # 5 structured Diwali courtyard puzzle definitions
│   └── audio.js        # Procedural Web Audio synthesizer (Raga Bhupali chimes & SFX)
├── LICENSE             # MIT License
└── README.md           # Project documentation
```

---

## 6. Installation, Setup & Execution Instructions

### Running Locally
Because the project uses native ES6 JavaScript modules (`type="module"`), serve the folder over a local HTTP server:

1. **Clone or extract the repository:**
   ```bash
   cd diwali-light-weaver
   ```
2. **Start a local server (choose any option):**
   * **Using Python:**
     ```bash
     python -m http.server 8080
     ```
   * **Using Node.js (`npx`):**
     ```bash
     npx serve .
     ```
3. Open `http://localhost:8080` in any modern web browser.

### Deploying Online (Vercel / Netlify / GitHub Pages)
1. Push this folder to a **Public GitHub Repository**.
2. Go to **Settings → Pages** in GitHub, select the `main` branch and `/ (root)` folder, and click **Save** (or import the repo directly into Vercel/Netlify with zero build configuration).

---

## 7. Credits & References
* **Game Design, Code, Procedural Vector Art & Web Audio Synth:** Created originally for the Festival-Based Game Development Challenge.
* **Cultural Inspiration:** Diwali (*Deepavali*), traditional clay *Diyas*, and *Rangoli* geometric motifs.
* **External Assets:** None (100% self-contained procedural graphics and synthesized audio).

---

## 8. License
This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
