export type PortalRole = 'customer' | 'vendor' | 'rider' | 'admin';

export type Locale = 'en' | 'bn';

export type MealType = 'lunch' | 'dinner';

export type CustomerType =
  | 'office_employee'
  | 'lunch_only'
  | 'dinner_only'
  | 'hospital_staff'
  | 'student'
  | 'remote_worker'
  | 'corporate'
  | 'occasional';

export type PermissionKey =
  | 'view_overview'
  | 'manage_customers'
  | 'edit_cutoffs'
  | 'manage_kitchen'
  | 'assign_routes'
  | 'view_heatmap'
  | 'manage_branches'
  | 'manage_billing'
  | 'manage_rbac'
  | 'manage_settings';

export type SaasTier = 'starter' | 'professional' | 'enterprise';

export interface SavedAddress {
  id: string;
  label: string;
  type: 'office' | 'home' | 'hospital' | 'hostel';
  zoneId: string;
  zoneName: string;
  area: string;
  streetAddress: string;
  landmark: string;
  x: number; // Normalized map coordinate (0–100)
  y: number; // Normalized map coordinate (0–100)
}

export interface MealScheduleDay {
  date: string; // YYYY-MM-DD
  lunch: boolean;
  dinner: boolean;
  lunchAddressId: string;
  dinnerAddressId: string;
  guestLunch: number;
  guestDinner: number;
  lunchLockedByException?: boolean;
  dinnerLockedByException?: boolean;
  note?: string;
}

export interface MealExceptionRequest {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  meal: MealType;
  requestedAction: 'skip' | 'add';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: PortalRole | 'system';
  action: string;
  target: string;
  previousValue: string;
  newValue: string;
}

export interface WeeklyMenuDay {
  day: string;
  dayBn: string;
  lunch: string;
  dinner: string;
  calories: string;
  tag: 'Balanced' | 'Desi Classic' | 'Light' | 'Special';
}

export interface MealPackage {
  id: string;
  name: string;
  description: string;
  lunchPrice: number;
  dinnerPrice: number;
  monthlyEstimate: number;
  dietary: 'Regular' | 'Vegetarian' | 'Low-Oil' | 'Corporate';
}

export interface VendorTenant {
  id: string;
  name: string;
  nameBn: string;
  tagline: string;
  ownerName: string;
  city: string;
  division: string;
  zonesServed: string[];
  rating: number;
  reviewCount: number;
  activeCustomers: number;
  verified: boolean;
  status: 'active' | 'pending' | 'suspended';
  saasTier: SaasTier;
  monthlyFee: number;
  lunchCutoff: string; // HH:mm 24h
  dinnerCutoff: string; // HH:mm 24h
  lunchDeliveryWindow: string;
  dinnerDeliveryWindow: string;
  packages: MealPackage[];
  weeklyMenu: WeeklyMenuDay[];
  phone: string;
  email: string;
  joinedDate: string;
}

export interface Branch {
  id: string;
  vendorId: string;
  name: string;
  zoneId: string;
  zoneName: string;
  address: string;
  managerName: string;
  kitchenCapacity: number;
  activeCustomers: number;
  ridersCount: number;
  status: 'active' | 'planning';
  x: number;
  y: number;
}

export interface CustomRole {
  id: string;
  name: string;
  description: string;
  isSystem?: boolean;
  permissions: PermissionKey[];
}

export interface StaffAccount {
  id: string;
  name: string;
  loginId: string;
  email: string;
  roleId: string;
  branchId: string;
  phone: string;
  status: 'active' | 'invited' | 'disabled';
  lastActive: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  type: CustomerType;
  branchId: string;
  lunchVendorId: string | null;
  dinnerVendorId: string | null;
  packageName: string;
  zoneId: string;
  zoneName: string;
  monthlyBill: number;
  creditBalance: number;
  dietaryPreference: 'Regular' | 'No Beef' | 'Vegetarian' | 'Low Spice';
  status: 'active' | 'paused';
  todayLunch: boolean;
  todayDinner: boolean;
}

export interface DeliveryStop {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  shift: MealType;
  branchId: string;
  zoneId: string;
  zoneName: string;
  area: string;
  address: string;
  mealCount: number;
  mealSummary: string;
  otp: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'unavailable';
  assignedRiderId: string;
  sequence: number;
  x: number;
  y: number;
  etaMinutes: number;
  deliveredAt?: string;
  synced?: boolean;
  isPrimaryCustomer?: boolean;
}

export interface DemandZone {
  id: string;
  name: string;
  nameBn: string;
  division: string;
  district: string;
  thana: string;
  potentialDemand: number;
  searchVolume: number;
  unfulfilledRequests: number;
  activeVendors: number;
  x: number;
  y: number;
  avgBudget: number;
  topCustomerSegment: string;
}

export interface DemandRequest {
  id: string;
  customerName: string;
  division: string;
  district: string;
  thana: string;
  zoneId: string;
  area: string;
  mealsNeeded: 'both' | 'lunch' | 'dinner';
  monthlyBudget: number;
  preferredTime: string;
  duration: string;
  note: string;
  createdAt: string;
  status: 'open' | 'matched';
}

export interface ComplaintItem {
  id: string;
  customerName: string;
  vendorName: string;
  category: 'Late Delivery' | 'Quality' | 'Missing Item' | 'Billing' | 'Cutoff Dispute';
  summary: string;
  status: 'open' | 'investigating' | 'resolved';
  createdAt: string;
}

export interface FinanceLedgerEntry {
  id: string;
  date: string;
  description: string;
  category: 'Subscription' | 'Corporate' | 'Refund Credit' | 'Ingredient Cost' | 'Rider Payout' | 'SaaS Fee';
  amount: number; // positive income, negative expense
  status: 'paid' | 'pending';
}

export interface KitchenPrepItem {
  id: string;
  branchId: string;
  shift: MealType;
  item: string;
  unit: string;
  quantityPerMeal: number;
  prepared: boolean;
}

export interface GeographyNode {
  division: string;
  districts: {
    name: string;
    thanas: {
      name: string;
      zoneId?: string;
      areas: string[];
    }[];
  }[];
}

export interface TiffinOSState {
  activeRole: PortalRole;
  activeVendorStaffId: string;
  locale: Locale;
  /** Simulated current time in Dhaka (HH:mm 24h) for live cutoff lock testing */
  simulatedTime: string;
  /** Selected month in customer calendar (YYYY-MM) */
  selectedMonth: string;
  /** Primary demo customer */
  primaryCustomer: {
    id: string;
    name: string;
    email: string;
    phone: string;
    type: CustomerType;
    dietaryPreference: 'Regular' | 'No Beef' | 'Vegetarian' | 'Low Spice';
    lunchVendorId: string;
    dinnerVendorId: string;
    lunchAddressId: string;
    dinnerAddressId: string;
    creditBalance: number;
    lunchPrice: number;
    dinnerPrice: number;
  };
  addresses: SavedAddress[];
  schedule: Record<string, MealScheduleDay>; // keyed by YYYY-MM-DD
  vendors: VendorTenant[];
  activeVendorId: string;
  branches: Branch[];
  roles: CustomRole[];
  staff: StaffAccount[];
  customers: CustomerRecord[];
  deliveryStops: DeliveryStop[];
  riderOfflineMode: boolean;
  offlineQueueIds: string[];
  routeOptimizedAt: Record<MealType, string | null>;
  demandZones: DemandZone[];
  demandRequests: DemandRequest[];
  exceptions: MealExceptionRequest[];
  auditLogs: AuditLogEntry[];
  complaints: ComplaintItem[];
  ledger: FinanceLedgerEntry[];
  kitchenItems: KitchenPrepItem[];
  selectedShiftDate: string; // YYYY-MM-DD representing "Today" in demo
}
