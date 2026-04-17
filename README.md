# HighStriker - Desktop Arcade Simulator 🎪

HighStriker is a highly polished, skill-based desktop arcade simulation of the classic carnival game. 

Built with an ultra-performant zero-dependency vanilla frontend and wrapped tightly in a native cross-platform **Rust/Tauri** compiler, it delivers pristine frame rates, active reflex-timing mechanics, and beautifully rendered micro-animations in a lightweight native executable.

## Features ✨

*   **Reflex-Timing Power Meter:** A rapidly oscillating timing minigame; the accuracy of your strike determines the height of the puck!
*   **On-Fire Multipliers:** Landing twin perfect-strikes activates a 2x global score multiplier, dynamically shifting the user interface into an intense crimson overdrive state.
*   **Pure JavaScript Particle Engine:** Real-time Web Animations API powers an explosive 360-degree confetti physics simulation.
*   **Hardware Physics & Screenshake:** Full `@keyframes` viewport shaking logic and fluid bezier-curves for the puck trajectory. 
*   **State Persistence:** Permanently preserves your `Best Run` records via local browser storage, allowing you to grind your lifetime points and permanently unlock the mysterious **Golden Mallet**.

## Tech Stack 🛠️

*   **Backend:** Tauri (Rust Native Shell)
*   **Frontend Core:** Vanilla HTML5, modern Native CSS3, pure ES10 Javascript. NO graphical overhead frameworks.
*   **Audio Assets:** Custom-synthesized `.wav` algorithmic audio mapped tightly to the HTML5 Audio API.

---

## Installation & Setup 🚀

To build and run HighStriker locally from source, ensure you have [Node.js](https://nodejs.org) and the [Rust build toolchain](https://rustup.rs/) installed via your operating system's package manager.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/highstriker.git
   cd highstriker
   ```

2. **Install frontend dependencies:**
   ```bash
   # (Tauri utilizes the npm architecture to bridge standard web apps)
   npm install
   ```

3. **Run the local development server:**
   ```bash
   npm run tauri dev
   ```

## Compiling Native Installers 📦

By using the Tauri builder, you can effortlessly generate standalone native installer packages for your target operating system (e.g. `.exe` for Windows, `.rpm` / `.deb` for Linux, and `.dmg` for MacOS).

```bash
npm run tauri build
```
*(Your compiled hardware-accelerated executables will be securely generated inside of the `src-tauri/target/release/bundle/` directory).*

## License 📜
MIT Licensed. Feel free to fork and build your own modules!
