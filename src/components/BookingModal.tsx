import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, ShieldCheck, X, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { voltShareRepo } from '../services/repository';
import {
  INDIAN_TWO_WHEELER_MODELS,
  type ChargerListing,
  type TwoWheelerCategory,
} from '../types/voltshare';

interface BookingModalProps {
  charger: ChargerListing;
  onClose: () => void;
  onSuccess: () => void;
}

export function BookingModal({ charger, onClose, onSuccess }: BookingModalProps) {
  const { user } = useAuth();
  const todayStr = new Date().toISOString().split('T')[0];

  const defaultModel =
    user?.vehicle?.modelName || INDIAN_TWO_WHEELER_MODELS[0].label;

  const [date, setDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('17:00');
  const [durationHours, setDurationHours] = useState(2);
  const [vehicleModel, setVehicleModel] = useState(defaultModel);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);

  const selectedVehicleObj = INDIAN_TWO_WHEELER_MODELS.find(
    (m) => m.label === vehicleModel
  );
  const vehicleCategory: TwoWheelerCategory =
    selectedVehicleObj?.category || 'electric_scooter';

  const isCompatible = charger.supportedVehicles.includes(vehicleCategory);
  const estimatedKwh = Number(
    Math.min(
      selectedVehicleObj?.batteryKwh ?? 4.0,
      charger.powerKw * 0.72 * durationHours
    ).toFixed(1)
  );
  const estimatedCostInr =
    charger.pricingMode === 'per_kwh'
      ? Math.round(estimatedKwh * charger.pricePerKwhInr)
      : Math.round(durationHours * charger.pricePerHourInr);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user) {
      setError('Please sign in first to submit a booking request.');
      return;
    }
    if (!isCompatible) {
      setError(
        `This charger only supports ${charger.supportedVehicles
          .map((v) => (v === 'electric_scooter' ? 'Electric Scooters' : 'Electric Motorcycles'))
          .join(' & ')}.`
      );
      return;
    }
    if (charger.availabilityStatus !== 'available') {
      setError('This charging point is currently busy or offline.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await voltShareRepo.createBooking({
        chargerId: charger.id,
        chargerTitle: charger.title,
        chargerArea: charger.area,
        chargerCity: charger.city,
        riderId: user.id,
        riderName: user.fullName,
        riderPhone: user.phone,
        riderVehicleCategory: vehicleCategory,
        riderVehicleModel: vehicleModel,
        ownerId: charger.ownerId,
        ownerName: charger.ownerName,
        date,
        startTime,
        durationHours,
        estimatedKwh,
        estimatedCostInr,
        notes: notes.trim(),
      });
      setCreatedBookingId(booking.id);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#4D7C0F] dark:text-lime-400 font-medium">
              {charger.area} · {charger.city}
            </p>
            <h2
              id="booking-modal-title"
              className="font-display text-lg font-bold text-[#0B192C] dark:text-white"
            >
              {charger.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {createdBookingId ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-lime-100 text-[#4D7C0F] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B192C] dark:text-white">
                Charging Request Sent
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
                Host <span className="font-semibold">{charger.ownerName}</span> has received your
                request for <span className="font-mono">{date}</span> at{' '}
                <span className="font-mono">{startTime}</span>. Track live status from your Rider
                Dashboard.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <Link
                  to="/dashboard"
                  className="px-5 py-2.5 text-sm font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg"
                >
                  View in Dashboard
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Charger summary bar */}
              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Power</div>
                  <div className="font-mono font-semibold text-[#0B192C] dark:text-white mt-0.5">
                    {charger.powerKw} kW AC
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Tariff</div>
                  <div className="font-mono font-semibold text-[#0B192C] dark:text-white mt-0.5">
                    {charger.pricingMode === 'per_kwh'
                      ? `₹${charger.pricePerKwhInr}/kWh`
                      : `₹${charger.pricePerHourInr}/hr`}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Hours</div>
                  <div className="font-mono font-semibold text-[#0B192C] dark:text-white mt-0.5">
                    {charger.operatingHours}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{charger.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Connectors: {charger.connectorTypes.join(' · ')}</span>
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Amenities: {charger.amenities.join(' · ')}</span>
                </p>
              </div>

              {!user ? (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 space-y-3">
                  <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">
                    Sign in as an EV Rider to request a charging slot at this location.
                  </p>
                  <div className="flex items-center gap-3">
                    <Link
                      to="/login"
                      state={{ from: '/chargers' }}
                      className="px-4 py-2 text-sm font-semibold text-white bg-[#0B192C] dark:bg-lime-400 dark:text-[#0B192C] rounded-lg"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="px-4 py-2 text-sm font-medium border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200"
                    >
                      Register
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                      {error}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="bkg-vehicle"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Two-Wheeler EV Model
                    </label>
                    <select
                      id="bkg-vehicle"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      {INDIAN_TWO_WHEELER_MODELS.map((m) => (
                        <option key={m.label} value={m.label}>
                          {m.label} ({m.category === 'electric_scooter' ? 'Scooter' : 'Motorcycle'})
                        </option>
                      ))}
                    </select>
                    {!isCompatible && (
                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                        Note: This host only accepts{' '}
                        {charger.supportedVehicles
                          .map((v) =>
                            v === 'electric_scooter' ? 'Electric Scooters' : 'Electric Motorcycles'
                          )
                          .join(' / ')}
                        .
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label
                        htmlFor="bkg-date"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Date
                      </label>
                      <input
                        id="bkg-date"
                        type="date"
                        min={todayStr}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bkg-time"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Start Time
                      </label>
                      <input
                        id="bkg-time"
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bkg-duration"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Duration
                      </label>
                      <select
                        id="bkg-duration"
                        value={durationHours}
                        onChange={(e) => setDurationHours(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                      >
                        {[1, 1.5, 2, 3, 4, 5, 6].map((h) => (
                          <option key={h} value={h}>
                            {h} {h === 1 ? 'hour' : 'hours'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="bkg-notes"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Note for Host (Optional)
                    </label>
                    <input
                      id="bkg-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Bringing my own Ather portable charger"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Estimate Summary */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Clock className="w-4 h-4 text-[#4D7C0F] dark:text-lime-400" />
                      <span className="font-mono tabular-nums">~{estimatedKwh} kWh est.</span>
                    </div>
                    <div className="font-mono tabular-nums font-bold text-[#0B192C] dark:text-white">
                      Est. Total: ₹{estimatedCostInr}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || charger.availabilityStatus !== 'available'}
                    className="w-full py-3 px-4 text-sm font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                  >
                    {charger.availabilityStatus !== 'available'
                      ? 'Charger Currently Unavailable'
                      : submitting
                      ? 'Submitting Request...'
                      : 'Request Charging Slot'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
