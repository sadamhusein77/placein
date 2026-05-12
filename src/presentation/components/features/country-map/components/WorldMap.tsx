import { useEffect, useState, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import type { Country } from '../../country-detail/types/country';
import { useCountryMapStore } from '../hooks/useCountryMapStore';
import 'leaflet/dist/leaflet.css';

interface WorldMapProps {
  countries: Country[];
}

// Default coordinates for countries (subset for major ones)
const countryCoordinates: Record<string, [number, number]> = {
  ID: [-2.5, 118],
  US: [37.09, -95.71],
  CN: [35.86, 104.19],
  IN: [20.59, 78.96],
  BR: [-14.23, -51.92],
  PK: [30.37, 69.34],
  NG: [9.08, 8.67],
  BD: [23.68, 90.35],
  RU: [61.52, 105.31],
  MX: [23.63, -102.55],
  JP: [36.2, 138.25],
  ET: [9.14, 40.48],
  PH: [12.87, 121.77],
  EG: [26.82, 30.8],
  VN: [14.05, 108.27],
  DE: [51.16, 10.45],
  TR: [38.96, 35.24],
  IR: [32.42, 53.68],
  TH: [15.87, 100.99],
  GB: [55.37, -3.43],
  FR: [46.22, 2.21],
  IT: [41.87, 12.56],
  TZ: [-6.36, 34.88],
  ZA: [-30.55, 22.93],
  KE: [-0.02, 37.9],
  KR: [35.9, 127.76],
  ES: [40.46, -3.74],
  AR: [-38.41, -63.61],
  UK: [55.37, -3.43],
  CA: [56.13, -106.34],
  AU: [-25.27, 133.77],
};

function MapController() {
  const map = useMap();
  const selectedCountry = useCountryMapStore((s) => s.selectedCountry);
  const lastCountryRef = useRef('');

  useEffect(() => {
    if (!selectedCountry) return;

    const coords = countryCoordinates[selectedCountry.cca2];
    if (!coords) return;

    // First time selecting: zoom in. Subsequent clicks: just pan
    if (lastCountryRef.current === '') {
      map.flyTo(coords, 5, { duration: 1 });
    } else {
      map.setView(coords, map.getZoom(), { animate: true, duration: 0.5 });
    }

    lastCountryRef.current = selectedCountry.cca3;
  }, [selectedCountry, map]);

  return null;
}

function Legend() {
  const activeFilters = useCountryMapStore((s) => s.activeFilters);

  if (Object.keys(activeFilters).length === 0) return null;

  return (
    <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-lg shadow-lg p-3 border border-slate-200 dark:border-slate-700">
      <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Filter Legend</p>
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-amber-400 opacity-60" />
          <span className="text-xs text-slate-600 dark:text-slate-400">Filtered</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-emerald-500 opacity-60" />
          <span className="text-xs text-slate-600 dark:text-slate-400">Selected</span>
        </div>
      </div>
      {Object.entries(activeFilters).map(([type, value]) => (
        <p key={type} className="text-xs text-slate-500 dark:text-slate-400 mt-1 capitalize">
          {type}: {value}
        </p>
      ))}
    </div>
  );
}

export function WorldMap({ countries }: WorldMapProps) {
  const {
    hoveredCountry,
    selectedCountry,
    activeFilters,
    setSelectedCountry,
    setHoveredCountry,
  } = useCountryMapStore();
  const [geoData, setGeoData] = useState<GeoJSON.FeatureCollection | null>(null);

  // Create lookup maps
  const countryByCode = useMemo(() => {
    const map = new Map<string, Country>();
    countries.forEach((c) => map.set(c.cca3, c));
    return map;
  }, [countries]);

  // Check if a country matches the active filters
  const matchesFilters = (country: Country): boolean => {
    if (Object.keys(activeFilters).length === 0) return false;

    for (const [type, value] of Object.entries(activeFilters)) {
      if (type === 'code' && country.cca3 !== value) return false;
      if (type === 'region' && country.region !== value) return false;
      if (type === 'currency') {
        const hasCurrency = country.currencies && Object.values(country.currencies).some(
          (c) => c.name === value
        );
        if (!hasCurrency) return false;
      }
      if (type === 'language') {
        const hasLang = country.languages && Object.values(country.languages).includes(value);
        if (!hasLang) return false;
      }
    }
    return true;
  };

  useEffect(() => {
    fetch(
      'https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson'
    )
      .then((res) => res.json())
      .then((data) => setGeoData(data))
      .catch((err) => console.error('Failed to load GeoJSON:', err));
  }, []);

  const onEachFeature = (feature: GeoJSON.Feature, layer: L.Layer) => {
    const props = feature.properties as Record<string, string> | undefined;
    const isoCode = props?.['ISO3166-1-Alpha-3'] || '';
    const country = countryByCode.get(isoCode);

    if (country) {
      layer.on({
        click: () => setSelectedCountry(country),
        mouseover: () => setHoveredCountry(country),
        mouseout: () => setHoveredCountry(null),
      });
    }
  };

  const getStyle = (feature: GeoJSON.Feature | undefined) => {
    const props = feature?.properties as Record<string, string> | undefined;
    const isoCode = props?.['ISO3166-1-Alpha-3'] || '';
    const country = countryByCode.get(isoCode);

    // Selected country gets green highlight
    if (isoCode === selectedCountry?.cca3) {
      return { fillColor: '#10b981', fillOpacity: 0.6, color: '#047857', weight: 3 };
    }
    // Hovered country gets purple highlight
    if (isoCode === hoveredCountry?.cca3) {
      return { fillColor: '#8b5cf6', fillOpacity: 0.6, color: '#6d28d9', weight: 2 };
    }
    // Filtered countries get amber highlight
    if (country && matchesFilters(country)) {
      return { fillColor: '#f59e0b', fillOpacity: 0.5, color: '#d97706', weight: 2 };
    }
    return { fillColor: '#3b82f6', fillOpacity: 0.3, color: '#1e40af', weight: 1 };
  };

  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      className="h-full w-full"
      style={{ height: '100%', width: '100%' }}
      worldCopyJump={false}
      maxBounds={[[-85, -180], [85, 180]]}
      maxBoundsViscosity={1.0}
      minZoom={2}
      maxZoom={7}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {geoData && (
        <GeoJSON data={geoData} onEachFeature={onEachFeature} style={getStyle} />
      )}
      <MapController />
      <Legend />
    </MapContainer>
  );
}