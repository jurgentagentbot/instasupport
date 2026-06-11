'use client';

// The "Appearance" card on the Account settings page: a single feature flag that
// turns the minimal "Superhuman" UI (calm look + keyboard shortcuts) on or off.
// The control is a clickable pill, matching the read-only status pills used
// elsewhere in Settings. Always rendered in the normal (unscoped) styling so it
// stays visible regardless of which skin is active.

import { useMinimalSkin } from './useMinimalSkin';

export default function AppearanceSettings() {
  const [minimal, setMinimal] = useMinimalSkin();
  // "Classic UI" is the opt-in: On → original layout, Off → the default minimal one.
  const classicOn = !minimal;
  return (
    <div className="set-card">
      <div className="set-row">
        <div className="set-row__label">Classic UI</div>
        <div className="set-row__value">
          Use the original multi-section layout — left rail, side-by-side
          conversation list, thread, and details panel.
          <span className="sub">A personal preference, saved in this browser only.</span>
        </div>
        <div className="set-row__end">
          <button
            type="button"
            className={`set-pill ${classicOn ? 'is-on' : 'is-off'}`}
            style={{ border: 'none', cursor: 'pointer' }}
            aria-pressed={classicOn}
            onClick={() => setMinimal(!minimal)}
          >
            {classicOn ? 'On' : 'Off'}
          </button>
        </div>
      </div>
    </div>
  );
}
