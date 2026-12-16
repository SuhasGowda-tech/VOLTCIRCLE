import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LocateFixed, MapPin, Search, SlidersHorizontal, Zap } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { LeafletChargerMap } from '../components/LeafletChargerMap';
import { BookingModal } from '../components/BookingModal';
import { voltShareRepo } from '../services/repository';
import {
  INDIAN_CITIES,
  type ChargerListing,
  type ConnectorType,
  type TwoWheelerCategory,
} from '../types/voltshare';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function FindChargersPage() {
  const [searchParams] = useSearchParams();
  const initialSelected = searchParams.get('selected');

  const [chargers, setChargers] = useState<ChargerListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('Bengaluru');
  const [vehicleFilter, setVehicleFilter] = useState<'all' | TwoWheelerCategory>('all');
  const [connectorFilter, setConnectorFilter] = useState<'all' | ConnectorType>('all');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [maxPriceInr, setMaxPriceInr] = useState(50);

  const [selectedCharger, setSelectedCharger] = useState<ChargerListing | null>(null);
  const [bookingTarget, setBookingTarget] = useState<ChargerListing | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [geoStatus, setGeoStatus] = useState('');

  const loadChargers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await voltShareRepo.listChargers(false);
      setChargers(list);
      if (initialSelected) {
        const match = list.find((c) => c.id === initialSelected);
        if (match) {
          setSelectedCharger(match);
          setSelectedCity(match.city);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [initialSelected]);

  useEffect(() => {
    loadChargers();
  }, [loadChargers]);

  const filteredChargers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chargers.filter((c) => {
      if (selectedCity !== 'All Cities' && c.city !== selectedCity) return false;
      if (vehicleFilter !== 'all' && !c.supportedVehicles.includes(vehicleFilter)) return false;
      if (connectorFilter !== 'all' && !c.connectorTypes.includes(connectorFilter)) return false;
      if (availableOnly && c.availabilityStatus !== 'available') return false;
      if (c.pricePerHourInr > maxPriceInr) return false;
      if (q) {
        const hay = `${c.title} ${c.area} ${c.city} ${c.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [chargers, selectedCity, vehicleFilter, connectorFilter, availableOnly, maxPriceInr, searchQuery]);

  const mapView = useMemo(() => {
    if (selectedCharger) {
      return {
        center: [selectedCharger.lat, selectedCharger.lng] as [number, number],
        zoom: 14,
      };
    }
    if (selectedCity === 'All Cities') {
      return { center: [20.5937, 78.9629] as [number, number], zoom: 5 };
    }
    const cityObj = INDIAN_CITIES.find((c) => c.name === selectedCity);
    return cityObj
      ? { center: [cityObj.lat, cityObj.lng] as [number, number], zoom: cityObj.zoom }
      : { center: [12.9716, 77.5946] as [number, number], zoom: 12 };
  }, [selectedCharger, selectedCity]);

  const handleUseMyLocation = () => {
    setGeoStatus('');
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(coords);
        setSelectedCity('All Cities');
        setSelectedCharger(null);
        setGeoStatus('Location centered on your coordinates.');
      },
      () => {
        setGeoStatus('Location permission denied. Select a city above to browse.');
      }
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header & City Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C] tracking-tight">
              Find Nearby Two-Wheeler EV Chargers
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Discover verified residential sockets for electric scooters and electric motorcycles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
              {['All Cities', ...INDIAN_CITIES.map((c) => c.name)].map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    setSelectedCity(city);
                    setSelectedCharger(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCity === city
                      ? 'bg-[#0B192C] text-white'
                      : 'text-slate-600 hover:text-[#0B192C]'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-slate-200 hover:border-[#0B192C] rounded-lg text-slate-700 cursor-pointer whitespace-nowrap"
            >
              <LocateFixed className="w-3.5 h-3.5 text-[#4D7C0F]" />
              <span>Near Me</span>
            </button>
          </div>
        </div>

        {geoStatus && (
          <p className="text-xs text-slate-600">{geoStatus}</p>
        )}

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search area, street, or host..."
              aria-label="Search chargers by area or title"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value as 'all' | TwoWheelerCategory)}
              aria-label="Filter by two-wheeler type"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All 2-Wheelers (Scooter &amp; Bike)</option>
              <option value="electric_scooter">Electric Scooters Only</option>
              <option value="electric_motorcycle">Electric Motorcycles Only</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={connectorFilter}
              onChange={(e) => setConnectorFilter(e.target.value as 'all' | ConnectorType)}
              aria-label="Filter by connector type"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Connector Types</option>
              <option value="16A 3-Pin Socket">16A 3-Pin Socket</option>
              <option value="Type-6 / Ather Grid">Type-6 / Ather Grid</option>
              <option value="Bharat AC-001 (3.3kW)">Bharat AC-001 (3.3kW)</option>
              <option value="Portable 5A/15A Socket">Portable 5A/15A Socket</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="rounded accent-[#0B192C]"
              />
              <span>Available Only</span>
            </label>
          </div>

          <div className="md:col-span-12 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
            <div className="flex items-center gap-3">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span>Max Rate:</span>
              <input
                type="range"
                min={15}
                max={50}
                value={maxPriceInr}
                onChange={(e) => setMaxPriceInr(Number(e.target.value))}
                aria-label="Maximum hourly price in Rupees"
                className="w-32 accent-[#0B192C] cursor-pointer"
              />
              <span className="font-mono tabular-nums font-semibold text-[#0B192C]">
                Up to ₹{maxPriceInr}/hr
              </span>
            </div>
            <span className="font-mono tabular-nums">
              Showing {filteredChargers.length} charging {filteredChargers.length === 1 ? 'point' : 'points'}
            </span>
          </div>
        </div>

        {/* Map + List Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Charger List */}
          <div className="lg:col-span-5 space-y-3 max-h-[620px] overflow-y-auto pr-1">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-36 rounded-xl bg-white border border-slate-200 animate-pulse p-5"
                  />
                ))}
              </div>
            ) : filteredChargers.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
                <Zap className="w-8 h-8 text-slate-400 mx-auto" />
                <h2 className="font-display font-bold text-[#0B192C] text-base">
                  No matching chargers found
                </h2>
                <p className="text-sm text-slate-600">
                  Try expanding to All Cities or raising your maximum hourly tariff filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCity('All Cities');
                    setVehicleFilter('all');
                    setConnectorFilter('all');
                    setAvailableOnly(false);
                    setMaxPriceInr(50);
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0B192C] rounded-lg cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredChargers.map((charger) => {
                const isSelected = selectedCharger?.id === charger.id;
                const distKm = userLocation
                  ? haversineKm(userLocation[0], userLocation[1], charger.lat, charger.lng)
                  : null;
                const statusLabel =
                  charger.availabilityStatus === 'available'
                    ? 'Available'
                    : charger.availabilityStatus === 'busy'
                    ? 'In Use'
                    : 'Offline';

                return (
                  <div
                    key={charger.id}
                    onClick={() => setSelectedCharger(charger)}
                    className={`bg-white rounded-xl border p-4 transition-colors cursor-pointer space-y-3 ${
                      isSelected
                        ? 'border-[#0B192C] ring-1 ring-[#0B192C]'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-500">
                          {charger.area} · {charger.city}
                          {distKm !== null ? ` · ${distKm.toFixed(1)} km away` : ''}
                        </p>
                        <h2 className="font-display font-bold text-[#0B192C] text-base mt-0.5">
                          {charger.title}
                        </h2>
                      </div>
                      <span className="font-mono tabular-nums text-sm font-bold text-[#0B192C] shrink-0">
                        ₹{charger.pricePerHourInr}/hr
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">{charger.description}</p>

                    <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span
                        className={`font-semibold ${
                          charger.availabilityStatus === 'available'
                            ? 'text-[#4D7C0F]'
                            : 'text-amber-700'
                        }`}
                      >
                        {statusLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{charger.powerKw} kW</span>
                      <span aria-hidden="true">·</span>
                      <span>{charger.connectorTypes[0]}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {charger.supportedVehicles
                          .map((v) => (v === 'electric_scooter' ? 'Scooters' : 'Motorcycles'))
                          .join(' & ')}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500 flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{charger.address}</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCharger(charger);
                          setBookingTarget(charger);
                        }}
                        className="px-3.5 py-1.5 text-xs font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Book Slot
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Interactive Leaflet Map */}
          <div className="lg:col-span-7 space-y-3">
            <LeafletChargerMap
              chargers={filteredChargers}
              selectedChargerId={selectedCharger?.id}
              onSelectCharger={(c) => setSelectedCharger(c)}
              center={mapView.center}
              zoom={mapView.zoom}
              userLocation={userLocation}
            />

            {selectedCharger && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#4D7C0F] font-medium">
                    Selected Charging Point · Host: {selectedCharger.ownerName}
                  </p>
                  <h3 className="font-display font-bold text-[#0B192C] text-base">
                    {selectedCharger.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {selectedCharger.operatingHours} · {selectedCharger.amenities.join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingTarget(selectedCharger)}
                  className="px-5 py-2.5 text-sm font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Request Booking
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {bookingTarget && (
        <BookingModal
          charger={bookingTarget}
          onClose={() => setBookingTarget(null)}
          onSuccess={() => {
            loadChargers();
          }}
        />
      )}

      <Footer />
    </div>
  );
}
