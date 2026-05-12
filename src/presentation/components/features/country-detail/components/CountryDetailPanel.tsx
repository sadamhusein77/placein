import { motion } from 'framer-motion';
import { X, Globe, Users, Languages, Coins, Clock, MapPin } from 'lucide-react';
import { useCountries } from '../api/useCountries';
import { useCountryMapStore } from '../../country-map/hooks/useCountryMapStore';
import type { Country } from '../types/country';

export function CountryDetailPanel() {
  const selectedCountry = useCountryMapStore((s) => s.selectedCountry);
  const setSelectedCountry = useCountryMapStore((s) => s.setSelectedCountry);
  const visitedCountries = useCountryMapStore((s) => s.visitedCountries);
  const { data: countries } = useCountries();

  if (!selectedCountry) return null;

  const country = selectedCountry;

  const formatPopulation = (pop: number) =>
    pop >= 1_000_000
      ? `${(pop / 1_000_000).toFixed(1)}M`
      : pop >= 1_000
      ? `${(pop / 1_000).toFixed(1)}K`
      : pop.toString();

  const languages = country.languages
    ? Object.values(country.languages).join(', ')
    : 'N/A';

  const currencies = country.currencies
    ? Object.values(country.currencies)
        .map((c) => `${c.name} (${c.symbol})`)
        .join(', ')
    : 'N/A';

  return (
    <motion.aside
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-l border-slate-200 dark:border-slate-700 shadow-2xl z-[1001] overflow-y-auto"
    >
      {/* Header */}
      <div className="sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={country.flags.svg}
            alt={`${country.name.common} flag`}
            className="w-10 h-7 object-cover rounded shadow"
          />
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              {country.name.common}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{country.name.official}</p>
          </div>
        </div>
        <button
          onClick={() => setSelectedCountry(null)}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5 text-slate-600 dark:text-slate-300" />
        </button>
      </div>

      {/* Navigation Breadcrumb */}
      {visitedCountries.length > 1 && (
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Navigation Path</p>
          <div className="flex items-center gap-1 text-sm text-slate-700 dark:text-slate-300 overflow-x-auto">
            {visitedCountries.slice(-3).map((code, i) => {
              const c = countries?.find((x: Country) => x.cca3 === code);
              return (
                <span key={code} className="flex items-center gap-1 whitespace-nowrap">
                  {c?.name.common ?? code}
                  {i < visitedCountries.slice(-3).length - 1 && (
                    <span className="text-slate-400 mx-1">→</span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-4 space-y-6">
        {/* Flag Image */}
        <div className="relative rounded-xl overflow-hidden shadow-lg">
          <img
            src={country.flags.png}
            alt={`${country.name.common} flag`}
            className="w-full h-48 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <InfoCard icon={<Globe className="w-4 h-4" />} label="Region" value={country.region} />
          <InfoCard
            icon={<MapPin className="w-4 h-4" />}
            label="Subregion"
            value={country.subregion ?? 'N/A'}
          />
          <InfoCard
            icon={<Users className="w-4 h-4" />}
            label="Population"
            value={formatPopulation(country.population)}
          />
          <InfoCard icon={<Coins className="w-4 h-4" />} label="Currency" value={currencies} />
          <InfoCard icon={<Languages className="w-4 h-4" />} label="Languages" value={languages} />
          <InfoCard
            icon={<Clock className="w-4 h-4" />}
            label="Timezones"
            value={country.timezones.join(', ')}
          />
        </div>
      </div>
    </motion.aside>
  );
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3">
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-1">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p
        className="text-sm font-medium text-slate-900 dark:text-white truncate"
        title={value}
      >
        {value}
      </p>
    </div>
  );
}