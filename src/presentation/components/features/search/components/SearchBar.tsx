import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import type { Country } from '../../country-detail/types/country';
import { useCountryMapStore } from '../../country-map/hooks/useCountryMapStore';

interface SearchBarProps {
  countries: Country[];
}

export function SearchBar({ countries }: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const setSelectedCountry = useCountryMapStore((s) => s.setSelectedCountry);
  const setHoveredCountry = useCountryMapStore((s) => s.setHoveredCountry);

  const filteredCountries = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return countries
      .filter((c) => c.name.common.toLowerCase().includes(q))
      .slice(0, 8);
  }, [query, countries]);

  const handleSelect = (country: Country) => {
    setSelectedCountry(country);
    setQuery('');
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={inputRef}>
      <div
        className={`flex items-center gap-2 bg-white dark:bg-slate-800 rounded-full px-4 py-2 shadow-lg border border-slate-200 dark:border-slate-700 transition-all ${
          isOpen ? 'w-80' : 'w-64'
        }`}
      >
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search countries..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="bg-transparent outline-none text-sm text-slate-700 dark:text-slate-200 w-full placeholder:text-slate-400"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full"
          >
            <X className="w-3 h-3 text-slate-400" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && filteredCountries.length > 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-[1002]">
          {filteredCountries.map((country) => (
            <button
              key={country.cca3}
              onClick={() => handleSelect(country)}
              onMouseEnter={() => setHoveredCountry(country)}
              onMouseLeave={() => setHoveredCountry(null)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
            >
              <img
                src={country.flags.svg}
                alt=""
                className="w-6 h-4 object-cover rounded"
              />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {country.name.common}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {country.region}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results */}
      {isOpen && query.trim() && filteredCountries.length === 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-4 text-center text-sm text-slate-500 dark:text-slate-400 z-[1002]">
          No countries found
        </div>
      )}
    </div>
  );
}