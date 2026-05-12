import { useCountries } from './presentation/components/features/country-detail/api/useCountries';
import { WorldMap } from './presentation/components/features/country-map/components/WorldMap';
import { CountryDetailPanel } from './presentation/components/features/country-detail/components/CountryDetailPanel';
import { SearchBar } from './presentation/components/features/search/components/SearchBar';
import { FilterBar } from './presentation/components/features/search/components/FilterBar';
import { ThemeToggle } from './presentation/components/features/theme/components/ThemeToggle';
import { MapLoadingState } from './presentation/components/features/country-detail/components/LoadingSkeleton';
import { CountriesErrorState } from './presentation/components/features/country-detail/components/ErrorState';
import { useCountryMapStore } from './presentation/components/features/country-map/hooks/useCountryMapStore';

function App() {
  const { data: countries, isLoading, isError, refetch } = useCountries();
  const selectedCountry = useCountryMapStore((s) => s.selectedCountry);

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-[1000] flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 pointer-events-none">
        <div className="pointer-events-auto">
          <h1 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">
            World Explorer
          </h1>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto">
          <div className="hidden sm:block">
            <SearchBar countries={countries ?? []} />
          </div>
          <FilterBar countries={countries ?? []} />
          <ThemeToggle />
        </div>
      </header>

      {/* Mobile Search */}
      <div className="sm:hidden absolute top-16 left-0 right-0 z-[1000] px-4 pointer-events-auto">
        <SearchBar countries={countries ?? []} />
      </div>

      {/* Map */}
      <main className="h-full w-full pt-16 sm:pt-0">
        {isLoading && <MapLoadingState />}
        {isError && <CountriesErrorState onRetry={refetch} />}
        {countries && countries.length > 0 && <WorldMap countries={countries} />}
      </main>

      {/* Country Detail Panel */}
      {selectedCountry && (
        <div className="hidden sm:block">
          <CountryDetailPanel />
        </div>
      )}

      {/* Mobile Panel */}
      {selectedCountry && (
        <div className="sm:hidden fixed inset-0 z-[1001]">
          <CountryDetailPanel />
        </div>
      )}
    </div>
  );
}

export default App;