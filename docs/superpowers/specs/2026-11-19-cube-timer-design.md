# Design Spec: Tagda-Inspired Android Cube Timer (React + Capacitor)

**Date:** 2026-11-19
**Status:** Ready for User Approval

---

## 1. Intent and Why

Build a modern, customizable Rubik's cube speedsolving timer for **Android** in **vertical (portrait) orientation**, inspired by [Tagda Timer](https://tagdatimer.me/). The app should feel fast, distraction-free when solving (Zen Mode), and visually expressive (custom accent colors, timer glow, clean dark-first UI) while keeping all solve history and sessions offline on the device.

## 2. Goals, Non-Goals, and Anti-Goals

### Goals (v1)
- **Vertical-first Android UX:** Portrait-locked layout designed for one-handed or two-thumb touch use on mobile screens, with Spacebar support when testing on desktop.
- **Core WCA-style Timer State Machine:**
  - Hold-to-arm gesture (touch & hold anywhere in the timer zone, or Spacebar on desktop) with clear visual state feedback (holding -> ready).
  - Optional **15-second WCA inspection** toggle (with visual-only 8s / 12s color & text warnings, no audio, and automatic `+2` / `DNF` on overtime).
  - High-precision timing using `performance.now()` (displayed to `0.01s`).
  - Tap anywhere on the timer zone (or press any key) to stop.
- **Scramble Generation & 2D Preview:**
  - Support events: `3x3x3`, `2x2x2`, `4x4x4`, and `Pyraminx`.
  - Generate valid non-redundant random-move scrambles per event.
  - Render an accurate **2D scramble preview** (cube net SVG for `3x3x3`, `2x2x2`, `4x4x4`; triangle net for `Pyraminx`) updated automatically for every scramble.
- **Sessions, Penalties, and Statistics:**
  - Multiple named sessions per event (default: `Principal`), persisted in `localStorage`.
  - Quick post-solve actions: `+2`, `DNF`, and `Apagar` (delete last or any solve).
  - Live statistics: `Atual` (current), `Melhor` (best / PB badge), `Ao5` (WCA trimmed average of 5), `Ao12` (WCA trimmed average of 12), and session mean.
- **Tagda-Inspired Customization:**
  - **Accent Color Picker:** Preset palette (Sky, Emerald, Violet, Amber, Rose) applied to timer text, active controls, and highlights.
  - **Glow Toggle:** Optional neon text-shadow glow on the main timer display.
  - **Zen Mode:** One-tap toggle that hides the bottom stats/history sheet, action buttons, and 2D preview, leaving only the scramble and large central timer.
  - **Collapsible Bottom Sheet:** Expand/collapse solve history and stats in portrait view.
- **Android Packaging:** Configured with `@capacitor/core` and `@capacitor/android` with orientation locked to `portrait` and safe-area / fullscreen-friendly styling.

### Non-Goals (v1)
- Cloud sync, Google sign-in, or daily global leaderboards (Scramble of the Day).
- Solve reconstruction workbench (move-by-move cube replay).
- Algorithm trainer (OLL/PLL drill modules).
- Landscape layout optimization.

### Anti-Goals
- Cluttered csTimer-style dense tables that break or require pinching on a portrait phone screen.
- Laggy touch-to-start/stop handling that drops taps or introduces input delay.
- Requiring internet access to generate scrambles, save times, or open the app.

## 3. Constraints

- **No Expo:** Explicitly excluded by the user.
- **Portrait Orientation Only:** App layout and Android manifest (`android:screenOrientation="portrait"`) must lock to vertical orientation.
- **Offline-first Local Persistence:** All solves, sessions, and visual preferences stored locally via `localStorage` (no backend).
- **Language (`pt-BR` only):** All UI labels, buttons, settings, and messages are written in Brazilian Portuguese (`pt-BR`), with no `i18n` layer in v1.
- **Responsive Mobile Viewport:** Must fit comfortably on standard Android phone screens (360×640 through 430×932) without horizontal overflow, respecting safe areas (`env(safe-area-inset-*)`).

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| :--- | :--- | :--- | :--- |
| **React Native + Expo** | Native Android components via Expo managed workflow | Easy device preview via Expo Go, but uses RN styling instead of web CSS/SVG and user explicitly rejected Expo | Rejected |
| **React Native CLI (Bare)** | Native Android components without Expo | Full native control, but requires heavy local Android NDK/Gradle setup and custom SVG/glow work | Rejected |
| **React (Vite + Tailwind) + Capacitor** | Standard React web app wrapped as a native Android app via Capacitor | Fast iteration in browser, full CSS/Tailwind/SVG fidelity for Tagda-style glow and 2D cube nets, clean portrait APK via `@capacitor/android` | **Selected** |

## 5. Architecture & Decided Behavior

### Project Structure
- `index.html` + `src/main.tsx` + `src/App.tsx`: Root shell, theme/accent CSS variable injection, portrait viewport framing.
- `src/core/scramble.ts`: Event definitions (`3x3`, `2x2`, `4x4`, `pyra`), scramble generator, and 2D cube/pyraminx state simulator for the SVG preview.
- `src/core/stats.ts`: WCA-compliant `Ao5`, `Ao12`, `Best`, and `Mean` calculations (handling `+2` and `DNF`, where 2+ DNFs in an Ao5/Ao12 = `DNF`).
- `src/hooks/useTimer.ts`: Deterministic timer state machine (`idle` -> `holding` -> `ready` -> `inspection` -> `running` -> `stopped`) with `pointerdown`/`pointerup` touch handling (`touch-action: none` on the timer zone) and keyboard `Space` fallback.
- `src/storage/useStore.ts`: `localStorage`-backed state for sessions, solves, selected event, and appearance settings (accent color, glow, inspection enabled, Zen mode).
- `src/components/`:
  - `TopBar.tsx`: Event selector, session switcher/creator, quick appearance popover (accent color, glow, inspection toggle), and Zen Mode toggle.
  - `TimerStage.tsx`: Scramble display + refresh button, central touch-to-hold timer display with state colors (red while holding, green when ready, accent when idle/running), and 2D scramble preview SVG.
  - `BottomSheet.tsx`: Quick penalty bar (`+2`, `DNF`, `Apagar`), 4-card stats grid (`Atual`, `Melhor`, `Ao5`, `Ao12`), and scrollable recent solve chips/list with tap-to-inspect/delete.
- `capacitor.config.ts` & `android/`: Capacitor configuration with `appId`, `appName`, `webDir: "dist"`, and `screenOrientation: "portrait"` in `AndroidManifest.xml`.

### Timer Interaction Rules
- **Without Inspection:** Touch & hold the timer area for `300ms` (configurable in code/settings) -> text turns green (`ready`) -> release to start (`running`) -> tap anywhere on timer stage to stop (`stopped`).
- **With Inspection (15s):** Tap to start 15s countdown (`inspection`) -> touch & hold during inspection -> release to start `running`. At 8s and 12s remaining/elapsed (8s/12s WCA milestones), show visual-only color/text warnings (amber at 8s, red at 12s). Between 15s and 17s auto-applies `+2`; past 17s auto-records a `DNF` solve, generates the next scramble, and displays `DNF` on the timer until the next solve starts. A discrete `Cancelar` button is shown during inspection to abort without recording a solve.
- Stopping immediately records the solve to the active session, updates stats/PB, and generates the next scramble.

## 6. What's Left to the Builder

- Exact Tailwind utility classes, spacing, typography, and `text-shadow` glow values.
- Exact SVG coordinate math for the 2D cube net (`3x3`, `2x2`, `4x4`) and Pyraminx triangle net.
- Optional haptic feedback (`@capacitor/haptics` if available, gracefully no-oping in browser).
- Exact `package.json` dependencies (TypeScript, Vite, Tailwind CSS, Lucide icons, `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`) and `npx cap add android` setup (noting Android Studio / SDK is needed locally only when compiling the `.apk`).
