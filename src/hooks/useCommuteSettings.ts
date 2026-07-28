import { useState, useCallback } from 'react';
import { Platform } from 'react-native';

const STORAGE_KEY = 'jarvis_commute_settings';

const LINE_STATIONS: Record<string, string[]> = {
  DALY: ['DUBL','WDUB','CAST','BAYF','SANL','COLS','FTVL','LAKE','12TH','19TH','MCAR','WOAK','EMBR','MONT','POWL','CIVC','16TH','24TH','GLEN','BALB','DALY'],
  BERY: ['WARM','MILP','BERY','FRMT','UCTY','SHAY','HAYW','BAYF','SANL','COLS','FTVL','LAKE','12TH','19TH','MCAR','WOAK','EMBR','MONT','POWL','CIVC','16TH','24TH','GLEN','BALB','DALY'],
  RICH: ['RICH','DELN','PLZA','NBRK','DBRK','ASHB','MCAR','19TH','12TH','LAKE','FTVL','COLS','SANL','BAYF','HAYW','SHAY','UCTY','FRMT','WARM','MILP','BERY'],
  ANTC: ['ANTC','PITT','NCON','CONC','PHIL','WCRK','LAFY','ORIN','ROCK','MCAR','19TH','12TH','WOAK','EMBR','MONT','POWL','CIVC','16TH','24TH','GLEN','BALB','DALY','SSAN','SBRN','SFIA','MLBR'],
  DUBL: ['DALY','BALB','GLEN','24TH','16TH','CIVC','POWL','MONT','EMBR','WOAK','MCAR','19TH','12TH','LAKE','FTVL','COLS','SANL','BAYF','CAST','WDUB','DUBL'],
  MLBR: ['RICH','DELN','PLZA','NBRK','DBRK','ASHB','MCAR','19TH','12TH','WOAK','EMBR','MONT','POWL','CIVC','16TH','24TH','GLEN','BALB','DALY','SSAN','SBRN','MLBR'],
  SFIA: ['ANTC','PITT','NCON','CONC','PHIL','WCRK','LAFY','ORIN','ROCK','MCAR','19TH','12TH','WOAK','EMBR','MONT','POWL','CIVC','16TH','24TH','GLEN','BALB','DALY','SSAN','SBRN','SFIA'],
};

export function getDestinationsForTarget(targetStation: string): string[] | null {
  const validDestinations: string[] = [];
  for (const [dest, stations] of Object.entries(LINE_STATIONS)) {
    if (stations.includes(targetStation)) {
      validDestinations.push(dest);
    }
  }
  return validDestinations.length > 0 ? validDestinations : null;
}

export interface CommuteSettings {
  homeStation: string;
  workStation: string;
  walkMinutes: number;
}

const DEFAULTS: CommuteSettings = {
  homeStation: 'DUBL',
  workStation: 'EMBR',
  walkMinutes: 10,
};

function load(): CommuteSettings {
  if (Platform.OS === 'web') {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  }
  return DEFAULTS;
}

function save(settings: CommuteSettings): void {
  if (Platform.OS === 'web') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }
}

export function useCommuteSettings() {
  const [settings, setSettings] = useState<CommuteSettings>(load);
  const [direction, setDirection] = useState<'toWork' | 'toHome'>('toWork');

  const activeStation = direction === 'toWork' ? settings.homeStation : settings.workStation;
  const targetStation = direction === 'toWork' ? settings.workStation : settings.homeStation;
  const validDestinations = getDestinationsForTarget(targetStation);

  const toggleDirection = useCallback(() => {
    setDirection((d) => (d === 'toWork' ? 'toHome' : 'toWork'));
  }, []);

  const updateSettings = useCallback((partial: Partial<CommuteSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...partial };
      save(updated);
      return updated;
    });
  }, []);

  return { settings, direction, activeStation, validDestinations, toggleDirection, updateSettings };
}
