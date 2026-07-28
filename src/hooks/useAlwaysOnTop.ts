import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';

declare global {
  interface Window {
    electronAPI?: {
      toggleAlwaysOnTop: () => Promise<boolean>;
      getAlwaysOnTop: () => Promise<boolean>;
      onAlwaysOnTopChanged: (cb: (value: boolean) => void) => void;
    };
  }
}

export function useAlwaysOnTop() {
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web' && window.electronAPI) {
      window.electronAPI.getAlwaysOnTop().then(setPinned);
      window.electronAPI.onAlwaysOnTopChanged(setPinned);
    }
  }, []);

  const toggle = useCallback(async () => {
    if (Platform.OS === 'web' && window.electronAPI) {
      const next = await window.electronAPI.toggleAlwaysOnTop();
      setPinned(next);
    }
  }, []);

  const available = Platform.OS === 'web' && typeof window !== 'undefined' && !!window.electronAPI;

  return { pinned, toggle, available };
}
