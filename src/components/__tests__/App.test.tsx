import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from '../../App';

describe('CubeTimer portrait UI (pt-BR)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders Portuguese labels, event selector, stats cards, and scramble preview', () => {
    render(<App />);

    expect(screen.getByText('Atual')).toBeInTheDocument();
    expect(screen.getByText('Melhor')).toBeInTheDocument();
    expect(screen.getByText('Ao5')).toBeInTheDocument();
    expect(screen.getByText('Ao12')).toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
    expect(screen.getByText('DNF')).toBeInTheDocument();
    expect(screen.getByText('Apagar')).toBeInTheDocument();
    expect(screen.getByTestId('scramble-preview')).toBeInTheDocument();
  });

  it('toggles Zen Mode to hide BottomSheet and ScramblePreview while keeping scramble and timer', () => {
    render(<App />);

    const zenButton = screen.getByRole('button', { name: /zen/i });
    fireEvent.click(zenButton);

    expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument();
    expect(screen.queryByTestId('scramble-preview')).not.toBeInTheDocument();
    expect(screen.getByTestId('timer-display')).toBeInTheDocument();
  });

  it('switches cube event and updates the scramble and preview', () => {
    render(<App />);

    const eventSelect = screen.getByLabelText('Modalidade do cubo');
    fireEvent.change(eventSelect, { target: { value: 'pyra' } });

    expect((eventSelect as HTMLSelectElement).value).toBe('pyra');
    expect(screen.getByTestId('scramble-preview')).toHaveAttribute(
      'data-event',
      'pyra'
    );
  });

  it('applies safe-area-inset padding and starts 15s inspection by default while keeping countdown visible on hold', () => {
    render(<App />);
    const root = screen.getByTestId('app-root');
    expect(root.className).toContain('pt-[env(safe-area-inset-top)]');
    expect(root.className).toContain('pb-[env(safe-area-inset-bottom)]');

    // 15s inspection must be enabled by default and visible as a direct toggle
    expect(screen.getByTestId('inspection-toggle')).toHaveTextContent('15s');

    const touchZone = screen.getByTestId('timer-touch-zone');
    // Tap to start 15s inspection directly without opening any hidden menu
    fireEvent.pointerDown(touchZone);
    fireEvent.pointerUp(touchZone);
    expect(screen.getByTestId('timer-display')).toHaveTextContent('15');

    // Hold during inspection -> must still display '15' countdown, not '0.00'
    fireEvent.pointerDown(touchZone);
    expect(screen.getByTestId('timer-display')).toHaveTextContent('15');
  });

  it('switches between 3D and 2D cube preview modes, rotates 3D cube on drag, and navigates scrambles', () => {
    render(<App />);

    // Container and 3D mode active by default
    expect(screen.getByTestId('scramble-preview')).toBeInTheDocument();
    const cube3d = screen.getByTestId('cube-preview-3d');
    expect(cube3d).toBeInTheDocument();

    // Drag the 3D cube to the right (dx > 0) -> yaw must increase (not inverted horizontally)
    const [initialYaw] = (cube3d.getAttribute('data-rotation') || '0,0')
      .split(',')
      .map(Number);
    fireEvent.pointerDown(cube3d, { clientX: 50, clientY: 50 });
    fireEvent.pointerMove(cube3d, { clientX: 95, clientY: 30 });
    fireEvent.pointerUp(cube3d);
    const [newYaw] = (cube3d.getAttribute('data-rotation') || '0,0')
      .split(',')
      .map(Number);
    expect(newYaw).toBeGreaterThan(initialYaw);

    // Switch to 2D mode using the 3D/2D switch button
    const switchBtn = screen.getByTestId('preview-mode-switch');
    fireEvent.click(switchBtn);
    expect(screen.getByTestId('cube-preview-2d')).toBeInTheDocument();
    expect(screen.queryByTestId('cube-preview-3d')).not.toBeInTheDocument();

    // Switch back to 3D mode
    fireEvent.click(switchBtn);
    expect(screen.getByTestId('cube-preview-3d')).toBeInTheDocument();

    const scrambleEl = screen.getByTestId('scramble-text');
    const firstScramble = scrambleEl.textContent;

    const prevBtn = screen.getByRole('button', { name: /scramble anterior/i });
    const nextBtn = screen.getByRole('button', { name: /próximo scramble/i });

    expect(prevBtn).toBeDisabled();

    fireEvent.click(nextBtn);
    const secondScramble = scrambleEl.textContent;
    expect(secondScramble).not.toBe(firstScramble);
    expect(prevBtn).not.toBeDisabled();

    fireEvent.click(prevBtn);
    expect(scrambleEl.textContent).toBe(firstScramble);

    fireEvent.click(nextBtn);
    expect(scrambleEl.textContent).toBe(secondScramble);
  });

  it('shows "Resolvendo..." while timer is running, reveals time and PB celebration on finish, and renders unseen 3D faces', () => {
    vi.useFakeTimers();
    try {
      render(<App />);

      // 3D cube must render all 6 faces including unseen back-face wings
      const cube3d = screen.getByTestId('cube-preview-3d');
      expect(cube3d.querySelectorAll('[data-unseen="true"]').length).toBeGreaterThan(0);

      const touchZone = screen.getByTestId('timer-touch-zone');

      // Start 15s inspection
      fireEvent.pointerDown(touchZone);
      fireEvent.pointerUp(touchZone);

      // Hold 350ms to arm -> ready -> release to start running
      fireEvent.pointerDown(touchZone);
      act(() => {
        vi.advanceTimersByTime(350);
      });
      fireEvent.pointerUp(touchZone);

      // While running, timer display must show "Resolvendo..." instead of rolling digits
      expect(screen.getByTestId('timer-display')).toHaveTextContent(/resolvendo/i);

      // Advance 1420ms and stop timer
      act(() => {
        vi.advanceTimersByTime(1420);
      });
      fireEvent.pointerDown(touchZone);
      fireEvent.pointerUp(touchZone);

      // Now completed time is revealed and Personal Record (PB) effect is shown
      expect(screen.getByTestId('timer-display')).not.toHaveTextContent(/resolvendo/i);
      expect(screen.getByTestId('timer-display')).toHaveTextContent('1.42');
      expect(screen.getByTestId('pb-celebration')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('opens and closes the animated session dropdown and theme drawer smoothly', () => {
    render(<App />);

    const dropdownTrigger = screen.getByTestId('session-dropdown-trigger');
    const dropdownMenu = screen.getByTestId('session-dropdown-menu');
    expect(dropdownMenu).toHaveAttribute('data-open', 'false');

    // Click to open animated session dropdown
    fireEvent.click(dropdownTrigger);
    expect(dropdownMenu).toHaveAttribute('data-open', 'true');

    // Select "Principal 2x2" from the animated dropdown menu
    fireEvent.click(screen.getByTestId('session-option-2x2-default'));
    expect(dropdownMenu).toHaveAttribute('data-open', 'false');
    expect(screen.getByTestId('session-dropdown-trigger')).toHaveTextContent(
      /Principal 2x2/i
    );

    // Toggle animated theme drawer
    const themeDrawer = screen.getByTestId('theme-drawer');
    expect(themeDrawer).toHaveAttribute('data-open', 'false');
    fireEvent.click(screen.getByLabelText('Aparência'));
    expect(themeDrawer).toHaveAttribute('data-open', 'true');
  });

  it('renders premium cuber features including scramble copy, Mo3/consistency stats, and solve trend chart', () => {
    render(<App />);

    // Copy scramble button exists
    const copyBtn = screen.getByLabelText('Copiar scramble');
    expect(copyBtn).toBeInTheDocument();
    fireEvent.click(copyBtn);

    // Trend chart and extended cuber telemetry exist in BottomSheet
    expect(screen.getByTestId('solve-trend-chart')).toBeInTheDocument();
    expect(screen.getByText('Mo3')).toBeInTheDocument();
  });

  it('triggers timer touch interactions from the scramble down to the 3D cube row, without triggering on the stats strip below', () => {
    vi.useFakeTimers();
    try {
      render(<App />);

      const scrambleText = screen.getByTestId('scramble-text');
      const touchZone = screen.getByTestId('timer-touch-zone');
      const bestStatLabel = screen.getByText('Melhor');

      // 1. Tapping on the stats strip below the 3D cube does NOT start inspection
      fireEvent.pointerDown(bestStatLabel);
      fireEvent.pointerUp(bestStatLabel);
      expect(screen.getByTestId('timer-display')).toHaveTextContent('0.00');

      // 2. Tapping on the scramble area spawns a tactile pulse ring and starts 15s inspection
      fireEvent.pointerDown(scrambleText, { clientX: 180, clientY: 90 });
      expect(screen.getAllByTestId('touch-pulse-ring').length).toBeGreaterThan(0);
      fireEvent.pointerUp(scrambleText);
      expect(screen.getByTestId('timer-display')).toHaveTextContent('15');

      // 3. Holding in the timer stage (above the stats strip) arms the timer and releasing starts solving
      fireEvent.pointerDown(touchZone);
      act(() => {
        vi.advanceTimersByTime(350);
      });
      fireEvent.pointerUp(touchZone);
      expect(screen.getByTestId('timer-display')).toHaveTextContent(/resolvendo/i);

      // 4. Tapping on the scramble area while running stops the timer
      act(() => {
        vi.advanceTimersByTime(1250);
      });
      fireEvent.pointerDown(scrambleText);
      fireEvent.pointerUp(scrambleText);
      expect(screen.getByTestId('timer-display')).toHaveTextContent('1.25');

      // 5. Clicking on the completed solve row highlights it and opens the animated solve inspector drawer
      const inspectorDrawer = screen.getByTestId('solve-inspector-drawer');
      expect(inspectorDrawer).toHaveAttribute('data-open', 'false');
      const solveRow = screen.getByTestId('solve-row-1');
      fireEvent.click(solveRow);
      expect(solveRow).toHaveAttribute('data-selected', 'true');
      expect(inspectorDrawer).toHaveAttribute('data-open', 'true');
    } finally {
      vi.useRealTimers();
    }
  });

  it('supports Manual Entry, Session Goals, Extra WCA Puzzles, OLL/PLL Trainer, and 1v1 Local Duel', () => {
    vi.useFakeTimers();
    try {
      render(<App />);

      // Open unified Training & Modes drawer
      const gearBtn = screen.getByTestId('training-drawer-trigger');
      fireEvent.click(gearBtn);
      expect(screen.getByTestId('training-drawer')).toHaveAttribute(
        'data-open',
        'true'
      );

      // Select extra WCA puzzle 5x5
      fireEvent.click(screen.getByTestId('extra-event-5x5'));
      expect(screen.getByTestId('scramble-preview')).toHaveAttribute(
        'data-event',
        '5x5'
      );

      // Enable Sub-15 goal and Manual Entry mode
      fireEvent.click(gearBtn);
      fireEvent.click(screen.getByTestId('goal-preset-Sub-15'));
      fireEvent.click(screen.getByTestId('toggle-manualEntry'));

      // Log a manual solve of 12.34s
      const input = screen.getByTestId('manual-time-input');
      fireEvent.change(input, { target: { value: '12.34' } });
      fireEvent.click(screen.getByTestId('manual-time-submit'));

      expect(screen.getByTestId('solve-row-1')).toHaveTextContent('12.34');
      expect(screen.getByTestId('goal-progress-bar')).toHaveTextContent('100%');

      // Open OLL/PLL/F2L Trainer modal, save a custom alg, and load an OLL case into timer
      fireEvent.click(screen.getByTestId('open-trainer-btn'));
      expect(screen.getByTestId('trainer-modal')).toBeInTheDocument();
      fireEvent.click(screen.getByTestId('edit-alg-btn'));
      fireEvent.change(screen.getByTestId('custom-alg-input'), {
        target: { value: "M2 U M U2 M' U M2" },
      });
      fireEvent.click(screen.getByTestId('save-custom-alg-btn'));
      expect(screen.getByTestId('trainer-active-alg')).toHaveTextContent(
        "M2 U M U2 M' U M2"
      );

      fireEvent.click(screen.getByRole('button', { name: /^OLL \(57\)$/i }));
      fireEvent.click(screen.getByRole('button', { name: 'Treinar no Timer' }));
      expect(screen.queryByTestId('trainer-modal')).not.toBeInTheDocument();
      expect(screen.getByText(/TREINO · OLL/i)).toBeInTheDocument();

      // Open 1v1 Split-Screen Duel Mode and complete a round
      fireEvent.click(gearBtn);
      fireEvent.click(screen.getByTestId('open-duel-btn'));
      expect(screen.getByTestId('duel-mode-overlay')).toBeInTheDocument();

      const p1Zone = screen.getByTestId('duel-p1-zone');
      const p2Zone = screen.getByTestId('duel-p2-zone');

      // Both players hold 320ms to arm -> release to start
      fireEvent.pointerDown(p1Zone);
      fireEvent.pointerDown(p2Zone);
      act(() => {
        vi.advanceTimersByTime(320);
      });
      fireEvent.pointerUp(p1Zone);
      fireEvent.pointerUp(p2Zone);

      // P1 stops after 1000ms, P2 stops after 1500ms -> P1 wins 1 x 0
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      fireEvent.pointerDown(p1Zone);
      act(() => {
        vi.advanceTimersByTime(500);
      });
      fireEvent.pointerDown(p2Zone);

      expect(screen.getByTestId('duel-score')).toHaveTextContent('1 × 0');
    } finally {
      vi.useRealTimers();
    }
  });

  it('applies selected theme and accent colors dynamically to menus, drawers, and active controls', () => {
    render(<App />);

    const root = screen.getByTestId('app-root');
    fireEvent.click(screen.getByLabelText('Aparência'));
    fireEvent.click(screen.getByTestId('theme-option-cyber'));

    expect(root).toHaveAttribute('data-theme', 'cyber');
    expect(root.style.getPropertyValue('--theme-accent')).toBe('#00f0ff');
    expect(root.style.getPropertyValue('--theme-menu-bg')).toContain(
      'rgba(7, 18, 34'
    );

    // Switch to Claro Frost (light theme) and verify light menu background + accent
    fireEvent.click(screen.getByTestId('theme-option-frost'));
    expect(root).toHaveAttribute('data-theme', 'frost');
    expect(root.style.getPropertyValue('--theme-accent')).toBe('#2563eb');
    expect(root.style.getPropertyValue('--theme-menu-bg')).toContain(
      'rgba(255, 255, 255'
    );

    // Pick custom accent color Rosa (#f472b6) -> active 15s button must adopt it
    fireEvent.click(screen.getByLabelText('Cor Rosa'));
    expect(root.style.getPropertyValue('--theme-accent')).toBe('#f472b6');
    expect(screen.getByTestId('inspection-toggle').style.color).toBe(
      'rgb(244, 114, 182)'
    );
  });

  it('manages sessions via the Manage Sessions drawer (rename, clear solves, delete session with confirmation)', () => {
    render(<App />);

    // Add a manual solve to Principal so Clear Solves is enabled
    fireEvent.click(screen.getByTestId('training-drawer-trigger'));
    fireEvent.click(screen.getByTestId('toggle-manualEntry'));
    fireEvent.change(screen.getByTestId('manual-time-input'), {
      target: { value: '14.50' },
    });
    fireEvent.click(screen.getByTestId('manual-time-submit'));
    expect(screen.getByTestId('solve-row-1')).toHaveTextContent('14.50');

    // Open session dropdown -> click Gerenciar
    fireEvent.click(screen.getByTestId('session-dropdown-trigger'));
    fireEvent.click(screen.getByTestId('open-manage-sessions-btn'));
    expect(screen.getByTestId('manage-sessions-drawer')).toHaveAttribute(
      'data-open',
      'true'
    );

    // Rename Principal -> Oficial 3x3
    fireEvent.click(screen.getByTestId('rename-btn-3x3-default'));
    fireEvent.change(screen.getByTestId('rename-input-3x3-default'), {
      target: { value: 'Oficial 3x3' },
    });
    fireEvent.click(screen.getByTestId('rename-save-3x3-default'));
    expect(screen.getByTestId('session-dropdown-trigger')).toHaveTextContent(
      'Oficial 3x3'
    );

    // Clear solves with 2-step confirmation
    fireEvent.click(screen.getByTestId('clear-btn-3x3-default'));
    fireEvent.click(screen.getByTestId('confirm-clear-3x3-default'));
    expect(screen.queryByTestId('solve-row-1')).not.toBeInTheDocument();

    // Delete "Principal 2x2" with 2-step confirmation
    fireEvent.click(screen.getByTestId('delete-session-btn-2x2-default'));
    fireEvent.click(screen.getByTestId('confirm-delete-2x2-default'));
    expect(
      screen.queryByTestId('manage-session-row-2x2-default')
    ).not.toBeInTheDocument();
  });

  it('runs continuous random CFOP training on the timer (All 119 or custom selected subset) with peek-alg toggle', () => {
    render(<App />);

    // 1. Start 1-tap continuous random drill of ALL 119 CFOP algorithms (OLL + PLL + F2L)
    fireEvent.click(screen.getByTestId('training-drawer-trigger'));
    fireEvent.click(screen.getByTestId('quick-drill-ALL'));

    expect(screen.getByTestId('scramble-header-label')).toHaveTextContent(
      /TREINO ALEATÓRIO · CFOP \(119\) · AMARELO ↑/i
    );
    const firstSetup = screen.getByTestId('scramble-text').textContent;

    // Peek at the current case's algorithm
    fireEvent.click(screen.getByTestId('toggle-peek-alg-btn'));
    expect(screen.getByTestId('trainer-peek-box')).toBeInTheDocument();

    // Advance to next random case -> stays in random continuous drill and auto-hides peek box
    fireEvent.click(screen.getByRole('button', { name: /próximo scramble/i }));
    expect(screen.getByTestId('scramble-header-label')).toHaveTextContent(
      /TREINO ALEATÓRIO · CFOP \(119\) · AMARELO ↑/i
    );
    expect(screen.queryByTestId('trainer-peek-box')).not.toBeInTheDocument();
    expect(screen.getByTestId('scramble-text').textContent).not.toBe(
      firstSetup
    );

    // 2. Open Trainer Modal, pick 2 specific PLLs (+), and start random drill on just those 2
    fireEvent.click(screen.getByTestId('training-drawer-trigger'));
    fireEvent.click(screen.getByTestId('open-trainer-btn'));
    fireEvent.click(screen.getByTestId('pick-case-pll-t'));
    fireEvent.click(screen.getByTestId('pick-case-pll-jb'));
    fireEvent.click(screen.getByTestId('trainer-start-random-btn'));

    expect(screen.getByTestId('scramble-header-label')).toHaveTextContent(
      /TREINO ALEATÓRIO · SELECIONADOS \(2\) · AMARELO ↑/i
    );

    // Exit random training cleanly back to normal SCRAMBLE
    fireEvent.click(screen.getByTestId('exit-trainer-drill-btn'));
    expect(screen.getByTestId('scramble-header-label')).toHaveTextContent(
      'SCRAMBLE'
    );
  });
});
