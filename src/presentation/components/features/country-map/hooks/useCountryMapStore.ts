import { create } from 'zustand';
import type { Country } from '../../country-detail/types/country';

type FilterType = 'code' | 'currency' | 'language' | 'region';

interface CountryMapStore {
  selectedCountry: Country | null;
  hoveredCountry: Country | null;
  visitedCountries: string[];
  searchQuery: string;
  activeFilters: Partial<Record<FilterType, string>>;
  setSelectedCountry: (country: Country | null) => void;
  setHoveredCountry: (country: Country | null) => void;
  addVisitedCountry: (cca3: string) => void;
  setSearchQuery: (query: string) => void;
  setActiveFilters: (filters: Partial<Record<FilterType, string>>) => void;
  clearVisited: () => void;
}

export const useCountryMapStore = create<CountryMapStore>((set) => ({
  selectedCountry: null,
  hoveredCountry: null,
  visitedCountries: [],
  searchQuery: '',
  activeFilters: {},

  setSelectedCountry: (country) =>
    set((state) => ({
      selectedCountry: country,
      visitedCountries: country
        ? [...new Set([...state.visitedCountries, country.cca3])]
        : state.visitedCountries,
    })),

  setHoveredCountry: (country) => set({ hoveredCountry: country }),

  addVisitedCountry: (cca3) =>
    set((state) => ({
      visitedCountries: [...new Set([...state.visitedCountries, cca3])],
    })),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setActiveFilters: (filters) => set({ activeFilters: filters }),

  clearVisited: () => set({ visitedCountries: [] }),
}));