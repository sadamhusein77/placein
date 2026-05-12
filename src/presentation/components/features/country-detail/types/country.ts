export interface Country {
  name: {
    common: string;
    official: string;
    nativeName?: Record<string, { official: string; common: string }>;
  };
  cca3: string;
  cca2: string;
  flags: {
    png: string;
    svg: string;
    alt?: string;
  };
  region: string;
  subregion?: string;
  population: number;
  languages?: Record<string, string>;
  currencies?: Record<string, { name: string; symbol: string }>;
  timezones: string[];
}

export interface CountryMapState {
  selectedCountry: Country | null;
  hoveredCountry: Country | null;
  visitedCountries: string[];
  searchQuery: string;
}