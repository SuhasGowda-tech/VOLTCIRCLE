import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  Shield,
  Sun,
  UserCog,
  Users,
  Zap,
} from 'lucide-react';
import { VoltShareLogo } from '../components/VoltShareLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { voltShareRepo } from '../services/repository';
import { RiderDashboardView } from '../components/dashboard/RiderDashboardView';
import { OwnerDashboardView } from '../components/dashboard/OwnerDashboardView';
import { AdminDashboardView } from '../components/dashboard/AdminDashboardView';
import { ProfileSettingsView } from '../components/dashboard/ProfileSettingsView';
import type {
  BookingRequest,
  BookingStatus,
  ChargerListing,
  ContactInquiry,
  PublicUser,
  UserRole,
} from '../types/voltshare';

type TabKey =
  | 'overview'
  | 'bookings'
  | 'chargers'
  | 'requests'
  | 'moderation'
  | 'users'
  | 'admin_bookings'
  | 'profile';

export function DashboardPage() {
  const { user, loading, logout, switchRole } = useAuth();
  const { isDark, toggleDark } = useTheme();
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabKey>('overview');
  const [riderBookings, setRiderBookings] = useState<BookingRequest[]>([]);
  const [ownerBookings, setOwnerBookings] = useState<BookingRequest[]>([]);
  const [ownerChargers, setOwnerChargers] = useState<ChargerListing[]>([]);
  const [allChargers, setAllChargers] = useState<ChargerListing[]>([]);
  const [allUsers, setAllUsers] = useState<PublicUser[]>([]);
  const [allBookings, setAllBookings] = useState<BookingRequest[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);

  const loadWorkspaceData = useCallback(async () => {
    if (!user) return;
    if (user.activeRole === 'rider') {
      const b = await voltShareRepo.listBookingsForRider(user.id);
      setRiderBookings(b);
    } else if (user.activeRole === 'owner') {
      const [chargers, b] = await Promise.all([
        voltShareRepo.listChargers(true),
        voltShareRepo.listBookingsForOwner(user.id),
      ]);
      setOwnerChargers(chargers.filter((c) => c.ownerId === user.id));
      setOwnerBookings(b);
    } else if (user.activeRole === 'admin') {
      const [u, c, b, inq] = await Promise.all([
        voltShareRepo.listAllUsers(),
        voltShareRepo.listChargers(true),
        voltShareRepo.listAllBookings(),
        voltShareRepo.listInquiries(),
      ]);
      setAllUsers(u);
      setAllChargers(c);
      setAllBookings(b);
      setInquiries(inq);
    }
  }, [user]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 text-sm">
        Loading VoltShare workspace...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleRoleSwitch = async (role: UserRole) => {
    await switchRole(role);
    setTab('overview');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: BookingStatus) => {
    await voltShareRepo.updateBookingStatus(bookingId, status);
    await loadWorkspaceData();
  };

  const handleCreateCharger = async (
    payload: Omit<
      ChargerListing,
      'id' | 'createdAt' | 'rating' | 'reviewCount' | 'verified' | 'approvedByAdmin'
    >
  ) => {
    await voltShareRepo.createCharger(payload);
    await loadWorkspaceData();
  };

  const handleUpdateCharger = async (id: string, updates: Partial<ChargerListing>) => {
    await voltShareRepo.updateCharger(id, updates);
    await loadWorkspaceData();
  };

  const handleDeleteCharger = async (id: string) => {
    await voltShareRepo.deleteCharger(id);
    await loadWorkspaceData();
  };

  const handleUpdateUser = async (
    userId: string,
    updates: { verified?: boolean; suspended?: boolean }
  ) => {
    await voltShareRepo.updateUserModeration(userId, updates);
    await loadWorkspaceData();
  };

  const handleToggleInquiry = async (id: string) => {
    await voltShareRepo.toggleInquiryResolved(id);
    await loadWorkspaceData();
  };

  const navItems: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] =
    user.activeRole === 'rider'
      ? [
          { key: 'overview', label: 'Rider Overview', icon: LayoutDashboard },
          { key: 'bookings', label: 'My Bookings', icon: CalendarCheck },
          { key: 'profile', label: 'Profile & Vehicle', icon: UserCog },
        ]
      : user.activeRole === 'owner'
      ? [
          { key: 'overview', label: 'Host Overview', icon: LayoutDashboard },
          { key: 'chargers', label: 'My Chargers', icon: Zap },
          { key: 'requests', label: 'Booking Requests', icon: CalendarCheck },
          { key: 'profile', label: 'Profile & Roles', icon: UserCog },
        ]
      : [
          { key: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
          { key: 'moderation', label: 'Charger Moderation', icon: Shield },
          { key: 'users', label: 'Users & Roles', icon: Users },
          { key: 'admin_bookings', label: 'Bookings & Inquiries', icon: CalendarCheck },
          { key: 'profile', label: 'Account Settings', icon: UserCog },
        ];

  const roleDisplayName =
    user.activeRole === 'rider'
      ? 'EV Rider Workspace'
      : user.activeRole === 'owner'
      ? 'Charger Owner Workspace'
      : 'Administrator Console';

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 font-display font-bold text-base text-[#0B192C] dark:text-white"
          >
            <VoltShareLogo size={26} variant={isDark ? 'inverted' : 'default'} />
            <span>VoltShare</span>
          </Link>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            {/* Multi-role Switcher */}
            {user.roles.length > 1 && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 px-2">
                  Active Workspace Role
                </p>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {user.roles.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleSwitch(r)}
                      className={`py-1.5 px-2 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                        user.activeRole === r
                          ? 'bg-white dark:bg-slate-700 text-[#0B192C] dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {r === 'owner' ? 'Host' : r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <nav className="space-y-1" aria-label="Dashboard navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B192C] text-white dark:bg-lime-400 dark:text-[#0B192C]'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <Link
                to="/chargers"
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Explore Map</span>
              </Link>
            </nav>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="px-3 py-2">
              <p className="text-sm font-semibold text-[#0B192C] dark:text-white truncate">
                {user.fullName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.city} · {user.activeRole === 'owner' ? 'Charger Owner' : user.activeRole === 'admin' ? 'Admin' : 'EV Rider'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="lg:hidden shrink-0">
              <VoltShareLogo size={26} variant={isDark ? 'inverted' : 'default'} />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-lg text-[#0B192C] dark:text-white truncate">
                {roleDisplayName}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleDark}
              aria-label={isDark ? 'Switch to light dashboard' : 'Switch to dark dashboard'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-lime-400" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>

            <Link
              to="/chargers"
              className="px-3.5 py-1.5 text-xs font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg whitespace-nowrap"
            >
              Find Chargers
            </Link>
          </div>
        </header>

        {/* Mobile Tab Strip */}
        <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {user.roles.length > 1 &&
            user.roles.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleSwitch(r)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap capitalize ${
                  user.activeRole === r
                    ? 'border-[#0B192C] bg-[#0B192C] text-white dark:border-lime-400 dark:bg-lime-400 dark:text-[#0B192C]'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                Role: {r === 'owner' ? 'Host' : r}
              </button>
            ))}

          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                tab === item.key
                  ? 'bg-slate-100 dark:bg-slate-800 text-[#0B192C] dark:text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 whitespace-nowrap"
          >
            Logout
          </button>
        </div>

        {/* Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {tab === 'profile' ? (
            <ProfileSettingsView user={user} onDataReset={loadWorkspaceData} />
          ) : user.activeRole === 'rider' ? (
            <RiderDashboardView
              user={user}
              bookings={riderBookings}
              activeSection={tab === 'bookings' ? 'bookings' : 'overview'}
              onUpdateBookingStatus={handleUpdateBookingStatus}
            />
          ) : user.activeRole === 'owner' ? (
            <OwnerDashboardView
              user={user}
              chargers={ownerChargers}
              bookings={ownerBookings}
              activeSection={
                tab === 'chargers'
                  ? 'chargers'
                  : tab === 'requests'
                  ? 'requests'
                  : 'overview'
              }
              onCreateCharger={handleCreateCharger}
              onUpdateCharger={handleUpdateCharger}
              onDeleteCharger={handleDeleteCharger}
              onUpdateBookingStatus={handleUpdateBookingStatus}
            />
          ) : (
            <AdminDashboardView
              currentAdminId={user.id}
              users={allUsers}
              chargers={allChargers}
              bookings={allBookings}
              inquiries={inquiries}
              activeSection={
                tab === 'moderation'
                  ? 'moderation'
                  : tab === 'users'
                  ? 'users'
                  : tab === 'admin_bookings'
                  ? 'bookings'
                  : 'overview'
              }
              onUpdateCharger={handleUpdateCharger}
              onUpdateUser={handleUpdateUser}
              onToggleInquiry={handleToggleInquiry}
            />
          )}
        </main>
      </div>
    </div>
    </div>
  );
}
