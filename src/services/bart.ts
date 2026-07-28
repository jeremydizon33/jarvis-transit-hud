import {
  BartETDResponse,
  BartBSAResponse,
  ParsedDeparture,
  ParsedStationETD,
  ParsedAdvisory,
} from '../types/bart';

const API_KEY = 'MW9S-E7SL-26DU-VV8V';
const BASE_URL = 'https://api.bart.gov/api';

function parseMinutes(raw: string): number | 'Leaving' | 'Boarding' {
  if (raw.toLowerCase() === 'leaving') return 'Leaving';
  if (raw.toLowerCase() === 'boarding') return 'Boarding';
  const n = parseInt(raw, 10);
  return isNaN(n) ? 0 : n;
}

function parseDeparture(
  dest: { destination: string; abbreviation: string },
  est: BartETDResponse['root']['station'][0]['etd'][0]['estimate'][0]
): ParsedDeparture {
  return {
    destination: dest.destination,
    destinationAbbr: dest.abbreviation,
    minutes: parseMinutes(est.minutes),
    minutesRaw: est.minutes,
    platform: parseInt(est.platform, 10) || 0,
    carLength: parseInt(est.length, 10) || 0,
    lineColor: est.hexcolor || '#FFFFFF',
    direction: est.direction,
    delay: parseInt(est.delay, 10) || 0,
    cancelled: est.cancelflag === '1',
  };
}

export async function getStationETD(stationAbbr: string): Promise<ParsedStationETD> {
  const url = `${BASE_URL}/etd.aspx?cmd=etd&orig=${stationAbbr}&key=${API_KEY}&json=y`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`BART API returned ${response.status}`);
  }

  const data: BartETDResponse = await response.json();
  const station = data.root.station?.[0];

  if (!station) {
    throw new Error(`No station data for ${stationAbbr}`);
  }

  const departures: ParsedDeparture[] = [];

  for (const etdDest of station.etd || []) {
    for (const est of etdDest.estimate || []) {
      departures.push(parseDeparture(etdDest, est));
    }
  }

  departures.sort((a, b) => {
    const aMin = typeof a.minutes === 'number' ? a.minutes : -1;
    const bMin = typeof b.minutes === 'number' ? b.minutes : -1;
    return aMin - bMin;
  });

  return {
    stationName: station.name,
    stationAbbr: station.abbr,
    departures,
    fetchedAt: Date.now(),
  };
}

export async function getSystemAdvisories(): Promise<ParsedAdvisory[]> {
  const url = `${BASE_URL}/bsa.aspx?cmd=bsa&key=${API_KEY}&json=y`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`BART BSA API returned ${response.status}`);
  }

  const data: BartBSAResponse = await response.json();
  const bsaList = data.root.bsa;

  if (!Array.isArray(bsaList)) return [];

  const advisories: ParsedAdvisory[] = [];

  for (const bsa of bsaList) {
    const desc = bsa.description?.['#cdata-section'] || '';
    if (!desc || desc === 'No current delays.' || !('id' in bsa)) continue;

    advisories.push({
      id: (bsa as any).id || String(Math.random()),
      station: (bsa as any).station || 'ALL',
      type: (bsa as any).type || 'DELAY',
      description: desc,
      posted: (bsa as any).posted || '',
      isCritical: desc.toLowerCase().includes('major') || desc.toLowerCase().includes('cancel'),
    });
  }

  return advisories;
}
