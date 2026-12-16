import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  INDIAN_CITIES,
  type AvailabilityStatus,
  type ChargerListing,
  type ConnectorType,
  type PricingMode,
  type TwoWheelerCategory,
} from '../../types/voltshare';

interface ChargerFormModalProps {
  initial?: ChargerListing | null;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  onClose: () => void;
  onSave: (
    data: Omit<
      ChargerListing,
      'id' | 'createdAt' | 'rating' | 'reviewCount' | 'verified' | 'approvedByAdmin'
    >
  ) => Promise<void>;
}

const ALL_CONNECTORS: ConnectorType[] = [
  '16A 3-Pin Socket',
  'Type-6 / Ather Grid',
  'Bharat AC-001 (3.3kW)',
  'Portable 5A/15A Socket',
];

const AMENITY_OPTIONS = [
  'Covered Bay',
  'CCTV Monitored',
  'Surge Protected',
  'Helmet Locker',
  'Gated Driveway',
  'Monsoon Sealed Box',
];

export function ChargerFormModal({
  initial,
  ownerId,
  ownerName,
  ownerPhone,
  onClose,
  onSave,
}: ChargerFormModalProps) {
  const [title, setTitle] = useState(initial?.title || '');
  const [city, setCity] = useState(initial?.city || 'Bengaluru');
  const [area, setArea] = useState(initial?.area || '');
  const [address, setAddress] = useState(initial?.address || '');
  const [powerKw, setPowerKw] = useState(initial?.powerKw || 3.3);
  const [pricingMode, setPricingMode] = useState<PricingMode>(initial?.pricingMode || 'hourly');
  const [pricePerHourInr, setPricePerHourInr] = useState(initial?.pricePerHourInr || 24);
  const [pricePerKwhInr, setPricePerKwhInr] = useState(initial?.pricePerKwhInr || 12);
  const [operatingHours, setOperatingHours] = useState(initial?.operatingHours || '07:00 – 22:00');
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(
    initial?.availabilityStatus || 'available'
  );
  const [connectors, setConnectors] = useState<ConnectorType[]>(
    initial?.connectorTypes || ['16A 3-Pin Socket']
  );
  const [supportedVehicles, setSupportedVehicles] = useState<TwoWheelerCategory[]>(
    initial?.supportedVehicles || ['electric_scooter', 'electric_motorcycle']
  );
  const [amenities, setAmenities] = useState<string[]>(
    initial?.amenities || ['Covered Bay', 'Surge Protected']
  );
  const [description, setDescription] = useState(initial?.description || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleConnector = (conn: ConnectorType) => {
    setConnectors((prev) =>
      prev.includes(conn) ? prev.filter((c) => c !== conn) : [...prev, conn]
    );
  };

  const toggleVehicle = (cat: TwoWheelerCategory) => {
    setSupportedVehicles((prev) =>
      prev.includes(cat) ? prev.filter((v) => v !== cat) : [...prev, cat]
    );
  };

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 4) {
      setError('Please enter a descriptive charger title.');
      return;
    }
    if (!area.trim() || !address.trim()) {
      setError('Please enter both neighbourhood area and street address.');
      return;
    }
    if (connectors.length === 0) {
      setError('Select at least one two-wheeler connector type.');
      return;
    }
    if (supportedVehicles.length === 0) {
      setError('Select at least one supported two-wheeler category.');
      return;
    }

    const cityPreset = INDIAN_CITIES.find((c) => c.name === city) || INDIAN_CITIES[0];
    // Slight deterministic offset if creating a new charger so markers don't overlap city center
    const jitterLat = initial?.lat ?? cityPreset.lat + (Math.random() - 0.5) * 0.035;
    const jitterLng = initial?.lng ?? cityPreset.lng + (Math.random() - 0.5) * 0.035;

    setSaving(true);
    try {
      await onSave({
        ownerId,
        ownerName,
        ownerPhone,
        title: title.trim(),
        city,
        area: area.trim(),
        address: address.trim(),
        lat: Number(jitterLat.toFixed(5)),
        lng: Number(jitterLng.toFixed(5)),
        powerKw: Number(powerKw),
        connectorTypes: connectors,
        supportedVehicles,
        pricePerHourInr: Number(pricePerHourInr),
        pricePerKwhInr: Number(pricePerKwhInr),
        pricingMode,
        availabilityStatus,
        operatingHours: operatingHours.trim(),
        amenities,
        description:
          description.trim() ||
          'Residential two-wheeler charging socket with safe parking access.',
        imageUrl: initial?.imageUrl || '/src/assets/images/host_home_charger_1797428058328.jpg',
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save charger.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="charger-form-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2
            id="charger-form-title"
            className="font-display text-lg font-bold text-[#0B192C] dark:text-white"
          >
            {initial ? 'Edit Charging Point' : 'List a New Two-Wheeler Charging Point'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close charger form"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Listing Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Jayanagar 4th Block Covered 16A Point"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                City
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {INDIAN_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Neighbourhood / Area
              </label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Jayanagar"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Status
              </label>
              <select
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Street Address / Landmark
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 24, 11th Main Road, near Cool Joint"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Power (kW)
              </label>
              <input
                type="number"
                step="0.1"
                min="1.0"
                max="7.4"
                value={powerKw}
                onChange={(e) => setPowerKw(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Billing Mode
              </label>
              <select
                value={pricingMode}
                onChange={(e) => setPricingMode(e.target.value as PricingMode)}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="hourly">Per Hour (₹/hr)</option>
                <option value="per_kwh">Per kWh (₹/kWh)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Rate (₹/hr)
              </label>
              <input
                type="number"
                min="10"
                max="100"
                value={pricePerHourInr}
                onChange={(e) => setPricePerHourInr(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Rate (₹/kWh)
              </label>
              <input
                type="number"
                min="6"
                max="35"
                value={pricePerKwhInr}
                onChange={(e) => setPricePerKwhInr(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 font-mono text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Supported Two-Wheeler EVs (Exclusively 2-Wheelers)
            </label>
            <div className="flex flex-wrap gap-3">
              {[
                { id: 'electric_scooter' as const, label: 'Electric Scooters' },
                { id: 'electric_motorcycle' as const, label: 'Electric Motorcycles' },
              ].map((v) => (
                <label
                  key={v.id}
                  className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={supportedVehicles.includes(v.id)}
                    onChange={() => toggleVehicle(v.id)}
                    className="accent-[#0B192C]"
                  />
                  <span>{v.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Connector Types Available
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALL_CONNECTORS.map((conn) => (
                <label
                  key={conn}
                  className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={connectors.includes(conn)}
                    onChange={() => toggleConnector(conn)}
                    className="accent-[#0B192C]"
                  />
                  <span>{conn}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Operating Hours
              </label>
              <input
                type="text"
                value={operatingHours}
                onChange={(e) => setOperatingHours(e.target.value)}
                placeholder="07:00 – 22:00"
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Bay Amenities
              </label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((am) => (
                  <button
                    key={am}
                    type="button"
                    onClick={() => toggleAmenity(am)}
                    className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                      amenities.includes(am)
                        ? 'bg-[#0B192C] text-white border-[#0B192C] dark:bg-lime-400 dark:text-[#0B192C] dark:border-lime-400'
                        : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {am}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Parking &amp; Access Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mention gate instructions, covered roof, or portable charger hook..."
              className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {saving ? 'Saving...' : initial ? 'Save Changes' : 'Publish Charger'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
