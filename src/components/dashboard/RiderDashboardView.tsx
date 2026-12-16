import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Bike, MapPin, Plus } from 'lucide-react';
import type { BookingRequest, BookingStatus, PublicUser } from '../../types/voltshare';

interface RiderDashboardViewProps {
  user: PublicUser;
  bookings: BookingRequest[];
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => Promise<void>;
  activeSection: 'overview' | 'bookings';
}

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: 'text-amber-700 dark:text-amber-400',
  accepted: 'text-blue-700 dark:text-blue-400',
  completed: 'text-[#4D7C0F] dark:text-lime-400',
  rejected: 'text-red-700 dark:text-red-400',
  cancelled: 'text-slate-500 dark:text-slate-400',
};

export function RiderDashboardView({
  user,
  bookings,
  onUpdateBookingStatus,
  activeSection,
}: RiderDashboardViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');

  const stats = useMemo(() => {
    const completed = bookings.filter((b) => b.status === 'completed');
    const active = bookings.filter((b) => b.status === 'pending' || b.status === 'accepted');
    const totalKwh = bookings
      .filter((b) => b.status !== 'cancelled' && b.status !== 'rejected')
      .reduce((sum, b) => sum + b.estimatedKwh, 0);
    const totalSpend = completed.reduce((sum, b) => sum + b.estimatedCostInr, 0);
    return {
      totalCount: bookings.length,
      activeCount: active.length,
      totalKwh: totalKwh.toFixed(1),
      totalSpend,
    };
  }, [bookings]);

  const chartData = useMemo(() => {
    const base = [
      { day: 'Mon', kwh: 2.4, cost: 32 },
      { day: 'Tue', kwh: 3.1, cost: 40 },
      { day: 'Wed', kwh: 0, cost: 0 },
      { day: 'Thu', kwh: 3.7, cost: 48 },
      { day: 'Fri', kwh: 2.9, cost: 36 },
      { day: 'Sat', kwh: 4.5, cost: 54 },
      { day: 'Sun', kwh: Number(stats.totalKwh) || 3.2, cost: stats.totalSpend || 48 },
    ];
    return base;
  }, [stats.totalKwh, stats.totalSpend]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'all') return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Requests</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            {stats.activeCount}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Bookings</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            {stats.totalCount}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Energy Scheduled</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            {stats.totalKwh} kWh
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed Spend</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            ₹{stats.totalSpend}
          </p>
        </div>
      </div>

      {activeSection === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
                  Weekly Energy Charged (kWh)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Two-wheeler AC charging sessions across neighbourhood hosts
                </p>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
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
                  <Bar dataKey="kwh" name="Energy (kWh)" fill="#84CC16" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#4D7C0F] dark:text-lime-400 text-xs font-semibold">
                <Bike className="w-4 h-4" />
                <span>Registered Two-Wheeler</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#0B192C] dark:text-white">
                {user.vehicle?.modelName || 'No vehicle added'}
              </h3>
              {user.vehicle && (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {user.vehicle.category === 'electric_scooter'
                    ? 'Electric Scooter'
                    : 'Electric Motorcycle'}{' '}
                  · <span className="font-mono">{user.vehicle.batteryKwh} kWh</span> ·{' '}
                  {user.vehicle.preferredConnector}
                </p>
              )}
            </div>

            <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
              <Link
                to="/chargers"
                className="w-full py-2.5 px-4 text-sm font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Book a Charging Slot</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Bookings List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
            My Charging Bookings
          </h2>
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['all', 'pending', 'accepted', 'completed', 'cancelled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white dark:bg-slate-700 text-[#0B192C] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <MapPin className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No charging bookings match this filter.
            </p>
            <Link
              to="/chargers"
              className="inline-block px-4 py-2 text-xs font-semibold text-[#0B192C] bg-lime-400 rounded-lg"
            >
              Find Nearby Chargers
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`font-semibold capitalize ${STATUS_STYLE[b.status]}`}>
                      {b.status}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {b.date} at {b.startTime} ({b.durationHours}h)
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      Host: {b.ownerName}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-sm text-[#0B192C] dark:text-white">
                    {b.chargerTitle} ({b.chargerArea}, {b.chargerCity})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Vehicle: {b.riderVehicleModel} · Est. {b.estimatedKwh} kWh
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono tabular-nums font-bold text-sm text-[#0B192C] dark:text-white">
                    ₹{b.estimatedCostInr}
                  </span>

                  {(b.status === 'pending' || b.status === 'accepted') && (
                    <div className="flex items-center gap-2">
                      {b.status === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => onUpdateBookingStatus(b.id, 'completed')}
                          className="px-3 py-1.5 text-xs font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg cursor-pointer"
                        >
                          Complete Session
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onUpdateBookingStatus(b.id, 'cancelled')}
                        className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
