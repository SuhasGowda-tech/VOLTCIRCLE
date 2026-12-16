import React, { useState } from 'react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { voltShareRepo } from '../../services/repository';
import {
  INDIAN_CITIES,
  INDIAN_TWO_WHEELER_MODELS,
  type PublicUser,
} from '../../types/voltshare';

interface ProfileSettingsViewProps {
  user: PublicUser;
  onDataReset: () => Promise<void>;
}

export function ProfileSettingsView({ user, onDataReset }: ProfileSettingsViewProps) {
  const { updateProfile, logout } = useAuth();

  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [city, setCity] = useState(user.city);
  const [vehicleModel, setVehicleModel] = useState(
    user.vehicle?.modelName || INDIAN_TWO_WHEELER_MODELS[0].label
  );
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  const hasRider = user.roles.includes('rider');
  const hasOwner = user.roles.includes('owner');
  const isAdmin = user.roles.includes('admin');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr('');
    setProfileMsg('');
    if (fullName.trim().length < 2) {
      setProfileErr('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setProfileErr('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    const selectedModel = INDIAN_TWO_WHEELER_MODELS.find((m) => m.label === vehicleModel);
    await updateProfile({
      fullName: fullName.trim(),
      phone: phone.trim(),
      city,
      vehicle:
        hasRider && selectedModel
          ? {
              category: selectedModel.category,
              modelName: selectedModel.label,
              batteryKwh: selectedModel.batteryKwh,
              preferredConnector: selectedModel.preferredConnector,
            }
          : user.vehicle,
    });
    setProfileMsg('Profile preferences updated.');
  };

  const handleEnableRole = async (role: 'rider' | 'owner') => {
    setProfileMsg('');
    await updateProfile({
      enableRiderRole: role === 'rider',
      enableOwnerRole: role === 'owner',
      activeRole: role,
    });
    setProfileMsg(
      role === 'owner'
        ? 'Charger Owner role enabled. You can now list residential chargers.'
        : 'EV Rider role enabled.'
    );
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassErr('');
    setPassMsg('');
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPassErr('New password must be at least 8 characters with letters and numbers.');
      return;
    }
    try {
      await voltShareRepo.changePassword(user.id, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPassMsg('Password updated securely using salted SHA-256 hashing.');
    } catch (err) {
      setPassErr(err instanceof Error ? err.message : 'Unable to update password.');
    }
  };

  const handleResetDemo = async () => {
    await voltShareRepo.resetDemoData();
    await onDataReset();
    await logout();
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Profile Details */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-bold text-[#0B192C] dark:text-white">
          Profile &amp; Two-Wheeler Details
        </h2>

        {profileMsg && (
          <div className="p-3 rounded-lg bg-lime-50 dark:bg-lime-950/30 border border-lime-300 dark:border-lime-800 text-xs text-[#1A2E05] dark:text-lime-300">
            {profileMsg}
          </div>
        )}
        {profileErr && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {profileErr}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Email (Read-Only)
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-100 dark:bg-slate-800/50 text-slate-500 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Mobile Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              City
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {INDIAN_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasRider && (
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Primary Electric Two-Wheeler
            </label>
            <select
              value={vehicleModel}
              onChange={(e) => setVehicleModel(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {INDIAN_TWO_WHEELER_MODELS.map((m) => (
                <option key={m.label} value={m.label}>
                  {m.label} ({m.category === 'electric_scooter' ? 'Scooter' : 'Motorcycle'} · {m.batteryKwh} kWh)
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="submit"
          className="px-5 py-2.5 text-sm font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg cursor-pointer"
        >
          Save Profile Changes
        </button>
      </form>

      {/* Dual Role Activation */}
      {!isAdmin && (!hasOwner || !hasRider) && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
            Dual-Role Account Support
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            VoltShare allows one account to operate safely as both an EV Rider and a Charger Owner.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {!hasOwner && (
              <button
                type="button"
                onClick={() => handleEnableRole('owner')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B192C] dark:bg-lime-400 dark:text-[#0B192C] rounded-lg cursor-pointer"
              >
                Enable Charger Owner Role
              </button>
            )}
            {!hasRider && (
              <button
                type="button"
                onClick={() => handleEnableRole('rider')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B192C] dark:bg-lime-400 dark:text-[#0B192C] rounded-lg cursor-pointer"
              >
                Enable EV Rider Role
              </button>
            )}
          </div>
        </div>
      )}

      {/* Password Security */}
      <form
        onSubmit={handlePasswordChange}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0B192C] dark:text-white">
            Change Password
          </h2>
          <button
            type="button"
            onClick={() => setShowPasswords((p) => !p)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPasswords ? 'Hide' : 'Show'}</span>
          </button>
        </div>

        {passMsg && (
          <div className="p-3 rounded-lg bg-lime-50 dark:bg-lime-950/30 border border-lime-300 dark:border-lime-800 text-xs text-[#1A2E05] dark:text-lime-300">
            {passMsg}
          </div>
        )}
        {passErr && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {passErr}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Current Password
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              New Password
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0B192C] dark:bg-slate-700 rounded-lg cursor-pointer"
        >
          Update Password
        </button>
      </form>

      {/* Local Demo Reset */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-sm font-bold text-[#0B192C] dark:text-white">
            Reset Local Demonstration Data
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Restores the initial Bengaluru, Pune, Hyderabad, Mumbai, and Delhi NCR sample chargers and bookings.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Storage</span>
        </button>
      </div>
    </div>
  );
}
