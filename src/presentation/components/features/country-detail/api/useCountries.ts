import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import type { Country } from '../types/country';

async function fetchAllCountries(): Promise<Country[]> {
  const fields = 'name,cca3,cca2,flags,region,subregion,population,languages,currencies,timezones';
  const { data } = await axios.get<Country[]>(`https://restcountries.com/v3.1/all?fields=${fields}`);
  return data;
}

export function useCountries() {
  return useQuery({
    queryKey: ['countries'],
    queryFn: fetchAllCountries,
    staleTime: 1000 * 60 * 60,
    retry: 2,
  });
}