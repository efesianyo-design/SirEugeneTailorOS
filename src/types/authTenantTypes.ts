/**
 * TailorOS Authentication, Multi-Tenant Architecture & Role Isolation Types
 */

export type UserRole = 'super_admin' | 'store_owner' | 'master_cutter' | 'artisan_staff';

export interface AuthUser {
  id: string;
  phoneNumber: string;
  countryCode: string;
  fullName: string;
  email?: string;
  role: UserRole;
  currentStoreId: string;
  storeName?: string;
  registeredAt: string;
  isDemoUser?: boolean;
}

export interface TenantStore {
  id: string;
  name: string;
  code: string;
  shopType: 'Workshop' | 'Boutique' | 'Both';
  stitchingFor: 'Gents' | 'Ladies' | 'Both';
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  currency: 'GHS' | 'USD' | 'NGN' | 'KES' | 'GBP' | 'EUR';
  isPrimary: boolean;
  ownerId: string;
  createdAt: string;
  ordersCount: number;
  activeStaffCount: number;
  subscriptionPlan: 'Free 4 Ever' | 'Pro Atelier' | 'Enterprise Haute Couture';
  subscriptionStatus: 'active' | 'trial' | 'past_due';
}

export interface PlatformHealthMetric {
  geminiVoiceApi: 'operational' | 'degraded' | 'maintenance';
  databasePostgres: 'operational' | 'degraded' | 'maintenance';
  whatsAppNotifications: 'operational' | 'degraded' | 'maintenance';
  offlineSyncEngine: 'operational' | 'degraded' | 'maintenance';
}

export interface SuperAdminGlobalMetrics {
  totalRegisteredShops: number;
  activePaidSubscriptions: number;
  totalGlobalOrders: number;
  globalGrossMerchandiseVolumeGHS: number;
  systemHealth: PlatformHealthMetric;
}
