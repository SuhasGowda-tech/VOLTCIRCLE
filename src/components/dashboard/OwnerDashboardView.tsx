import React, { useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Check, Edit3, Plus, Trash2, X, Zap } from 'lucide-react';
import { ChargerFormModal } from './ChargerFormModal';
import type {
  AvailabilityStatus,
  BookingRequest,
  BookingStatus,
  ChargerListing,
  PublicUser,
} from '../../types/voltshare';

interface OwnerDashboardViewProps {
  user: PublicUser;
  chargers: ChargerListing[];
  bookings: BookingRequest[];
  activeSection: 'overview' | 'chargers' | 'requests';
  onCreateCharger: (
    data: Omit<
      ChargerListing,
      'id' | 'createdAt' | 'rating' | 'reviewCount' | 'verified' | 'approvedByAdmin'
    >
  ) => Promise<void>;
  onUpdateCharger: (id: string, updates: Partial<ChargerListing>) => Promise<void>;
  onDeleteCharger: (id: string) => Promise<void>;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => Promise<void>;
}

export function OwnerDashboardView({
  user,
  chargers,
  bookings,
  activeSection,
  onCreateCharger,
  onUpdateCharger,
  onDeleteCharger,
  onUpdateBookingStatus,
}: OwnerDashboardViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCharger, setEditingCharger] = useState<ChargerListing | null>(null);

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => b.status === 'pending').length;
    const completed = bookings.filter((b) => b.status === 'completed');
    const earnings = completed.reduce((sum, b) => sum + b.estimatedCostInr, 0);
    const kwhDelivered = bookings
      .filter((b) => b.status === 'completed' || b.status === 'accepted')
      .reduce((sum, b) => sum + b.estimatedKwh, 0);
    return {
      chargerCount: chargers.length,
      pending,
      earnings,
      kwhDelivered: kwhDelivered.toFixed(1),
    };
  }, [chargers, bookings]);

  const earningsChartData = useMemo(
    () => [
      { week: 'Week 1', earnings: 310, kwh: 26 },
      { week: 'Week 2', earnings: 440, kwh: 37 },
      { week: 'Week 3', earnings: 520, kwh: 43 },
      { week: 'Current', earnings: Math.max(240, stats.earnings), kwh: Number(stats.kwhDelivered) || 18 },
    ],
    [stats.earnings, stats.kwhDelivered]
  );

  const cycleStatus = async (charger: ChargerListing) => {
    const next: AvailabilityStatus =
      charger.availabilityStatus === 'available'
        ? 'busy'
        : charger.availabilityStatus === 'busy'
        ? 'offline'
        : 'available';
    await onUpdateCharger(charger.id, { availabilityStatus: next });
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">My Charging Points</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            {stats.chargerCount}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Pending Requests</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            {stats.pending}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Hosted Earnings</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            ₹{stats.earnings}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Energy Shared</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            {stats.kwhDelivered} kWh
          </p>
        </div>
      </div>

      {activeSection === 'overview' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
                Host Revenue &amp; Energy Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Weekly hosting revenue in ₹ alongside kWh delivered to two-wheelers
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingCharger(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg cursor-pointer self-start"
            >
              <Plus className="w-4 h-4" />
              <span>Add Charger</span>
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={earningsChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192C',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  name="Earnings (₹)"
                  stroke="#0B192C"
                  strokeWidth={2}
                  fill="#A3E635"
                  fillOpacity={0.35}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Incoming Booking Requests Queue */}
      {(activeSection === 'overview' || activeSection === 'requests') && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
              Incoming Rider Booking Requests
            </h2>
          </div>

          {bookings.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No booking requests received yet for your charging points.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-semibold capitalize ${
                          b.status === 'pending'
                            ? 'text-amber-600 dark:text-amber-400'
                            : b.status === 'accepted'
                            ? 'text-blue-600 dark:text-blue-400'
                            : b.status === 'completed'
                            ? 'text-[#4D7C0F] dark:text-lime-400'
                            : 'text-slate-500'
                        }`}
                      >
                        {b.status}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {b.date} · {b.startTime} ({b.durationHours}h)
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-sm text-[#0B192C] dark:text-white">
                      {b.riderName} · {b.riderVehicleModel}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Bay: {b.chargerTitle} {b.notes ? `· "${b.notes}"` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono tabular-nums font-bold text-sm text-[#0B192C] dark:text-white">
                      ₹{b.estimatedCostInr}
                    </span>
                    {b.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onUpdateBookingStatus(b.id, 'accepted')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateBookingStatus(b.id, 'rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-red-300 text-red-700 dark:text-red-400 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}
                    {b.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={() => onUpdateBookingStatus(b.id, 'completed')}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0B192C] dark:bg-lime-400 dark:text-[#0B192C] rounded-lg cursor-pointer"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Owner Chargers Inventory */}
      {(activeSection === 'overview' || activeSection === 'chargers') && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
              My Listed Chargers
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingCharger(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Listing</span>
            </button>
          </div>

          {chargers.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <Zap className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm text-slate-600 dark:text-slate-300">
                You haven&apos;t listed a residential charger yet.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingCharger(null);
                  setModalOpen(true);
                }}
                className="px-4 py-2 text-xs font-semibold text-[#0B192C] bg-lime-400 rounded-lg cursor-pointer"
              >
                Add Your First Charger
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {chargers.map((c) => (
                <div
                  key={c.id}
                  className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {c.area} · {c.city} · {c.powerKw} kW · ₹{c.pricePerHourInr}/hr
                    </p>
                    <h3 className="font-display font-semibold text-sm text-[#0B192C] dark:text-white">
                      {c.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {c.connectorTypes.join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => cycleStatus(c)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer capitalize ${
                        c.availabilityStatus === 'available'
                          ? 'border-lime-400 bg-lime-50 text-[#4D7C0F] dark:bg-lime-950/30 dark:text-lime-400'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      Status: {c.availabilityStatus}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCharger(c);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${c.title}`}
                      className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCharger(c.id)}
                      aria-label={`Delete ${c.title}`}
                      className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <ChargerFormModal
          initial={editingCharger}
          ownerId={user.id}
          ownerName={user.fullName}
          ownerPhone={user.phone}
          onClose={() => {
            setModalOpen(false);
            setEditingCharger(null);
          }}
          onSave={async (payload) => {
            if (editingCharger) {
              await onUpdateCharger(editingCharger.id, payload);
            } else {
              await onCreateCharger(payload);
            }
          }}
        />
      )}
    </div>
  );
}
