import { generateSalt, hashPasswordWithSalt, verifyPassword } from './crypto';
import {
  createSeedUsers,
  SEED_BOOKINGS,
  SEED_CHARGERS,
  SEED_INQUIRIES,
} from '../data/seedData';
import type {
  BookingRequest,
  BookingStatus,
  ChargerListing,
  ContactInquiry,
  LoginPayload,
  PublicUser,
  RegisterPayload,
  UserAccount,
  UserRole,
} from '../types/voltshare';

const STORAGE_KEYS = {
  USERS: 'voltshare_users_v1',
  CHARGERS: 'voltshare_chargers_v1',
  BOOKINGS: 'voltshare_bookings_v1',
  INQUIRIES: 'voltshare_inquiries_v1',
  SESSION: 'voltshare_session_v1',
  SEEDED: 'voltshare_seeded_v1',
} as const;

export interface IVoltShareRepository {
  ensureInitialized(): Promise<void>;
  resetDemoData(): Promise<void>;

  // Auth & Users
  register(payload: RegisterPayload): Promise<PublicUser>;
  login(payload: LoginPayload): Promise<PublicUser>;
  loginDemoAccount(userId: string): Promise<PublicUser>;
  getCurrentSessionUser(): Promise<PublicUser | null>;
  logout(): Promise<void>;
  updateProfile(
    userId: string,
    updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'city' | 'vehicle'>> & {
      enableOwnerRole?: boolean;
      enableRiderRole?: boolean;
      activeRole?: UserRole;
    }
  ): Promise<PublicUser>;
  changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
  listAllUsers(): Promise<PublicUser[]>;
  updateUserModeration(
    userId: string,
    updates: Partial<Pick<UserAccount, 'verified' | 'suspended'>>
  ): Promise<PublicUser>;

  // Chargers
  listChargers(includeUnapproved?: boolean): Promise<ChargerListing[]>;
  getChargerById(id: string): Promise<ChargerListing | null>;
  createCharger(
    input: Omit<
      ChargerListing,
      'id' | 'createdAt' | 'rating' | 'reviewCount' | 'verified' | 'approvedByAdmin'
    >
  ): Promise<ChargerListing>;
  updateCharger(id: string, updates: Partial<ChargerListing>): Promise<ChargerListing>;
  deleteCharger(id: string): Promise<void>;

  // Bookings
  listBookingsForRider(riderId: string): Promise<BookingRequest[]>;
  listBookingsForOwner(ownerId: string): Promise<BookingRequest[]>;
  listAllBookings(): Promise<BookingRequest[]>;
  createBooking(
    input: Omit<BookingRequest, 'id' | 'createdAt' | 'updatedAt' | 'status'>
  ): Promise<BookingRequest>;
  updateBookingStatus(id: string, status: BookingStatus): Promise<BookingRequest>;

  // Contact Inquiries
  listInquiries(): Promise<ContactInquiry[]>;
  createInquiry(input: Omit<ContactInquiry, 'id' | 'createdAt' | 'resolved'>): Promise<ContactInquiry>;
  toggleInquiryResolved(id: string): Promise<ContactInquiry>;
}

function toPublicUser(user: UserAccount): PublicUser {
  const { passwordHash: _ph, passwordSalt: _ps, ...rest } = user;
  return rest;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

class LocalStorageVoltShareRepository implements IVoltShareRepository {
  private initPromise: Promise<void> | null = null;

  async ensureInitialized(): Promise<void> {
    if (this.initPromise) return this.initPromise;
    this.initPromise = (async () => {
      const alreadySeeded = localStorage.getItem(STORAGE_KEYS.SEEDED);
      if (!alreadySeeded) {
        const users = await createSeedUsers();
        writeJson(STORAGE_KEYS.USERS, users);
        writeJson(STORAGE_KEYS.CHARGERS, SEED_CHARGERS);
        writeJson(STORAGE_KEYS.BOOKINGS, SEED_BOOKINGS);
        writeJson(STORAGE_KEYS.INQUIRIES, SEED_INQUIRIES);
        localStorage.setItem(STORAGE_KEYS.SEEDED, '1');
      }
    })();
    return this.initPromise;
  }

  async resetDemoData(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.SEEDED);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    this.initPromise = null;
    await this.ensureInitialized();
  }

  async register(payload: RegisterPayload): Promise<PublicUser> {
    await this.ensureInitialized();
    const users = readJson<UserAccount[]>(STORAGE_KEYS.USERS, []);
    const normalizedEmail = payload.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email address already exists.');
    }

    const roles: UserRole[] =
      payload.roleChoice === 'both'
        ? ['rider', 'owner']
        : payload.roleChoice === 'owner'
        ? ['owner']
        : ['rider'];

    const salt = generateSalt();
    const passwordHash = await hashPasswordWithSalt(payload.password, salt);

    const newUser: UserAccount = {
      id: makeId('usr'),
      fullName: payload.fullName.trim(),
      email: normalizedEmail,
      phone: payload.phone.trim(),
      city: payload.city.trim(),
      roles,
      activeRole: roles[0],
      vehicle: payload.vehicle,
      passwordSalt: salt,
      passwordHash,
      verified: true,
      suspended: false,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeJson(STORAGE_KEYS.USERS, users);
    writeJson(STORAGE_KEYS.SESSION, { userId: newUser.id, issuedAt: new Date().toISOString() });
    return toPublicUser(newUser);
  }

  async login(payload: LoginPayload): Promise<PublicUser> {
    await this.ensureInitialized();
    const users = readJson<UserAccount[]>(STORAGE_KEYS.USERS, []);
    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user) {
      throw new Error('Invalid email address or password.');
    }
    if (user.suspended) {
      throw new Error('This account has been suspended by an administrator.');
    }
    const valid = await verifyPassword(payload.password, user.passwordSalt, user.passwordHash);
    if (!valid) {
      throw new Error('Invalid email address or password.');
    }
    writeJson(STORAGE_KEYS.SESSION, { userId: user.id, issuedAt: new Date().toISOString() });
    return toPublicUser(user);
  }

  async loginDemoAccount(userId: string): Promise<PublicUser> {
    await this.ensureInitialized();
    const users = readJson<UserAccount[]>(STORAGE_KEYS.USERS, []);
    const user = users.find((u) => u.id === userId);
    if (!user) {
      throw new Error('Demo account not found.');
    }
    if (user.suspended) {
      throw new Error('This account is currently suspended.');
    }
    writeJson(STORAGE_KEYS.SESSION, { userId: user.id, issuedAt: new Date().toISOString() });
    return toPublicUser(user);
  }

  async getCurrentSessionUser(): Promise<PublicUser | null> {
    await this.ensureInitialized();
    const session = readJson<{ userId?: string } | null>(STORAGE_KEYS.SESSION, null);
    if (!session?.userId) return null;
    const users = readJson<UserAccount[]>(STORAGE_KEYS.USERS, []);
    const found = users.find((u) => u.id === session.userId);
    if (!found || found.suspended) return null;
    return toPublicUser(found);
  }

  async logout(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  async updateProfile(
    userId: string,
    updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'city' | 'vehicle'>> & {
      enableOwnerRole?: boolean;
      enableRiderRole?: boolean;
      activeRole?: UserRole;
    }
  ): Promise<PublicUser> {
    await this.ensureInitialized();
    const users = readJson<UserAccount[]>(STORAGE_KEYS.USERS, []);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User account not found.');

    const existing = users[idx];
    const roleSet = new Set<UserRole>(existing.roles);
    if (updates.enableOwnerRole) roleSet.add('owner');
    if (updates.enableRiderRole) roleSet.add('rider');
    const roles = Array.from(roleSet);

    const nextActiveRole =
      updates.activeRole && roles.includes(updates.activeRole)
        ? updates.activeRole
        : existing.activeRole;

    const updated: UserAccount = {
      ...existing,
      fullName: updates.fullName?.trim() || existing.fullName,
      phone: updates.phone?.trim() || existing.phone,
      city: updates.city?.trim() || existing.city,
      vehicle: updates.vehicle !== undefined ? updates.vehicle : existing.vehicle,
      roles,
      activeRole: nextActiveRole,
    };

    users[idx] = updated;
    writeJson(STORAGE_KEYS.USERS, users);
    return toPublicUser(updated);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    await this.ensureInitialized();
    const users = readJson<UserAccount[]>(STORAGE_KEYS.USERS, []);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User account not found.');

    const user = users[idx];
    const valid = await verifyPassword(currentPassword, user.passwordSalt, user.passwordHash);
    if (!valid) {
      throw new Error('Current password is incorrect.');
    }

    const newSalt = generateSalt();
    const newHash = await hashPasswordWithSalt(newPassword, newSalt);
    users[idx] = { ...user, passwordSalt: newSalt, passwordHash: newHash };
    writeJson(STORAGE_KEYS.USERS, users);
  }

  async listAllUsers(): Promise<PublicUser[]> {
    await this.ensureInitialized();
    const users = readJson<UserAccount[]>(STORAGE_KEYS.USERS, []);
    return users.map(toPublicUser);
  }

  async updateUserModeration(
    userId: string,
    updates: Partial<Pick<UserAccount, 'verified' | 'suspended'>>
  ): Promise<PublicUser> {
    await this.ensureInitialized();
    const users = readJson<UserAccount[]>(STORAGE_KEYS.USERS, []);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found.');
    users[idx] = { ...users[idx], ...updates };
    writeJson(STORAGE_KEYS.USERS, users);
    return toPublicUser(users[idx]);
  }

  async listChargers(includeUnapproved = false): Promise<ChargerListing[]> {
    await this.ensureInitialized();
    const chargers = readJson<ChargerListing[]>(STORAGE_KEYS.CHARGERS, []);
    return includeUnapproved ? chargers : chargers.filter((c) => c.approvedByAdmin);
  }

  async getChargerById(id: string): Promise<ChargerListing | null> {
    await this.ensureInitialized();
    const chargers = readJson<ChargerListing[]>(STORAGE_KEYS.CHARGERS, []);
    return chargers.find((c) => c.id === id) ?? null;
  }

  async createCharger(
    input: Omit<
      ChargerListing,
      'id' | 'createdAt' | 'rating' | 'reviewCount' | 'verified' | 'approvedByAdmin'
    >
  ): Promise<ChargerListing> {
    await this.ensureInitialized();
    const chargers = readJson<ChargerListing[]>(STORAGE_KEYS.CHARGERS, []);
    const newCharger: ChargerListing = {
      ...input,
      id: makeId('chg'),
      verified: false,
      approvedByAdmin: true,
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };
    chargers.unshift(newCharger);
    writeJson(STORAGE_KEYS.CHARGERS, chargers);
    return newCharger;
  }

  async updateCharger(id: string, updates: Partial<ChargerListing>): Promise<ChargerListing> {
    await this.ensureInitialized();
    const chargers = readJson<ChargerListing[]>(STORAGE_KEYS.CHARGERS, []);
    const idx = chargers.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Charger not found.');
    chargers[idx] = { ...chargers[idx], ...updates };
    writeJson(STORAGE_KEYS.CHARGERS, chargers);
    return chargers[idx];
  }

  async deleteCharger(id: string): Promise<void> {
    await this.ensureInitialized();
    const chargers = readJson<ChargerListing[]>(STORAGE_KEYS.CHARGERS, []);
    writeJson(
      STORAGE_KEYS.CHARGERS,
      chargers.filter((c) => c.id !== id)
    );
  }

  async listBookingsForRider(riderId: string): Promise<BookingRequest[]> {
    await this.ensureInitialized();
    const bookings = readJson<BookingRequest[]>(STORAGE_KEYS.BOOKINGS, []);
    return bookings
      .filter((b) => b.riderId === riderId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async listBookingsForOwner(ownerId: string): Promise<BookingRequest[]> {
    await this.ensureInitialized();
    const bookings = readJson<BookingRequest[]>(STORAGE_KEYS.BOOKINGS, []);
    return bookings
      .filter((b) => b.ownerId === ownerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async listAllBookings(): Promise<BookingRequest[]> {
    await this.ensureInitialized();
    const bookings = readJson<BookingRequest[]>(STORAGE_KEYS.BOOKINGS, []);
    return [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createBooking(
    input: Omit<BookingRequest, 'id' | 'createdAt' | 'updatedAt' | 'status'>
  ): Promise<BookingRequest> {
    await this.ensureInitialized();
    const bookings = readJson<BookingRequest[]>(STORAGE_KEYS.BOOKINGS, []);
    const now = new Date().toISOString();
    const booking: BookingRequest = {
      ...input,
      id: makeId('bkg'),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    bookings.unshift(booking);
    writeJson(STORAGE_KEYS.BOOKINGS, bookings);
    return booking;
  }

  async updateBookingStatus(id: string, status: BookingStatus): Promise<BookingRequest> {
    await this.ensureInitialized();
    const bookings = readJson<BookingRequest[]>(STORAGE_KEYS.BOOKINGS, []);
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error('Booking not found.');
    bookings[idx] = {
      ...bookings[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.BOOKINGS, bookings);
    return bookings[idx];
  }

  async listInquiries(): Promise<ContactInquiry[]> {
    await this.ensureInitialized();
    return readJson<ContactInquiry[]>(STORAGE_KEYS.INQUIRIES, []);
  }

  async createInquiry(
    input: Omit<ContactInquiry, 'id' | 'createdAt' | 'resolved'>
  ): Promise<ContactInquiry> {
    await this.ensureInitialized();
    const list = readJson<ContactInquiry[]>(STORAGE_KEYS.INQUIRIES, []);
    const inquiry: ContactInquiry = {
      ...input,
      id: makeId('inq'),
      createdAt: new Date().toISOString(),
      resolved: false,
    };
    list.unshift(inquiry);
    writeJson(STORAGE_KEYS.INQUIRIES, list);
    return inquiry;
  }

  async toggleInquiryResolved(id: string): Promise<ContactInquiry> {
    await this.ensureInitialized();
    const list = readJson<ContactInquiry[]>(STORAGE_KEYS.INQUIRIES, []);
    const idx = list.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Inquiry not found.');
    list[idx] = { ...list[idx], resolved: !list[idx].resolved };
    writeJson(STORAGE_KEYS.INQUIRIES, list);
    return list[idx];
  }
}

export const voltShareRepo: IVoltShareRepository = new LocalStorageVoltShareRepository();
