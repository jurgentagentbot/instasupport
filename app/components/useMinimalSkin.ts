'use client';

// Feature flag: which inbox layout to render. The minimal "Version B" inbox is
// now the DEFAULT; the original multi-section layout is opt-in ("Classic UI" in
// Settings ▸ Appearance). It's a personal preference, so it lives in the browser
// (localStorage) — no database, no per-account setting. The only stored value
// that switches it off is the explicit string 'off'; unset → minimal (default).

import { useEffect, useState } from 'react';

const KEY = 'minimal-skin';
const EVENT = 'minimal-skin-change';

// True = minimal inbox (the default). Only an explicit 'off' opts into Classic.
export function getMinimalSkin(): boolean {
  if (typeof window === 'undefined') return true;
  return localStorage.getItem(KEY) !== 'off';
}

export function setMinimalSkin(on: boolean): void {
  localStorage.setItem(KEY, on ? 'on' : 'off');
  // Let any other mounted component (e.g. the inbox) react in the same tab.
  window.dispatchEvent(new Event(EVENT));
}

// [minimalEnabled, setMinimalEnabled]. Seeds with the minimal default so the
// first render matches it (no flash for default users), then reads the saved
// value on mount and stays in sync if it's changed elsewhere in the same tab.
export function useMinimalSkin(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(getMinimalSkin());
    const sync = () => setOn(getMinimalSkin());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return [on, setMinimalSkin];
}
