import { useQuery } from '@tanstack/react-query';
import type { Country } from '../types/country';

async function fetchAllCountries(): Promise<Country[]> {
  // API has 10-field limit
  const fields = 'name,cca3,cca2,flags,region,subregion,population,languages,currencies,timezones';
  const response = await fetch(`/api/restcountries/all?fields=${fields}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch countries: ${response.status}`);
  }

  return response.json();
}

export function useCountries() {
  return useQuery({
    queryKey: ['countries'],
    queryFn: fetchAllCountries,
    staleTime: 1000 * 60 * 60,
    retry: 2,
  });
}