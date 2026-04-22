import { useEffect } from 'react';

interface ShortcutConfig {
  onFocusSearch: () => void;
  onClearSearch: () => void;
  onCloseModal: () => void;
}

export function useKeyboardShortcuts({ onFocusSearch, onClearSearch, onCloseModal }: ShortcutConfig) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

      if (e.key === '/' && !isInput) {
        e.preventDefault();
        onFocusSearch();
      }

      if (e.key === 'Escape') {
        if (isInput) {
          onClearSearch();
          (target as HTMLInputElement).blur();
        } else {
          onCloseModal();
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onFocusSearch, onClearSearch, onCloseModal]);
}
