# UI/UX Refinement Prompt: Yield (Pour-Over Coffee App)

## Role & Objective
Act as a Senior Product Designer and Frontend Engineer. Refine the **Brew** screen of **Yield**, a minimalist, monochrome specialty coffee brewing app. Preserve the clean, high-contrast black-and-white aesthetic while reducing scroll fatigue during active brews, sharpening visual hierarchy, and improving one-handed mid-brew ergonomics.

---

## 1. Visual Hierarchy & Design System
- **Strict Color Restraint:** Stop using solid black (`#000000`) for every selected configuration option. Reserve solid black strictly for:
  1. The **Active Brew Timer** card (the focal point of the screen).
  2. Primary Call-to-Action buttons (**Start Brew**, **Log This Brew**).
- **Soften Selected Config States:** For selected items in sections `01. Brew Method`, `02. Coffee Bean`, `03. Brew Recipe`, `04. Grind Size`, and `05. Coffee Dose` presets:
  - Use a `2px solid #000000` border, subtle `#F5F5F5` off-white background fill, and dark `#111111` text/icons.
  - Unselected items should use a `1px solid #E5E5E5` border and `#FFFFFF` background.
- **Typography:** Keep tabular numerals (`font-variant-numeric: tabular-nums`) for all timers, weights, ratios, and temperatures so numbers never jitter during countdowns.

---

## 2. Layout Flow: Separate "Configure" from "Brew"
- **Conditional Sticky Summary Bar:**
  - Hide the top summary bar (`V60 · 5-Pour Single Cup · Guji Wamena`) when the user is at the top of the screen (`scrollY === 0`) to avoid redundancy with Section 01.
  - Reveal it smoothly as a sticky header only after the user scrolls past Section 03 (`Brew Recipe`).
- **Active Brew / Focus Mode:**
  - When the user taps **Start Brew**, automatically collapse configuration sections `01` through `05` into the compact sticky summary bar (with an **Edit Setup** chevron to expand if needed).
  - Keep the **Active Timer Card** pinned at the top of the viewport, with the **Step-by-Step Brewing Recipe** cleanly visible directly beneath it so the user does not need to scroll while holding a kettle.

---

## 3. Mid-Brew Ergonomics (Timer & Steps)
- **Protect the Reset Action:**
  - Remove the Reset (`↺`) button from sitting directly adjacent to **Start Brew** and **Auto-Next**.
  - Only reveal the Reset button when the timer is **paused** (or tuck it discreetly into the top-right corner of the timer card with a confirmation state) to prevent accidental mid-brew resets.
- **Add an "Up Next" Preview:**
  - Inside the dark Timer card, below the current active step instruction (`01. Bloom & Swirl — Pour +50g to 50g`), add a muted secondary line showing the upcoming step (e.g., `Up next: 02. Second Pulse (+50g at 00:45)`).
- **Streamline the Step-by-Step List:**
  - Remove the individual Play (`▶`) buttons on each of the 5 recipe steps to eliminate ambiguity.
  - Instead, clearly highlight the **currently active step** in the list (left accent bar or subtle `#F5F5F5` card highlight) and dim completed steps.
  - Allow users to tap any step row directly to jump the main timer to that step.

---

## 4. Micro-Copy, Branding & Math Polish
- **Brand Spelling:** Update the top-left app header wordmark from `"Yeild"` to `"Yield"`.
- **Clearer Units:** In `04. Grind Size`, change the grinder stepper readout from `23 ck` to `23 clicks`.
- **Scale-Friendly Rounding:** When auto-scaling water weight from Coffee Dose and Ratio (e.g., `15g` at `1:16.7` = `250.5g`), round the total water target and individual pour increments to the nearest `5g` (e.g., `250g`) so targets are easy to hit on a coffee scale.

---

## 5. Technical & Interaction Details
- Ensure all interactive controls (steppers, presets, Start/Pause) have a minimum touch target of `44x44px` for wet-hand/arm's-length usability.
- Maintain smooth, subtle transitions (`200ms–300ms ease-out`) when collapsing setup sections into Focus Mode or transitioning between pour steps.