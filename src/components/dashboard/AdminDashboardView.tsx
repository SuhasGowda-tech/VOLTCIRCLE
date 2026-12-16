import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type {
  BookingRequest,
  ChargerListing,
  ContactInquiry,
  PublicUser,
} from '../../types/voltshare';

interface AdminDashboardViewProps {
  currentAdminId: string;
  users: PublicUser[];
  chargers: ChargerListing[];
  bookings: BookingRequest[];
  inquiries: ContactInquiry[];
  activeSection: 'overview' | 'moderation' | 'users' | 'bookings';
  onUpdateCharger: (id: string, updates: Partial<ChargerListing>) => Promise<void>;
  onUpdateUser: (userId: string, updates: { verified?: boolean; suspended?: boolean }) => Promise<void>;
  onToggleInquiry: (id: string) => Promise<void>;
}

export function AdminDashboardView({
  currentAdminId,
  users,
  chargers,
  bookings,
  inquiries,
  activeSection,
  onUpdateCharger,
  onUpdateUser,
  onToggleInquiry,
}: AdminDashboardViewProps) {
  const cityChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    chargers.forEach((c) => {
      counts[c.city] = (counts[c.city] || 0) + 1;
    });
    return Object.entries(counts).map(([city, count]) => ({ city, count }));
  }, [chargers]);

  const totalVolumeInr = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'completed' || b.status === 'accepted')
        .reduce((sum, b) => sum + b.estimatedCostInr, 0),
    [bookings]
  );

  return (
    <div className="space-y-6">
      {/* Admin KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Registered Accounts</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            {users.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Listed Chargers</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            {chargers.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Platform Bookings</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            {bookings.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Booking Value</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#0B192C] dark:text-white mt-1">
            ₹{totalVolumeInr}
          </p>
        </div>
      </div>

      {activeSection === 'overview' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white mb-1">
            Chargers by City
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Active residential two-wheeler sockets across India
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="city" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192C',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Chargers" fill="#0B192C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Charger Moderation */}
      {(activeSection === 'overview' || activeSection === 'moderation') && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
              Charger Verification &amp; Moderation
            </h2>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {chargers.map((c) => (
              <div
                key={c.id}
                className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {c.city} · Host: {c.ownerName} · {c.powerKw} kW · ₹{c.pricePerHourInr}/hr
                  </p>
                  <h3 className="font-display font-semibold text-sm text-[#0B192C] dark:text-white">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {c.verified ? 'Verified Socket' : 'Pending Safety Verification'} ·{' '}
                    {c.approvedByAdmin ? 'Published on Map' : 'Suspended from Map'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateCharger(c.id, { verified: !c.verified })}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      c.verified
                        ? 'border-lime-400 bg-lime-50 text-[#4D7C0F] dark:bg-lime-950/30 dark:text-lime-400'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {c.verified ? 'Verified ✓' : 'Mark Verified'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateCharger(c.id, { approvedByAdmin: !c.approvedByAdmin })}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      c.approvedByAdmin
                        ? 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/30'
                        : 'border-red-300 text-red-700 dark:text-red-400'
                    }`}
                  >
                    {c.approvedByAdmin ? 'Suspend Listing' : 'Re-Approve'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User Directory */}
      {(activeSection === 'overview' || activeSection === 'users') && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
              Community Members &amp; Roles
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Roles</th>
                  <th className="px-5 py-3 font-medium">City</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[#0B192C] dark:text-white">{u.fullName}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                        {u.email}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300 capitalize">
                      {u.roles.join(' + ')}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {u.city}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span
                        className={
                          u.suspended
                            ? 'text-red-600 font-medium'
                            : 'text-[#4D7C0F] dark:text-lime-400 font-medium'
                        }
                      >
                        {u.suspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.id !== currentAdminId && (
                        <button
                          type="button"
                          onClick={() => onUpdateUser(u.id, { suspended: !u.suspended })}
                          className="px-3 py-1 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          {u.suspended ? 'Restore' : 'Suspend'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bookings & Contact Inquiries */}
      {(activeSection === 'overview' || activeSection === 'bookings') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
                Recent Network Bookings
              </h2>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {bookings.slice(0, 8).map((b) => (
                <div key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#0B192C] dark:text-white">
                      {b.riderName} → {b.chargerArea}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {b.date} · {b.riderVehicleModel} · {b.status}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#0B192C] dark:text-white">
                    ₹{b.estimatedCostInr}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
                Contact Form Inquiries
              </h2>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {inquiries.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">No inquiries yet.</p>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq.id} className="px-5 py-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0B192C] dark:text-white">
                        {inq.name} · {inq.topic}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleInquiry(inq.id)}
                        className="text-xs font-medium text-[#4D7C0F] dark:text-lime-400 hover:underline cursor-pointer"
                      >
                        {inq.resolved ? 'Resolved ✓' : 'Mark Resolved'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 font-mono">{inq.email}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{inq.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
