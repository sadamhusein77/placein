import { useMemo, useState } from 'react';
import { Filter, X } from 'lucide-react';
import type { Country } from '../../country-detail/types/country';
import { useCountryMapStore } from '../../country-map/hooks/useCountryMapStore';

interface FilterBarProps {
  countries: Country[];
}

type FilterType = 'code' | 'currency' | 'language' | 'region';

export function FilterBar({ countries }: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState<FilterType | null>(null);
  const [filterValue, setFilterValue] = useState('');
  const activeFilters = useCountryMapStore((s) => s.activeFilters);
  const setActiveFilters = useCountryMapStore((s) => s.setActiveFilters);

  const filterOptions = useMemo(() => {
    if (!countries.length) return { code: [], currency: [], language: [], region: [] };

    const codes = [...new Set(countries.map((c) => c.cca3))].sort();
    const currencies = [...new Set(
      countries.flatMap((c) =>
        c.currencies ? Object.values(c.currencies).map((cur) => String(cur.name)) : []
      )
    )].sort();
    const languages = [...new Set(
      countries.flatMap((c) => (c.languages ? Object.values(c.languages) : []))
    )].sort();
    const regions = [...new Set(countries.map((c) => c.region))].sort();

    return { code: codes, currency: currencies, language: languages, region: regions };
  }, [countries]);

  const filteredSuggestions = useMemo(() => {
    if (!filterValue.trim() || !filterType) return [];
    const q = filterValue.toLowerCase();
    return (filterOptions[filterType] as string[]).filter((opt) =>
      opt.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [filterValue, filterType, filterOptions]);

  const handleApplyFilter = (value: string) => {
    if (!filterType) return;
    const newFilters = { ...activeFilters, [filterType]: value };
    setActiveFilters(newFilters);
    setFilterValue('');
    setFilterType(null);
    setIsOpen(false);
  };

  const handleClearFilter = (type: FilterType) => {
    const newFilters = { ...activeFilters };
    delete newFilters[type];
    setActiveFilters(newFilters);
  };

  const clearAllFilters = () => {
    setActiveFilters({});
  };

  const hasActiveFilters = Object.keys(activeFilters).length > 0;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md shadow-lg border transition-all ${
          hasActiveFilters
            ? 'border-blue-500 text-blue-600 dark:text-blue-400'
            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
        }`}
      >
        <Filter className="w-4 h-4" />
        <span className="text-sm font-medium">Filter</span>
        {hasActiveFilters && (
          <span className="ml-1 px-1.5 py-0.5 bg-blue-500 text-white text-xs rounded-full">
            {Object.keys(activeFilters).length}
          </span>
        )}
      </button>

      {/* Filter Dropdown */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-[1002]">
          <div className="p-3 border-b border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Filter by</p>
            <div className="flex flex-wrap gap-2">
              {(['code', 'currency', 'language', 'region'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(filterType === type ? null : type)}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${
                    filterType === type
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Filter Input */}
          {filterType && (
            <div className="p-3 border-b border-slate-200 dark:border-slate-700">
              <input
                type="text"
                placeholder={`Search ${filterType}...`}
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500"
              />
              {filteredSuggestions.length > 0 && (
                <div className="mt-2 space-y-1">
                  {filteredSuggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => handleApplyFilter(suggestion)}
                      className="w-full text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Active Filters */}
          {hasActiveFilters && (
            <div className="p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">Active filters</p>
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-red-500 hover:text-red-600"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(Object.entries(activeFilters) as [FilterType, string][]).map(
                  ([type, value]) => (
                    <span
                      key={`${type}-${value}`}
                      className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full text-xs"
                    >
                      <span className="capitalize">{type}:</span>
                      <span className="font-medium">{value}</span>
                      <button
                        onClick={() => handleClearFilter(type)}
                        className="ml-1 hover:text-blue-900 dark:hover:text-blue-200"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}