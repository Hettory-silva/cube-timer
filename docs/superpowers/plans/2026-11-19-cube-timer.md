# Cube Timer Android (React + Capacitor) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a vertical-first, Tagda-inspired Rubik's cube speedsolving timer in React + TypeScript + Tailwind CSS, packaged for Android via Capacitor.

**Architecture:** Modular client-side React app split into pure domain modules (`src/core/scramble.ts`, `src/core/stats.ts`), a `localStorage`-backed store (`src/storage/useStore.ts`), a deterministic timer state machine hook (`src/hooks/useTimer.ts`), and focused portrait UI components (`TopBar`, `TimerStage`, `ScramblePreview`, `BottomSheet`). Capacitor wraps the Vite `dist/` bundle for Android with portrait orientation locked.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, Vitest + React Testing Library, Lucide React, Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`).

**Spec:** [2026-11-19-cube-timer-design.md](file:///c:/Users/hettory.silva/Downloads/Projetos/docs/superpowers/specs/2026-11-19-cube-timer-design.md)

## Global Constraints

- **No Expo:** Must use Vite + React + Capacitor, never Expo.
- **Portrait Orientation Only:** Layout and Android `AndroidManifest.xml` (`android:screenOrientation="portrait"`) locked to vertical orientation.
- **Language (`pt-BR` only):** All visible UI labels, buttons, settings, and status hints must be in Brazilian Portuguese (`pt-BR`).
- **Offline-first Local Persistence:** All solves, sessions, and visual preferences stored in `localStorage` with no backend.
- **Visual-only Inspection Warnings:** 8s and 12s WCA inspection alerts are visual color/text changes only (no audio/TTS).

## Review Focus

1. **Corrupted or partial `localStorage` JSON:** App must fall back cleanly to default state without crashing on startup (pinned in Task 4).
2. **DNF & `+2` math in WCA `Ao5` / `Ao12`:** 1 DNF counts as the single dropped worst solve; 2+ DNFs in a window must return `'DNF'`; `+2` adds `2000ms` before sorting/trimming (pinned in Task 3).
3. **Inspection >17s auto-DNF & accidental touch:** Exceeding 17s must auto-record a `DNF` solve, advance the scramble, and show `DNF` on screen without double-recording on pointer release (pinned in Task 5).
4. **Wide moves & Pyraminx tips in scramble preview:** `4x4` (`Rw`, `Uw`, `Fw`) and `Pyraminx` (`l`, `r`, `b`, `u`) moves must not throw or corrupt the 2D net state (pinned in Task 2).
5. **Short tap (<300ms) when inspection is disabled:** A brief tap without holding 300ms must return cleanly from `holding` to `idle` without starting the clock (pinned in Task 5).

---

### Task 1: Project Scaffolding & Test Harness

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `index.html`
- Create: `src/index.css`
- Create: `src/main.tsx`
- Create: `.gitignore`

**Interfaces:**
- Produces: Working `npm run dev`, `npm run build`, and `npm test` (Vitest + jsdom + `@testing-library/jest-dom`).

- [ ] **Step 1: Initialize `package.json` and install dependencies**
  - Dependencies: `react`, `react-dom`, `lucide-react`, `@capacitor/core`.
  - DevDependencies: `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@types/react`, `@types/react-dom`, `@capacitor/cli`, `@capacitor/android`.
  - Scripts: `"dev": "vite"`, `"build": "tsc && vite build"`, `"test": "vitest run"`.

- [ ] **Step 2: Configure `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/index.css`, and `.gitignore`**
  - `index.html`: `<html lang="pt-BR">`, `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />`, title `CubeTimer`.
  - `src/index.css`: `@import "tailwindcss";` plus `touch-action: manipulation;` and `user-select: none;` utility defaults for mobile portrait.
  - `.gitignore`: include `node_modules`, `dist`, `.superpowers`, `android/.gradle`, `android/app/build`.

- [ ] **Step 3: Verify test runner boots**
  - Run: `npm test -- --passWithNoTests`
  - Expected: Exit code 0.

- [ ] **Step 4: Commit**
  - `git add package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts index.html src/index.css src/main.tsx .gitignore`
  - `git commit -m "chore: scaffold Vite React TypeScript Tailwind and Vitest"`

---

### Task 2: Scramble Generator & 2D Net Simulator

**Files:**
- Create: `src/core/scramble.ts`
- Test: `src/core/__tests__/scramble.test.ts`

**Interfaces:**
- Produces:
  - `export type CubeEvent = '3x3' | '2x2' | '4x4' | 'pyra'`
  - `export type FaceColor = 'W' | 'Y' | 'G' | 'B' | 'R' | 'O'`
  - `export type CubeNetState = { kind: 'cube'; size: 2 | 3 | 4; faces: Record<'U' | 'D' | 'F' | 'B' | 'L' | 'R', FaceColor[]> } | { kind: 'pyra'; faces: Record<'F' | 'L' | 'R' | 'D', FaceColor[]> }`
  - `export const EVENT_LABELS: Record<CubeEvent, string>` (`'3x3x3'`, `'2x2x2'`, `'4x4x4'`, `'Pyraminx'`)
  - `export function generateScramble(event: CubeEvent): string`
  - `export function applyScrambleToNet(event: CubeEvent, scramble: string): CubeNetState`

- [ ] **Step 1: Write failing tests in `src/core/__tests__/scramble.test.ts`**
  - Test `generateScramble('3x3')` returns 20 moves with no consecutive same-face or opposite-axis-redundant moves (e.g., `R R'`, `R L R`).
  - Test `generateScramble('2x2')` returns 9–11 moves using only `U`, `R`, `F`.
  - Test `generateScramble('4x4')` returns 40 moves including wide moves (`Rw`, `Uw`, `Fw`).
  - Test `generateScramble('pyra')` returns valid Pyraminx moves (`U`, `L`, `R`, `B`) plus optional tips (`u`, `l`, `r`, `b`).
  - Test `applyScrambleToNet` returns exact facelet counts (`9` per face for `3x3`, `4` for `2x2`, `16` for `4x4`, `9` per face for `pyra`) and handles empty/malformed tokens gracefully without throwing.

- [ ] **Step 2: Run tests to verify failure**
  - Run: `npm test -- src/core/__tests__/scramble.test.ts`
  - Expected: FAIL (module not found).

- [ ] **Step 3: Implement `src/core/scramble.ts`**
  - Implement random-move generators per event and a clean, deterministic facelet-permutation simulator for `2x2`/`3x3`/`4x4` cube nets and `Pyraminx` 4-face triangle net.

- [ ] **Step 4: Run tests to verify pass**
  - Run: `npm test -- src/core/__tests__/scramble.test.ts`
  - Expected: PASS.

- [ ] **Step 5: Commit**
  - `git add src/core/scramble.ts src/core/__tests__/scramble.test.ts`
  - `git commit -m "feat: add scramble generator and 2D net simulator"`

---

### Task 3: WCA Statistics & Time Formatting

**Files:**
- Create: `src/core/stats.ts`
- Test: `src/core/__tests__/stats.test.ts`

**Interfaces:**
- Consumes: `CubeEvent` from `src/core/scramble.ts`
- Produces:
  - `export type Penalty = null | '+2' | 'DNF'`
  - `export interface SolveRecord { id: string; event: CubeEvent; timeMs: number; penalty: Penalty; scramble: string; createdAt: number }`
  - `export interface SessionStats { current: string; best: string; ao5: string; ao12: string; mean: string; count: number; bestId: string | null }`
  - `export function getEffectiveTimeMs(solve: SolveRecord): number` (`Infinity` for `DNF`, `timeMs + 2000` for `+2`)
  - `export function formatTimeMs(ms: number, penalty?: Penalty): string`
  - `export function calculateAoN(solves: SolveRecord[], n: number): number | 'DNF' | null`
  - `export function calculateSessionStats(solves: SolveRecord[]): SessionStats`

- [ ] **Step 1: Write failing tests in `src/core/__tests__/stats.test.ts`**
  - Test `formatTimeMs(11420)` -> `'11.42'`, `formatTimeMs(11420, '+2')` -> `'13.42+'`, `formatTimeMs(11420, 'DNF')` -> `'DNF'`, `formatTimeMs(65430)` -> `'1:05.43'`.
  - Test `calculateAoN` with 5 solves: drops best 1 and worst 1, averages middle 3.
  - Test `calculateAoN` with 1 `DNF` in 5 solves: `DNF` is dropped as worst, returns numeric average of best 3 remaining.
  - Test `calculateAoN` with 2 `DNF`s in 5 solves (and 2 `DNF`s in 12 solves): returns `'DNF'`.
  - Test `+2` adds `2000ms` before sorting/trimming and before `best` PB detection.

- [ ] **Step 2: Run tests to verify failure**
  - Run: `npm test -- src/core/__tests__/stats.test.ts`
  - Expected: FAIL.

- [ ] **Step 3: Implement `src/core/stats.ts`**
  - Pure functions for WCA trimmed averages (`Ao5`, `Ao12`), `best` (excluding `DNF`), `mean`, and `mm:ss.cc` / `ss.cc` formatting.

- [ ] **Step 4: Run tests to verify pass**
  - Run: `npm test -- src/core/__tests__/stats.test.ts`
  - Expected: PASS.

- [ ] **Step 5: Commit**
  - `git add src/core/stats.ts src/core/__tests__/stats.test.ts`
  - `git commit -m "feat: add WCA stats and time formatting"`

---

### Task 4: Local Persistence Store (`localStorage`)

**Files:**
- Create: `src/storage/useStore.ts`
- Test: `src/storage/__tests__/useStore.test.ts`

**Interfaces:**
- Consumes: `CubeEvent` (`src/core/scramble.ts`), `Penalty`, `SolveRecord` (`src/core/stats.ts`)
- Produces:
  - `export type AccentColor = '#38bdf8' | '#34d399' | '#a78bfa' | '#fbbf24' | '#fb7185'`
  - `export interface AppearanceSettings { accentColor: AccentColor; glowEnabled: boolean; inspectionEnabled: boolean; zenMode: boolean; sheetExpanded: boolean }`
  - `export interface SessionData { id: string; name: string; event: CubeEvent; solves: SolveRecord[] }`
  - `export function useStore()` returning `{ state, activeSession, currentEventSessions, setEvent, selectSession, createSession, addSolve, togglePenalty, deleteSolve, updateSettings }`

- [ ] **Step 1: Write failing tests in `src/storage/__tests__/useStore.test.ts`**
  - Test initial default state creates `'Principal'` session and loads `'pt-BR'` defaults.
  - Test corrupted `localStorage` JSON falls back cleanly to default state without throwing.
  - Test `addSolve`, `togglePenalty(id, '+2')` (toggles on/off), `deleteSolve(id)`, and `createSession('Treino F2L')`.

- [ ] **Step 2: Run tests to verify failure**
  - Run: `npm test -- src/storage/__tests__/useStore.test.ts`
  - Expected: FAIL.

- [ ] **Step 3: Implement `src/storage/useStore.ts`**
  - `localStorage` key `'cubetimer_v1_state'`, safe `try/catch` hydration, React state + `useEffect` persistence.

- [ ] **Step 4: Run tests to verify pass**
  - Run: `npm test -- src/storage/__tests__/useStore.test.ts`
  - Expected: PASS.

- [ ] **Step 5: Commit**
  - `git add src/storage/useStore.ts src/storage/__tests__/useStore.test.ts`
  - `git commit -m "feat: add localStorage persistence store"`

---

### Task 5: WCA Timer State Machine Hook

**Files:**
- Create: `src/hooks/useTimer.ts`
- Test: `src/hooks/__tests__/useTimer.test.ts`

**Interfaces:**
- Consumes: `Penalty` (`src/core/stats.ts`)
- Produces:
  - `export type TimerPhase = 'idle' | 'holding' | 'ready' | 'inspection' | 'running' | 'stopped'`
  - `export type InspectionWarning = 'none' | '8s' | '12s' | 'plus2' | 'dnf'`
  - `export function useTimer(options: { inspectionEnabled: boolean; onSolveComplete: (timeMs: number, penalty: Penalty) => void })`
  - Returns `{ phase, displayMs, inspectionRemainingSec, inspectionWarning, lastPenalty, handlePointerDown, handlePointerUp, cancelInspection, resetToIdle }`

- [ ] **Step 1: Write failing tests in `src/hooks/__tests__/useTimer.test.ts`**
  - Use `vi.useFakeTimers()`:
    - Short tap (`<300ms`) without inspection returns `holding` -> `idle` without calling `onSolveComplete`.
    - Hold `>=300ms` transitions `idle` -> `holding` -> `ready`; `handlePointerUp` transitions to `running`; next `handlePointerDown` stops and calls `onSolveComplete`.
    - With `inspectionEnabled: true`: first tap enters `inspection` (15s countdown); at 8s elapsed `inspectionWarning === '8s'`; at 12s elapsed `inspectionWarning === '12s'`; between 15s–17s releasing starts `running` with `+2` queued; past 17s auto-calls `onSolveComplete(0, 'DNF')` and sets `phase === 'stopped'`.
    - `cancelInspection()` resets `inspection` -> `idle` without calling `onSolveComplete`.

- [ ] **Step 2: Run tests to verify failure**
  - Run: `npm test -- src/hooks/__tests__/useTimer.test.ts`
  - Expected: FAIL.

- [ ] **Step 3: Implement `src/hooks/useTimer.ts`**
  - `requestAnimationFrame` loop using `performance.now()`, `300ms` hold threshold, `15s` / `17s` inspection timers, plus global `Space` keydown/keyup listener for desktop testing.

- [ ] **Step 4: Run tests to verify pass**
  - Run: `npm test -- src/hooks/__tests__/useTimer.test.ts`
  - Expected: PASS.

- [ ] **Step 5: Commit**
  - `git add src/hooks/useTimer.ts src/hooks/__tests__/useTimer.test.ts`
  - `git commit -m "feat: add WCA timer state machine hook"`

---

### Task 6: Portrait UI Components & `App.tsx`

**Files:**
- Create: `src/components/TopBar.tsx`
- Create: `src/components/ScramblePreview.tsx`
- Create: `src/components/TimerStage.tsx`
- Create: `src/components/BottomSheet.tsx`
- Create: `src/App.tsx`
- Test: `src/components/__tests__/App.test.tsx`

**Interfaces:**
- Consumes: `src/core/scramble.ts`, `src/core/stats.ts`, `src/storage/useStore.ts`, `src/hooks/useTimer.ts`.
- Produces: Complete vertical portrait UI in `pt-BR`.

- [ ] **Step 1: Write failing component tests in `src/components/__tests__/App.test.tsx`**
  - Test renders Portuguese UI (`Principal`, `Atual`, `Melhor`, `Ao5`, `Ao12`, `Modo Zen` / `Zen`, `+2`, `DNF`, `Apagar`).
  - Test toggling Zen Mode hides `BottomSheet` and `ScramblePreview` while keeping scramble and timer visible.
  - Test switching event updates scramble and preview.

- [ ] **Step 2: Run tests to verify failure**
  - Run: `npm test -- src/components/__tests__/App.test.tsx`
  - Expected: FAIL.

- [ ] **Step 3: Implement `TopBar.tsx`, `ScramblePreview.tsx`, `TimerStage.tsx`, `BottomSheet.tsx`, and `App.tsx`**
  - `App.tsx`: `h-[100dvh] flex flex-col overflow-hidden bg-zinc-950 text-zinc-100` respecting `safe-area-inset-top/bottom`.
  - `TimerStage.tsx`: `touch-none` on the central timer zone, state color feedback (rose while holding, emerald when ready, amber/red for 8s/12s visual inspection warnings, accent color + optional `text-shadow` glow when idle/running), discrete `Cancelar` button during inspection.
  - `ScramblePreview.tsx`: Clean SVG net for `2x2`/`3x3`/`4x4` and triangle net for `Pyraminx`.
  - `BottomSheet.tsx`: Collapsible sheet with `+2`/`DNF`/`Apagar`, 4-card stats grid, and scrollable solve chips/list with `PB` badge.

- [ ] **Step 4: Run all tests & production build**
  - Run: `npm test && npm run build`
  - Expected: All tests PASS and `dist/` builds cleanly with zero TypeScript errors.

- [ ] **Step 5: Commit**
  - `git add src/components/ src/App.tsx`
  - `git commit -m "feat: implement portrait Tagda-style cube timer UI"`

---

### Task 7: Capacitor Android Setup & Portrait Lock

**Files:**
- Create: `capacitor.config.ts`
- Modify: `android/app/src/main/AndroidManifest.xml` (generated by `npx cap add android`)

**Interfaces:**
- Consumes: `dist/` from `npm run build`
- Produces: Android Capacitor project with `android:screenOrientation="portrait"`.

- [ ] **Step 1: Create `capacitor.config.ts`**
  - `appId: 'com.cubetimer.app'`, `appName: 'CubeTimer'`, `webDir: 'dist'`.

- [ ] **Step 2: Add Android platform and lock orientation**
  - Run: `npm run build && npx cap add android`
  - Edit `android/app/src/main/AndroidManifest.xml`: set `android:screenOrientation="portrait"` on `<activity ...>`.
  - Run: `npx cap sync android`
  - Expected: `android/` synced cleanly with `dist/`.

- [ ] **Step 3: Commit**
  - `git add capacitor.config.ts android/`
  - `git commit -m "chore: configure Capacitor Android with portrait lock"`
