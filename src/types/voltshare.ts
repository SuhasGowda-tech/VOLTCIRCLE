export type UserRole = 'rider' | 'owner' | 'admin';

export type TwoWheelerCategory = 'electric_scooter' | 'electric_motorcycle';

export type ConnectorType =
  | '16A 3-Pin Socket'
  | 'Type-6 / Ather Grid'
  | 'Bharat AC-001 (3.3kW)'
  | 'Portable 5A/15A Socket';

export type AvailabilityStatus = 'available' | 'busy' | 'offline';

export type PricingMode = 'hourly' | 'per_kwh';

export type BookingStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'completed'
  | 'cancelled';

export interface VehicleProfile {
  category: TwoWheelerCategory;
  modelName: string;
  batteryKwh: number;
  preferredConnector: ConnectorType;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  roles: UserRole[];
  activeRole: UserRole;
  vehicle?: VehicleProfile;
  passwordSalt: string;
  passwordHash: string;
  verified: boolean;
  suspended: boolean;
  isDemoAccount?: boolean;
  createdAt: string;
}

export type PublicUser = Omit<UserAccount, 'passwordSalt' | 'passwordHash'>;

export interface ChargerListing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  title: string;
  address: string;
  area: string;
  city: string;
  lat: number;
  lng: number;
  powerKw: number;
  connectorTypes: ConnectorType[];
  supportedVehicles: TwoWheelerCategory[];
  pricePerHourInr: number;
  pricePerKwhInr: number;
  pricingMode: PricingMode;
  availabilityStatus: AvailabilityStatus;
  operatingHours: string;
  amenities: string[];
  description: string;
  verified: boolean;
  approvedByAdmin: boolean;
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  createdAt: string;
}

export interface BookingRequest {
  id: string;
  chargerId: string;
  chargerTitle: string;
  chargerArea: string;
  chargerCity: string;
  riderId: string;
  riderName: string;
  riderPhone: string;
  riderVehicleCategory: TwoWheelerCategory;
  riderVehicleModel: string;
  ownerId: string;
  ownerName: string;
  date: string;
  startTime: string;
  durationHours: number;
  estimatedKwh: number;
  estimatedCostInr: number;
  status: BookingStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
  resolved: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  password: string;
  roleChoice: 'rider' | 'owner' | 'both';
  vehicle?: VehicleProfile;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const INDIAN_TWO_WHEELER_MODELS: {
  label: string;
  category: TwoWheelerCategory;
  batteryKwh: number;
  preferredConnector: ConnectorType;
}[] = [
  {
    label: 'Ather 450X / 450S',
    category: 'electric_scooter',
    batteryKwh: 3.7,
    preferredConnector: 'Type-6 / Ather Grid',
  },
  {
    label: 'Ather Rizta',
    category: 'electric_scooter',
    batteryKwh: 2.9,
    preferredConnector: '16A 3-Pin Socket',
  },
  {
    label: 'Ola S1 Pro / S1 Air',
    category: 'electric_scooter',
    batteryKwh: 4.0,
    preferredConnector: '16A 3-Pin Socket',
  },
  {
    label: 'TVS iQube ST / S',
    category: 'electric_scooter',
    batteryKwh: 3.4,
    preferredConnector: '16A 3-Pin Socket',
  },
  {
    label: 'Bajaj Chetak Premium',
    category: 'electric_scooter',
    batteryKwh: 3.2,
    preferredConnector: '16A 3-Pin Socket',
  },
  {
    label: 'Hero Vida V1 Pro',
    category: 'electric_scooter',
    batteryKwh: 3.9,
    preferredConnector: '16A 3-Pin Socket',
  },
  {
    label: 'Ultraviolette F77 Mach 2',
    category: 'electric_motorcycle',
    batteryKwh: 10.3,
    preferredConnector: 'Bharat AC-001 (3.3kW)',
  },
  {
    label: 'Revolt RV400 / RV400 BRZ',
    category: 'electric_motorcycle',
    batteryKwh: 3.24,
    preferredConnector: '16A 3-Pin Socket',
  },
  {
    label: 'Tork Kratos R',
    category: 'electric_motorcycle',
    batteryKwh: 4.0,
    preferredConnector: '16A 3-Pin Socket',
  },
  {
    label: 'Matter Aera 5000+',
    category: 'electric_motorcycle',
    batteryKwh: 5.0,
    preferredConnector: '16A 3-Pin Socket',
  },
];

export const INDIAN_CITIES: {
  name: string;
  lat: number;
  lng: number;
  zoom: number;
}[] = [
  { name: 'Bengaluru', lat: 12.9716, lng: 77.5946, zoom: 12 },
  { name: 'Pune', lat: 18.5204, lng: 73.8567, zoom: 12 },
  { name: 'Hyderabad', lat: 17.385, lng: 78.4867, zoom: 12 },
  { name: 'Mumbai', lat: 19.076, lng: 72.8777, zoom: 12 },
  { name: 'Delhi NCR', lat: 28.5672, lng: 77.21, zoom: 12 },
];
