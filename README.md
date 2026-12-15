# WOOD-X × HERSO — Zero-Waste Parametric Furniture & Architectural Studio

**Live Web App (GitHub Pages):** [https://hersoewoodx.github.io/zero-waste-woodx/](https://hersoewoodx.github.io/zero-waste-woodx/)  
**GitHub Repository:** [https://github.com/hersoewoodx/zero-waste-woodx](https://github.com/hersoewoodx/zero-waste-woodx)  
**Languages:** English (`EN`) · Español (`ES`) · Nederlands (`NL`)

---

## About & Project Credits

**WOOD-X** was developed in collaboration with **IAAC (Institute for Advanced Architecture of Catalonia)** and **HERSO**, within the framework of the European **eWoodX** project under **CIRCULOS**.

The platform is a standalone, zero-build, client-side parametric furniture studio (Vanilla JS + Three.js + SVG + 1:1 CNC `.DXF` exporter). It enables any user to configure **100% Zero-Waste** furniture cut from standard **`2440 × 1220 mm` (122 × 244 cm)** timber boards, preview the 2D shared-cut layout and 3D assembly in real time, and send an interactive production order (self-contained `.HTML` factory console + 1:1 CNC `.DXF`) directly to **HERSO** (`info@herso.nl`).

---

## 1. Quick Start for Developers

No build tools, bundlers, or `npm install` are required — the application runs directly in any modern browser over a static HTTP server (needed only for ES modules and textures).

### Project Files
| File | Role |
|---|---|
| `index.html` | Main UI layout: 10 Zero-Waste typology tabs, minimalist sidebar (`01 Design`, `02 Size`, `00 Board`), 2D/3D split viewports, `PLANS / PDF` HERSO factory console, and `SEND TO HERSO` modal. |
| `app.js` | Core engine: `WOODX_CONFIG`, `I18N` (`en`/`es`/`nl`), 10 Zero-Waste geometry generators, CNC kerf & cutting-method offset engine, Three.js 3D renderer, 2D SVG interactive sheet, Architectural Plans & Sections projector, 1:1 multi-layer `.DXF` exporter, interactive standalone Factory `.HTML` generator, and email dispatch. |
| `styles.css` | Architectural Swiss-grid UI styling and `@media print` A3 landscape blueprint rules. |
| `wood-texture.jpg` | High-resolution laminated wood texture mapped 1:1 onto both the 2D board and 3D extruded parts. |
| `START-WOOD-X.bat` | One-click Windows local server (`python -m http.server 8080`). |
| `OPEN-WOOD-X-ONLINE.html` | Direct HTML launcher pointing to the live GitHub Pages deployment. |

### Run Locally
```bash
# Inside the project folder:
python -m http.server 8080
# Then open http://localhost:8080/
```
*(Or double-click `START-WOOD-X.bat` on Windows.)*

### Deploy Updates to GitHub Pages
```bash
git clone https://github.com/hersoewoodx/zero-waste-woodx.git
cd zero-waste-woodx
# Make your edits and verify JS syntax:
node --check app.js
git add -A
git commit -m "Describe your change"
git push origin main
```
GitHub Pages automatically publishes `main` to `https://hersoewoodx.github.io/zero-waste-woodx/`.

---

## 2. Where to Edit the Factory Email (`WOODX_CONFIG`)

Open [`app.js`](./app.js) at **lines 7–19**:

```javascript
export const WOODX_CONFIG = {
  // 1. FACTORY EMAIL (HERSO) — Edit this line when needed:
  factoryEmail: 'info@herso.nl',
  factoryName: 'HERSO',

  // 2. FIXED CNC BIT OPTIONS FOR INDUSTRY (mm) & DEFAULT THICKNESS:
  defaultBitMm: 6,
  allowedBitsMm: [6, 10, 12, 16],
  defaultThicknessMm: 24,

  // 3. STANDARD BOARD (122 x 244 cm = 2440 x 1220 mm):
  standardBoard: { L: 2440, W: 1220 }
};
```

---

## 3. HERSO Industry Workflow: Bit Distance (`0–16 mm`), Cutting Methods & Auto-Compensated Joints

To keep the client experience simple, CNC bit and cutting-method controls are hidden from the client sidebar and exposed exclusively in the **HERSO Factory Console** (`PLANS / PDF` and the self-contained `.HTML` blueprint sent by email).

Inside the interactive `.HTML` console (or the live app's `PLANS / PDF` view), the factory operator can configure:
1. **CNC Bit Distance**: quick presets (`6 mm`, `10 mm`, `12 mm`, `16 mm`) or fine slider (`0–16 mm`).
2. **Cutting Method**:
   - **`SHARED (-K/2)`**: Single-pass shared interior cut lines; each adjacent part loses `K/2` per shared interior edge (`0 mm` on exterior board edges). Maximum material efficiency.
   - **`OFFSET (-K)`**: Independent per-part offset (`-K` per interior edge, `-K/2` exterior) when parts are nested/cut individually.
   - **`NOMINAL (0)`**: Exact nominal dimensions (`0 mm` offset) for CAM software applying its own tool-radius compensation.

### Auto-Compensated Assembly Fit
- Changing the bit distance (`0–16 mm`) or cutting method updates the real execution dimensions (`W × D × H`), every part contour in the full-width 2D cutting plan, all 4 horizontal plan sections, 2 vertical sections, the cut-list table, and the 1:1 `.DXF`.
- **All mating joints auto-compensate** (`getPostKerfRect` and pre-compensated mortise cutouts with `K/2` CNC pocket centerlines in layer `02_CUT_INTERIOR_HOLES`) so parts always assemble cleanly without collisions or loose gaps.
- The standalone `.HTML` file embeds the interactive plans and 1:1 multi-layer `.DXF` packages for offline factory use.

---

## 4. Framework to Add a New Zero-Waste Design Line (Manual or with AI)

Every furniture line in WOOD-X is a pure geometry generator `generate<Name>Geometry()` in [`app.js`](./app.js) returning `{ pieces, handles, summaryDims }`.

Each `piece` object follows this schema:

```javascript
{
  id: 'part_01',
  name: 'Tabletop Panel',
  role: 'Primary horizontal surface',
  color: SWISS_PALETTE[0],

  // 1. 2D BOARD GEOMETRY (mm, origin [0,0] at center of board [-L/2..+L/2, -W/2..+W/2])
  points2D: [
    [-L / 2, -W / 2],
    [ L / 2, -W / 2],
    [ L / 2,  W / 2],
    [-L / 2,  W / 2]
  ],
  holes2D: [], // Optional closed loops [[x,y], ...] for through-mortises / slots

  // 2. 3D ASSEMBLED TRANSFORM (mm, floor plane Y = 0, +Y up)
  assembled: {
    pivot2D: [0, 0],         // Local 2D pivot point [x, y] on the board
    pos3D: [0, 740, 0],      // World 3D position [X, Y, Z] of that pivot
    uAxis: [1, 0, 0],        // 3D unit vector for local 2D +X axis
    vAxis: [0, 0, 1]         // 3D unit vector for local 2D +Y axis
    // Thickness axis wAxis = uAxis × vAxis is computed automatically
  }
}
```

> The CNC kerf offset engine, multi-layer `.DXF` exporter, full-width 2D cutting plan, 4 horizontal architectural plans (`02.1`–`02.4`), 2 vertical sections (`D-D` / `E-E`), and interactive Factory `.HTML` console work **automatically** for any typology following this schema.

### 4 Steps to Register a New Typology
1. Add default parameters in `state.params.<id>` in `app.js`.
2. Add title & sliders in `TYPOLOGY_CONFIG.<id>` and translations in `I18N` (`en`, `es`, `nl`) in `app.js`.
3. Write `generate<Name>Geometry()` using `getActiveKerfOffsets()` / `getPostKerfRect()` and register it in `getCurrentModelData()` in `app.js`.
4. Add `<button class="type-btn" data-type="<id>"><span data-i18n-tab="<id>">Name</span></button>` inside `#typologyTabs` in `index.html`.

---

## 5. AI Prompt Template to Generate New Zero-Waste Design Lines

Copy and paste this prompt into any AI coding assistant to add a new furniture line to this repository:

```markdown
I want to add a new 100% Zero-Waste furniture line to the WOOD-X × HERSO repository (`index.html` and `app.js`).

### New Furniture Brief:
- Typology Name / ID: [e.g. Modular Desk / Bench / Bed]
- Base Stock Board: Standard 2440 × 1220 mm (or exact sub-module 1220 × 1220 mm)
- User Sliders (max 3–4 short furniture-focused labels): [e.g. Width, Depth, Height]
- Zero-Waste Board Partition Idea: [e.g. Tabletop from central strip, legs nested in corners sharing diagonal cuts]

### WOOD-X Technical Rules:
1. 2D board is centered at `[0, 0]`, spanning `x ∈ [-L/2, +L/2]` and `y ∈ [-W/2, +W/2]`.
2. `points2D` polygons must partition 100% of `L × W` via shared interior cut lines (0% waste).
3. In 3D (`assembled`), floor is `Y = 0` (`+Y` up, `+X` width, `+Z` depth).
4. Use `getActiveKerfOffsets()` and `getPostKerfRect(...)` so all mating joints and `summaryDims` (`width/depth/height` + `nomWidth/nomDepth/nomHeight`) auto-compensate for Bit Distance (`0–16 mm`) and Cut Method (`shared`/`full_kerf`/`nominal`).
5. Register the typology in `state.params`, `I18N` (`en`, `es`, `nl`), `TYPOLOGY_CONFIG`, `getCurrentModelData()`, and `#typologyTabs` in `index.html`.
```
