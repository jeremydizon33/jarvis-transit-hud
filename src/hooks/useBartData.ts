import { useState, useEffect, useCallback, useRef } from 'react';
import { getStationETD, getSystemAdvisories } from '../services/bart';
import { BartDataState, ParsedStationETD, ParsedAdvisory } from '../types/bart';

const POLL_INTERVAL = 60_000;

export function useBartData(stationAbbr: string, isTransitActive: boolean) {
  const [state, setState] = useState<BartDataState>({
    etd: null,
    advisories: [],
    isLoading: true,
    isRefreshing: false,
    error: null,
    lastSuccessfulFetch: null,
    isUsingCache: false,
  });

  const cacheRef = useRef<{ etd: ParsedStationETD | null; advisories: ParsedAdvisory[] }>({
    etd: null,
    advisories: [],
  });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async (isManualRefresh = false) => {
    setState((prev) => ({
      ...prev,
      isLoading: !prev.etd && !isManualRefresh,
      isRefreshing: isManualRefresh,
      error: null,
    }));

    try {
      const [etd, advisories] = await Promise.all([
        getStationETD(stationAbbr),
        getSystemAdvisories(),
      ]);

      cacheRef.current = { etd, advisories };

      setState({
        etd,
        advisories,
        isLoading: false,
        isRefreshing: false,
        error: null,
        lastSuccessfulFetch: Date.now(),
        isUsingCache: false,
      });
    } catch (err) {
      const cached = cacheRef.current;
      setState((prev) => ({
        ...prev,
        etd: cached.etd || prev.etd,
        advisories: cached.advisories.length ? cached.advisories : prev.advisories,
        isLoading: false,
        isRefreshing: false,
        error: 'BART API: OFFLINE - USING LAST CACHED ETD',
        isUsingCache: true,
      }));
    }
  }, [stationAbbr]);

  useEffect(() => {
    if (!isTransitActive) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    fetchData();
    intervalRef.current = setInterval(() => fetchData(), POLL_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isTransitActive, fetchData]);

  const refresh = useCallback(() => {
    fetchData(true);
  }, [fetchData]);

  return { ...state, refresh };
}
