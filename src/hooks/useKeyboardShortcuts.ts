'use client';
import { useEffect } from 'react';
import { useMindStore } from '@/store/mindStore';
import { KEYBOARD_SHORTCUTS } from '@/lib/constants';

export function useKeyboardShortcuts(onNewEntity: () => void) {
  const toggleSearch = useMindStore(s => s.toggleSearch);
  const toggleObserverMode = useMindStore(s => s.toggleObserverMode);
  const toggleDeepWorkMode = useMindStore(s => s.toggleDeepWorkMode);
  const setView = useMindStore(s => s.setView);
  const ui = useMindStore(s => s.ui);
  const closeDetailPanel = useMindStore(s => s.closeDetailPanel);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable;

      if (e.key === 'Escape') {
        if (ui.searchOpen) toggleSearch();
        else if (ui.observerMode) toggleObserverMode();
        else if (ui.deepWorkMode) toggleDeepWorkMode();
        else if (ui.detailPanelOpen) closeDetailPanel();
        return;
      }

      if (isInput) return;

      switch (e.key) {
        case KEYBOARD_SHORTCUTS.SEARCH:
          e.preventDefault();
          toggleSearch();
          break;
        case KEYBOARD_SHORTCUTS.OBSERVER:
          toggleObserverMode();
          break;
        case KEYBOARD_SHORTCUTS.DEEP_WORK:
          toggleDeepWorkMode();
          break;
        case KEYBOARD_SHORTCUTS.NEW_NODE:
          onNewEntity();
          break;
        case KEYBOARD_SHORTCUTS.CANVAS:
          setView('canvas');
          break;
        case KEYBOARD_SHORTCUTS.TIMELINE:
          setView('timeline');
          break;
        case KEYBOARD_SHORTCUTS.PATTERNS:
          setView('patterns');
          break;
        case KEYBOARD_SHORTCUTS.JOURNAL:
          setView('journal');
          break;
        case '5':
          setView('projects');
          break;
        case '6':
          setView('unknown');
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [ui, toggleSearch, toggleObserverMode, toggleDeepWorkMode, setView, closeDetailPanel, onNewEntity]);
}
