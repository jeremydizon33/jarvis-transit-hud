import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';

const STORAGE_KEY = 'jarvis_favorite_stations';

function loadFavorites(): string[] {
  if (Platform.OS === 'web') {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }
  return [];
}

function saveFavorites(favorites: string[]): void {
  if (Platform.OS === 'web') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }
}

export function useFavoriteStations() {
  const [favorites, setFavorites] = useState<string[]>(loadFavorites);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      const SecureStore = require('expo-secure-store');
      SecureStore.getItemAsync(STORAGE_KEY).then((raw: string | null) => {
        if (raw) setFavorites(JSON.parse(raw));
      });
    }
  }, []);

  const persist = useCallback((updated: string[]) => {
    if (Platform.OS === 'web') {
      saveFavorites(updated);
    } else {
      const SecureStore = require('expo-secure-store');
      SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(updated));
    }
  }, []);

  const toggleFavorite = useCallback((abbr: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(abbr)
        ? prev.filter((s) => s !== abbr)
        : [...prev, abbr];
      persist(updated);
      return updated;
    });
  }, [persist]);

  const isFavorite = useCallback((abbr: string) => {
    return favorites.includes(abbr);
  }, [favorites]);

  return { favorites, toggleFavorite, isFavorite };
}
