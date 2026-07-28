export interface BartEstimate {
  minutes: string; // number or "Leaving"
  platform: string;
  direction: string;
  length: string; // car count
  color: string;
  hexcolor: string;
  bikeflag: string;
  delay: string;
  cancelflag: string;
  dynamicflag: string;
}

export interface BartETDDestination {
  destination: string;
  abbreviation: string;
  estimate: BartEstimate[];
}

export interface BartETDStation {
  name: string;
  abbr: string;
  etd: BartETDDestination[];
}

export interface BartETDResponse {
  root: {
    station: BartETDStation[];
    message: string;
    date: string;
    time: string;
  };
}

export interface BartAdvisory {
  id: string;
  station: string;
  type: string;
  description: { '#cdata-section': string };
  posted: string;
  expires: string;
}

export interface BartBSAResponse {
  root: {
    bsa: BartAdvisory[] | [{ description: { '#cdata-section': string } }];
    date: string;
    time: string;
  };
}

export interface ParsedDeparture {
  destination: string;
  destinationAbbr: string;
  minutes: number | 'Leaving' | 'Boarding';
  minutesRaw: string;
  platform: number;
  carLength: number;
  lineColor: string;
  direction: string;
  delay: number;
  cancelled: boolean;
}

export interface ParsedStationETD {
  stationName: string;
  stationAbbr: string;
  departures: ParsedDeparture[];
  fetchedAt: number;
}

export interface ParsedAdvisory {
  id: string;
  station: string;
  type: string;
  description: string;
  posted: string;
  isCritical: boolean;
}

export interface BartDataState {
  etd: ParsedStationETD | null;
  advisories: ParsedAdvisory[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  lastSuccessfulFetch: number | null;
  isUsingCache: boolean;
}
