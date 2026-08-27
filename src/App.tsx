/**
 * TailorOS Master Application
 * Mobile-first bespoke fashion ERP with high-contrast UI,
 * 4-Tab Bottom Navigation, Slide-out Drawer Menu, Multi-Tenant Role Isolation,
 * Welcome Onboarding, Phone Authentication with OTP, and Bespoke Engineering Engine.
 */

import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  CheckSquare,
  Calendar as CalendarIcon,
  TrendingUp,
  Menu,
  Scissors,
  Mic,
  Search,
  Bell,
  Sliders,
  ChevronDown,
  Sparkles,
  Layers,
  Database,
  Smartphone,
  Crown,
  X,
  Plus,
  ShieldCheck,
  FileCheck2,
  FileCode,
  Table2,
  Network,
  Lock,
  Code2,
  BookOpen,
  ArrowLeft,
  ShieldAlert
} from 'lucide-react';

// TailorOS Mobile Tabs & Drawer
import { OrdersTab } from './components/tailorMate/OrdersTab';
import { TasksTab } from './components/tailorMate/TasksTab';
import { CalendarTab } from './components/tailorMate/CalendarTab';
import { MetricsTab } from './components/tailorMate/MetricsTab';
import { DrawerMenu } from './components/tailorMate/DrawerMenu';

// Authentication & Onboarding
import { WelcomeOnboarding } from './components/auth/WelcomeOnboarding';
import { PhoneAuthModal } from './components/auth/PhoneAuthModal';
import { StoreSetupModal } from './components/auth/StoreSetupModal';
import { SuperAdminDashboard } from './components/admin/SuperAdminDashboard';
import { AuthUser, TenantStore, UserRole } from './types/authTenantTypes';

// Data models & Initial Stores
import {
  SEED_ORDERS,
  SEED_TASKS,
  SEED_CUSTOMERS,
  SEED_WORKERS,
  SEED_STORES,
  TailorOrder,
  TailorTask,
  TailorCustomer
} from './data/tailorMateData';

// Studios & Modules
import { DynamicMeasurementStudio } from './components/DynamicMeasurementStudio';
import { ProductionBoard } from './components/ProductionBoard';
import { VoiceToMeasurementModal, VoiceExtractionResult } from './components/VoiceToMeasurementModal';
import { SqlViewer } from './components/SqlViewer';
import { SchemaExplorer } from './components/SchemaExplorer';
import { ErdDiagram } from './components/ErdDiagram';
import { RlsSimulator } from './components/RlsSimulator';
import { TypesGenerator } from './components/TypesGenerator';
import { DeploymentGuide } from './components/DeploymentGuide';
import { MASTER_MEASUREMENT_FIELDS } from './data/garmentMeasurementData';

// Initial Tenant Stores converted from seed data
const INITIAL_TENANT_STORES: TenantStore[] = SEED_STORES.map((s) => ({
  id: s.id,
  name: s.name,
  code: s.code,
  shopType: 'Both',
  stitchingFor: 'Both',
  phone: s.phone,
  whatsapp: s.phone,
  email: `atelier@${s.name.toLowerCase().replace(/\s+/g, '')}.com`,
  address: s.location,
  currency: 'GHS',
  isPrimary: s.isPrimary,
  ownerId: 'user-default',
  createdAt: '2026-01-15',
  ordersCount: s.ordersCount,
  activeStaffCount: s.activeStaffCount,
  subscriptionPlan: 'Pro Atelier',
  subscriptionStatus: 'active'
}));

export default function App() {
  // -------------------------------------------------------------------------
  // Auth & Multi-Tenant State
  // -------------------------------------------------------------------------
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('tailoros_auth_user');
      return saved ? JSON.parse(saved) : {
        id: 'usr-1',
        phoneNumber: '+233 24 555 1000',
        countryCode: '+233',
        fullName: 'Sir Eugene (Master Stylist)',
        email: 'eugene@sireugenestitches.com',
        role: 'store_owner',
        currentStoreId: 'store-1',
        storeName: 'SirEugeneStitches',
        registeredAt: '2026-01-01'
      };
    } catch {
      return null;
    }
  });

  const [stores, setStores] = useState<TenantStore[]>(() => {
    try {
      const saved = localStorage.getItem('tailoros_tenant_stores');
      return saved ? JSON.parse(saved) : INITIAL_TENANT_STORES;
    } catch {
      return INITIAL_TENANT_STORES;
    }
  });

  const [activeStoreId, setActiveStoreId] = useState<string>(() => {
    return stores[0]?.id || 'store-1';
  });

  const [userRole, setUserRole] = useState<UserRole>('store_owner');

  // Modals & Onboarding Views
  const [showWelcomeCarousel, setShowWelcomeCarousel] = useState(false);
  const [isPhoneAuthOpen, setIsPhoneAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'signup' | 'login'>('login');
  const [isStoreSetupOpen, setIsStoreSetupOpen] = useState(false);
  const [isSuperAdminOpen, setIsSuperAdminOpen] = useState(false);
  const [tempPhoneForSetup, setTempPhoneForSetup] = useState('');

  // -------------------------------------------------------------------------
  // Main Navigation State
  // -------------------------------------------------------------------------
  const [activeTab, setActiveTab] = useState<'orders' | 'tasks' | 'calendar' | 'metrics'>('orders');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Full-Screen Dedicated Studio Overlays (accessible from Drawer & Header)
  const [activeStudioOverlay, setActiveStudioOverlay] = useState<
    | null
    | 'measurement_studio'
    | 'production_board'
    | 'schema_studio'
  >(null);

  // Voice to Measurement Modal State
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  // App Settings State
  const [measurementUnit, setMeasurementUnit] = useState<'inch' | 'cm'>('inch');
  const [currency, setCurrency] = useState<'GHS' | 'USD' | 'NGN' | 'KES' | 'GBP' | 'EUR'>('GHS');

  // Currency Exchange Rates against GHS
  const currencyRates: Record<string, { rate: number; symbol: string }> = {
    GHS: { rate: 1.0, symbol: '₵' },
    USD: { rate: 0.065, symbol: '$' },
    NGN: { rate: 105.0, symbol: '₦' },
    KES: { rate: 8.4, symbol: 'KSh' },
    GBP: { rate: 0.051, symbol: '£' },
    EUR: { rate: 0.060, symbol: '€' }
  };

  // -------------------------------------------------------------------------
  // Global Shared Atelier State (Orders, Tasks, Customers)
  // -------------------------------------------------------------------------
  const [orders, setOrders] = useState<TailorOrder[]>(SEED_ORDERS);
  const [tasks, setTasks] = useState<TailorTask[]>(SEED_TASKS);
  const [customers, setCustomers] = useState<TailorCustomer[]>(SEED_CUSTOMERS);

  // Sync state to local storage
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('tailoros_auth_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('tailoros_auth_user');
      }
    } catch (err) {
      console.warn('Storage sync error', err);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('tailoros_tenant_stores', JSON.stringify(stores));
    } catch (err) {
      console.warn('Storage sync error', err);
    }
  }, [stores]);

  // Active Store Resolver
  const activeStore = stores.find((s) => s.id === activeStoreId) || stores[0] || INITIAL_TENANT_STORES[0];

  // -------------------------------------------------------------------------
  // Handlers for Auth, Tenant & Onboarding
  // -------------------------------------------------------------------------
  const handleAuthSuccess = (phoneWithCode: string, isNewAccount: boolean) => {
    setIsPhoneAuthOpen(false);

    if (isNewAccount) {
      setTempPhoneForSetup(phoneWithCode);
      setIsStoreSetupOpen(true);
    } else {
      // Find matching store or default
      const matchedStore = stores.find((s) => s.phone.replace(/\s+/g, '') === phoneWithCode.replace(/\s+/g, '')) || stores[0];
      const loggedUser: AuthUser = {
        id: `usr-${Date.now()}`,
        phoneNumber: phoneWithCode,
        countryCode: phoneWithCode.slice(0, 4),
        fullName: matchedStore?.name ? `${matchedStore.name} Master` : 'Bespoke Atelier Owner',
        role: 'store_owner',
        currentStoreId: matchedStore ? matchedStore.id : 'store-1',
        storeName: matchedStore ? matchedStore.name : 'SirEugeneStitches',
        registeredAt: new Date().toISOString().split('T')[0]
      };
      setCurrentUser(loggedUser);
      setUserRole('store_owner');
      if (matchedStore) {
        setActiveStoreId(matchedStore.id);
      }
    }
  };

  const handleCompleteStoreSetup = (newStore: TenantStore) => {
    setStores((prev) => [newStore, ...prev]);
    setActiveStoreId(newStore.id);
    setIsStoreSetupOpen(false);

    const newUser: AuthUser = {
      id: `usr-${Date.now()}`,
      phoneNumber: newStore.phone,
      countryCode: newStore.phone.slice(0, 4),
      fullName: `${newStore.name} Master Stylist`,
      role: 'store_owner',
      currentStoreId: newStore.id,
      storeName: newStore.name,
      registeredAt: new Date().toISOString().split('T')[0]
    };
    setCurrentUser(newUser);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowWelcomeCarousel(true);
  };

  const handleToggleUserRole = () => {
    const nextRole: UserRole = userRole === 'super_admin' ? 'store_owner' : 'super_admin';
    setUserRole(nextRole);
    if (nextRole === 'super_admin') {
      setIsSuperAdminOpen(true);
    }
  };

  // -------------------------------------------------------------------------
  // Handlers for Orders & Tasks
  // -------------------------------------------------------------------------
  const handleUpdateOrder = (updated: TailorOrder) => {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  };

  const handleAddNewOrder = (newOrder: Partial<TailorOrder>) => {
    const fullOrder: TailorOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerId: `cust-${Date.now()}`,
      customerName: newOrder.customerName || 'Bespoke VIP Client',
      customerPhone: newOrder.customerPhone || '+233 24 000 0000',
      garmentStyle: newOrder.garmentStyle || 'Ghanaian Kaba & Slit',
      garmentCategory: newOrder.garmentCategory || 'Traditional Kaba & Slit',
      fabricName: newOrder.fabricName || 'Vlisco Super Wax',
      fabricColorHex: newOrder.fabricColorHex || '#B45309',
      fabricColorName: newOrder.fabricColorName || 'Royal Ochre',
      orderDate: '2026-08-27',
      deliveryDate: newOrder.deliveryDate || '2026-09-02',
      daysLeft: newOrder.daysLeft ?? 6,
      status: newOrder.status || 'Active',
      currentStage: newOrder.currentStage || 'consultation',
      totalAmountGHS: newOrder.totalAmountGHS || 4500,
      depositPaidGHS: newOrder.depositPaidGHS || 2500,
      balanceDueGHS: (newOrder.totalAmountGHS || 4500) - (newOrder.depositPaidGHS || 2500),
      assignedArtisanId: newOrder.assignedArtisanId || 'worker-5',
      assignedArtisanName: newOrder.assignedArtisanName || 'Abena Frimpong',
      assignedArtisanRole: newOrder.assignedArtisanRole || 'Master Tailoress',
      isUrgent: newOrder.isUrgent || false,
      urgentReason: newOrder.urgentReason,
      itemsCount: 1
    };
    setOrders((prev) => [fullOrder, ...prev]);
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, completed: !t.completed, status: !t.completed ? 'Completed' : 'Active' }
          : t
      )
    );
  };

  const handleAddNewTask = (newTask: TailorTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleApplyExtractedMeasurements = (res: VoiceExtractionResult) => {
    setIsVoiceModalOpen(false);
    setActiveStudioOverlay('measurement_studio');
  };

  return (
    <div className="min-h-screen w-full bg-[#E2E8F0] flex justify-center text-slate-900 antialiased selection:bg-amber-400 selection:text-slate-950 font-sans">
      {/* Mobile Shell Frame Container (Responsive max-w-lg for mobile perfection, fills screen on phone) */}
      <div className="w-full max-w-lg min-h-screen bg-white shadow-2xl flex flex-col relative overflow-x-hidden border-x border-slate-300/60">
        
        {/* ------------------------------------------------------------------- */}
        {/* 1. TOP HEADER (Dark Navy #0B1120, High Contrast) */}
        {/* ------------------------------------------------------------------- */}
        <header className="sticky top-0 z-40 bg-[#0B1120] text-white px-4 py-3 border-b border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            {/* Left: Hamburger Drawer Trigger */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="p-2 -ml-1 text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-xl transition-all active:scale-95 relative"
                aria-label="Open navigation menu"
              >
                <Menu className="w-6 h-6 stroke-[2.2]" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400" />
              </button>

              {/* Shop Logo & Title */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center text-slate-950 font-black shadow-md border border-amber-300">
                  <Scissors className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-sm font-black tracking-tight text-white leading-none truncate max-w-[130px] xs:max-w-[170px]">
                      {activeStore.name}
                    </h1>
                    <Crown className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                  </div>
                  <span className="text-[10px] text-amber-300/90 font-semibold font-mono leading-none flex items-center gap-1 mt-0.5">
                    <span>{activeStore.code}</span>
                    <span>•</span>
                    <span className="text-slate-300">{activeStore.address.split(',')[0]}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Quick Action Icons (Hands-free Voice Mic, Studio Overlays, Super Admin) */}
            <div className="flex items-center gap-1.5">
              {userRole === 'super_admin' && (
                <button
                  onClick={() => setIsSuperAdminOpen(true)}
                  title="Open Super Admin Control Center"
                  className="p-1.5 text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-xl text-[10px] font-bold flex items-center gap-1"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Fleet</span>
                </button>
              )}

              {/* Hands-Free Gemini Voice Dictation Button */}
              <button
                onClick={() => setIsVoiceModalOpen(true)}
                title="Hands-free Gemini Voice-to-Measurement Dictation"
                className="p-2 text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl transition-all active:scale-95 flex items-center gap-1"
              >
                <Mic className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-wider hidden xs:inline">
                  Voice
                </span>
              </button>

              {/* Quick 7-Stage Kanban Launcher */}
              <button
                onClick={() => setActiveStudioOverlay('production_board')}
                title="Open 7-Stage Kanban Board"
                className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
              >
                <Layers className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* ------------------------------------------------------------------- */}
        {/* 2. MAIN ACTIVE TAB CONTENT */}
        {/* ------------------------------------------------------------------- */}
        <main className="flex-1 p-3.5 sm:p-4 overflow-y-auto bg-slate-50">
          {activeTab === 'orders' && (
            <OrdersTab
              orders={orders}
              onUpdateOrder={handleUpdateOrder}
              onAddNewOrder={handleAddNewOrder}
              currency={currency as any}
              currencyRate={currencyRates[currency]?.rate || 1.0}
              currencySymbol={currencyRates[currency]?.symbol || '₵'}
              onOpenMeasurementStudio={() => setActiveStudioOverlay('measurement_studio')}
              onOpenVoiceMic={() => setIsVoiceModalOpen(true)}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksTab
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onAddNewTask={handleAddNewTask}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarTab
              orders={orders}
              onSelectOrder={(ord) => {
                setActiveTab('orders');
              }}
            />
          )}

          {activeTab === 'metrics' && (
            <MetricsTab
              orders={orders}
              customers={customers}
              currency={currency as any}
              currencyRate={currencyRates[currency]?.rate || 1.0}
              currencySymbol={currencyRates[currency]?.symbol || '₵'}
              onSetCurrency={setCurrency}
            />
          )}
        </main>

        {/* ------------------------------------------------------------------- */}
        {/* 3. 4-ITEM PERSISTENT BOTTOM NAVIGATION BAR */}
        {/* ------------------------------------------------------------------- */}
        <nav className="sticky bottom-0 z-40 bg-white border-t border-slate-200/90 px-3 py-2 shadow-2xl flex items-center justify-around">
          {/* Tab 1: Orders */}
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
              activeTab === 'orders'
                ? 'text-[#0B1120] font-black'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <div
              className={`p-1 rounded-lg transition-all ${
                activeTab === 'orders' ? 'bg-amber-400/30 text-[#0B1120]' : ''
              }`}
            >
              <ShoppingBag className={`w-5 h-5 ${activeTab === 'orders' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            </div>
            <span className="text-[10px] tracking-tight">Orders</span>
          </button>

          {/* Tab 2: Tasks */}
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
              activeTab === 'tasks'
                ? 'text-[#0B1120] font-black'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <div
              className={`p-1 rounded-lg transition-all ${
                activeTab === 'tasks' ? 'bg-amber-400/30 text-[#0B1120]' : ''
              }`}
            >
              <CheckSquare className={`w-5 h-5 ${activeTab === 'tasks' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            </div>
            <span className="text-[10px] tracking-tight">Tasks</span>
          </button>

          {/* Tab 3: Calendar */}
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
              activeTab === 'calendar'
                ? 'text-[#0B1120] font-black'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <div
              className={`p-1 rounded-lg transition-all ${
                activeTab === 'calendar' ? 'bg-amber-400/30 text-[#0B1120]' : ''
              }`}
            >
              <CalendarIcon className={`w-5 h-5 ${activeTab === 'calendar' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            </div>
            <span className="text-[10px] tracking-tight">Calendar</span>
          </button>

          {/* Tab 4: Metrics */}
          <button
            onClick={() => setActiveTab('metrics')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
              activeTab === 'metrics'
                ? 'text-[#0B1120] font-black'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <div
              className={`p-1 rounded-lg transition-all ${
                activeTab === 'metrics' ? 'bg-amber-400/30 text-[#0B1120]' : ''
              }`}
            >
              <TrendingUp className={`w-5 h-5 ${activeTab === 'metrics' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            </div>
            <span className="text-[10px] tracking-tight">Metrics</span>
          </button>
        </nav>

        {/* ------------------------------------------------------------------- */}
        {/* 4. SLIDE-OUT DRAWER MENU */}
        {/* ------------------------------------------------------------------- */}
        <DrawerMenu
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          stores={stores}
          activeStoreId={activeStoreId}
          onSelectStore={setActiveStoreId}
          onOpenAddStore={() => setIsStoreSetupOpen(true)}
          userRole={userRole}
          onToggleRole={handleToggleUserRole}
          onOpenSuperAdmin={() => setIsSuperAdminOpen(true)}
          onLogout={handleLogout}
          onOpenMeasurementStudio={() => setActiveStudioOverlay('measurement_studio')}
          onOpenProductionBoard={() => setActiveStudioOverlay('production_board')}
          onOpenSchemaStudio={() => setActiveStudioOverlay('schema_studio')}
          measurementUnit={measurementUnit}
          onToggleUnit={() => setMeasurementUnit((u) => (u === 'inch' ? 'cm' : 'inch'))}
          currency={currency}
          onSetCurrency={setCurrency}
        />

        {/* ------------------------------------------------------------------- */}
        {/* 5. FULL-SCREEN STUDIO OVERLAYS */}
        {/* ------------------------------------------------------------------- */}
        {activeStudioOverlay && (
          <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col text-white animate-fadeIn overflow-hidden">
            {/* Overlay Top Bar */}
            <div className="bg-[#0B1120] p-3 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveStudioOverlay(null)}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Return to TailorOS</span>
                </button>
                <div className="hidden sm:block">
                  <h3 className="text-xs font-black text-amber-400 uppercase tracking-wider">
                    {activeStudioOverlay === 'measurement_studio' && 'Dynamic Bespoke Measurement Terminal'}
                    {activeStudioOverlay === 'production_board' && '7-Stage Production Kanban Board'}
                    {activeStudioOverlay === 'schema_studio' && 'PostgreSQL Database & Migration Studio'}
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setActiveStudioOverlay(null)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Overlay Content */}
            <div className="flex-1 overflow-y-auto bg-slate-950">
              {activeStudioOverlay === 'measurement_studio' && <DynamicMeasurementStudio />}
              {activeStudioOverlay === 'production_board' && <ProductionBoard />}
              {activeStudioOverlay === 'schema_studio' && (
                <div className="p-4 space-y-6 max-w-6xl mx-auto">
                  <SchemaExplorer />
                  <ErdDiagram />
                  <RlsSimulator />
                  <SqlViewer />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* 6. HANDS-FREE GEMINI VOICE DICTATION MODAL */}
        {/* ------------------------------------------------------------------- */}
        <VoiceToMeasurementModal
          isOpen={isVoiceModalOpen}
          onClose={() => setIsVoiceModalOpen(false)}
          availableFields={MASTER_MEASUREMENT_FIELDS}
          activeTemplateName="Ghanaian Kaba & Slit / Bespoke Tuxedo"
          cutterName="Samuel Acheampong (Master Stylist)"
          globalUnit={measurementUnit}
          onApplyExtractedMeasurements={handleApplyExtractedMeasurements}
        />

        {/* ------------------------------------------------------------------- */}
        {/* 7. AUTHENTICATION & ONBOARDING MODALS */}
        {/* ------------------------------------------------------------------- */}
        {/* 3-Step Welcome Onboarding Carousel */}
        {showWelcomeCarousel && (
          <WelcomeOnboarding
            onStartSignUp={() => {
              setShowWelcomeCarousel(false);
              setAuthInitialMode('signup');
              setIsPhoneAuthOpen(true);
            }}
            onStartLogin={() => {
              setShowWelcomeCarousel(false);
              setAuthInitialMode('login');
              setIsPhoneAuthOpen(true);
            }}
            onExploreDemo={() => {
              setShowWelcomeCarousel(false);
            }}
          />
        )}

        {/* International Phone Auth & 4-Digit OTP Modal */}
        <PhoneAuthModal
          isOpen={isPhoneAuthOpen}
          onClose={() => setIsPhoneAuthOpen(false)}
          initialMode={authInitialMode}
          registeredPhones={stores.map((s) => s.phone)}
          onAuthSuccess={handleAuthSuccess}
        />

        {/* Add Your Shop / Tenant Setup Modal */}
        <StoreSetupModal
          isOpen={isStoreSetupOpen}
          prefilledPhone={tempPhoneForSetup}
          onCompleteSetup={handleCompleteStoreSetup}
        />

        {/* Super Admin Control Center */}
        <SuperAdminDashboard
          isOpen={isSuperAdminOpen}
          onClose={() => setIsSuperAdminOpen(false)}
          stores={stores}
          activeStoreId={activeStoreId}
          onImpersonateStore={(stId) => setActiveStoreId(stId)}
          onToggleTenantMode={() => setUserRole('store_owner')}
        />
      </div>
    </div>
  );
}
