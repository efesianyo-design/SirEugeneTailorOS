/**
 * TailorOS - Production Floor & Kanban Flow Types & Initial Seed Data
 * Stages: Consultation -> Pattern Drafting -> Cutting -> First Fitting -> Assembly -> Finishing -> Ready for Pickup
 */

export type ProductionStageId =
  | 'consultation'
  | 'pattern_drafting'
  | 'cutting'
  | 'first_fitting'
  | 'assembly'
  | 'finishing'
  | 'ready_for_pickup';

export type WorkerRole =
  | 'lead_stylist'
  | 'pattern_cutter'
  | 'cutting_master'
  | 'fitting_specialist'
  | 'machinist'
  | 'finishing_artisan'
  | 'atelier_concierge';

export interface AtelierWorker {
  id: string;
  name: string;
  role: WorkerRole;
  roleTitle: string;
  avatar: string;
  initials: string;
  badgeBg: string;
  badgeText: string;
  phone: string;
  experienceYears: number;
  activeOrdersCount: number;
  specialties: string[];
}

export interface StageChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface OrderHistoryEntry {
  id: string;
  stage: ProductionStageId;
  stageTitle: string;
  workerName: string;
  timestamp: string;
  note?: string;
}

export interface ProductionOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAvatar?: string;
  garmentStyle: string;
  garmentCategory: 'Suits & Tuxedos' | 'Traditional & Ceremonial' | 'Dresses & Gowns' | 'Shirts & Kaftans' | 'Separates';
  fabricName: string;
  fabricColorHex: string;
  fabricColorName: string;
  currentStage: ProductionStageId;
  priority: 'standard' | 'high' | 'urgent';
  isUrgent: boolean;
  urgentReason?: string;
  daysLeftToDelivery: number; // 0 = today, negative = overdue, positive = days left
  targetDeliveryDate: string;
  createdAt: string;
  updatedAt: string;
  totalPriceGHS: number;
  depositPaidGHS: number;
  assignedWorkerId: string;
  assignedWorkerName: string;
  assignedWorkerRole: string;
  stageChecklist: StageChecklistItem[];
  notes?: string;
  clientMeasurementsSummary?: string;
  history: OrderHistoryEntry[];
}

export interface StageDefinition {
  id: ProductionStageId;
  index: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  defaultRole: WorkerRole;
  defaultRoleId: string;
  accentColor: string;
  headerBg: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  targetDurationDays: number;
  standardTasks: string[];
}

export const ATELIER_WORKERS: AtelierWorker[] = [
  {
    id: 'worker-1',
    name: 'Esi Sutherland',
    role: 'lead_stylist',
    roleTitle: 'Lead Stylist & Bespoke Advisor',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120',
    initials: 'ES',
    badgeBg: 'bg-purple-900/60',
    badgeText: 'text-purple-300',
    phone: '+233 24 555 0101',
    experienceYears: 12,
    activeOrdersCount: 4,
    specialties: ['Bridal Styling', 'Fabric Sourcing', 'Silhouette Analysis']
  },
  {
    id: 'worker-2',
    name: 'Kojo Mensah',
    role: 'pattern_cutter',
    roleTitle: 'Master Pattern Cutter',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    initials: 'KM',
    badgeBg: 'bg-indigo-900/60',
    badgeText: 'text-indigo-300',
    phone: '+233 20 444 0202',
    experienceYears: 18,
    activeOrdersCount: 3,
    specialties: ['Bespoke Savile Row Drafting', 'Corsetry Grading', 'African Drapes']
  },
  {
    id: 'worker-3',
    name: 'Kwame Osei',
    role: 'cutting_master',
    roleTitle: 'Chief Cutting Master',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120',
    initials: 'KO',
    badgeBg: 'bg-amber-900/60',
    badgeText: 'text-amber-300',
    phone: '+233 26 333 0303',
    experienceYears: 15,
    activeOrdersCount: 5,
    specialties: ['Pattern Grain Matching', 'Velvet & Silk Precision', 'Heavy Brocade']
  },
  {
    id: 'worker-4',
    name: 'Ama Serwaa',
    role: 'fitting_specialist',
    roleTitle: 'Senior Fitting Specialist',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120',
    initials: 'AS',
    badgeBg: 'bg-pink-900/60',
    badgeText: 'text-pink-300',
    phone: '+233 24 888 0404',
    experienceYears: 10,
    activeOrdersCount: 4,
    specialties: ['Bespoke Basting Adjustments', 'Balance & Posture Correction', 'VIP Consultations']
  },
  {
    id: 'worker-5',
    name: 'Ibrahim Diallo',
    role: 'machinist',
    roleTitle: 'Senior Coat Maker & Machinist',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=120',
    initials: 'ID',
    badgeBg: 'bg-blue-900/60',
    badgeText: 'text-blue-300',
    phone: '+233 50 111 0505',
    experienceYears: 14,
    activeOrdersCount: 6,
    specialties: ['Floating Canvas Construction', 'Pad Stitching', 'Hand-Sewn Lapels']
  },
  {
    id: 'worker-6',
    name: 'Patience Darko',
    role: 'finishing_artisan',
    roleTitle: 'Finishing & Pressing Artisan',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120',
    initials: 'PD',
    badgeBg: 'bg-teal-900/60',
    badgeText: 'text-teal-300',
    phone: '+233 27 666 0606',
    experienceYears: 9,
    activeOrdersCount: 3,
    specialties: ['Milanese Buttonholes', 'High-Pressure Steam Shaping', 'Bead & Embroidery Detailing']
  },
  {
    id: 'worker-7',
    name: 'Samuel Appiah',
    role: 'atelier_concierge',
    roleTitle: 'Atelier QA & Dispatch Concierge',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
    initials: 'SA',
    badgeBg: 'bg-emerald-900/60',
    badgeText: 'text-emerald-300',
    phone: '+233 20 999 0707',
    experienceYears: 7,
    activeOrdersCount: 2,
    specialties: ['Final QA Inspection', 'Bespoke Garment Bagging', 'VIP Delivery Logistics']
  }
];

export const STAGES_CONFIG: StageDefinition[] = [
  {
    id: 'consultation',
    index: 0,
    title: 'Consultation',
    shortTitle: 'Consult',
    subtitle: 'Fabric, Sketch & Measure',
    defaultRole: 'lead_stylist',
    defaultRoleId: 'worker-1',
    accentColor: '#A855F7',
    headerBg: 'bg-purple-950/40',
    badgeBg: 'bg-purple-900/50',
    badgeText: 'text-purple-300 border-purple-800',
    borderColor: 'border-purple-800/40',
    targetDurationDays: 2,
    standardTasks: ['Style sketch confirmed', 'Fabric swatches approved', '3D biometric scan recorded', '50% deposit received']
  },
  {
    id: 'pattern_drafting',
    index: 1,
    title: 'Pattern Drafting',
    shortTitle: 'Drafting',
    subtitle: 'Anatomical Block & Grading',
    defaultRole: 'pattern_cutter',
    defaultRoleId: 'worker-2',
    accentColor: '#6366F1',
    headerBg: 'bg-indigo-950/40',
    badgeBg: 'bg-indigo-900/50',
    badgeText: 'text-indigo-300 border-indigo-800',
    borderColor: 'border-indigo-800/40',
    targetDurationDays: 2,
    standardTasks: ['Client posture drafted', 'Ease allowances mapped', 'Block pieces graded', 'Pattern digitized']
  },
  {
    id: 'cutting',
    index: 2,
    title: 'Cutting',
    shortTitle: 'Cutting',
    subtitle: 'Shears, Grainline & Inlays',
    defaultRole: 'cutting_master',
    defaultRoleId: 'worker-3',
    accentColor: '#F59E0B',
    headerBg: 'bg-amber-950/40',
    badgeBg: 'bg-amber-900/50',
    badgeText: 'text-amber-300 border-amber-800',
    borderColor: 'border-amber-800/40',
    targetDurationDays: 1,
    standardTasks: ['Grainline alignment checked', 'Main fabric sheared', 'Silk lining cut', 'Horsehair canvas fused']
  },
  {
    id: 'first_fitting',
    index: 3,
    title: 'First Fitting',
    shortTitle: 'Fitting',
    subtitle: 'Baste Try-On & Pinning',
    defaultRole: 'fitting_specialist',
    defaultRoleId: 'worker-4',
    accentColor: '#EC4899',
    headerBg: 'bg-pink-950/40',
    badgeBg: 'bg-pink-900/50',
    badgeText: 'text-pink-300 border-pink-800',
    borderColor: 'border-pink-800/40',
    targetDurationDays: 3,
    standardTasks: ['Skeleton baste assembled', 'Client try-on in salon', 'Shoulder slope pinned', 'Alteration notes logged']
  },
  {
    id: 'assembly',
    index: 4,
    title: 'Assembly',
    shortTitle: 'Assembly',
    subtitle: 'Machining, Canvasing & Seams',
    defaultRole: 'machinist',
    defaultRoleId: 'worker-5',
    accentColor: '#3B82F6',
    headerBg: 'bg-blue-950/40',
    badgeBg: 'bg-blue-900/50',
    badgeText: 'text-blue-300 border-blue-800',
    borderColor: 'border-blue-800/40',
    targetDurationDays: 4,
    standardTasks: ['Pocket welts constructed', 'Floating canvas basted', 'Sleeve heads pitched', 'Lining hand-felled']
  },
  {
    id: 'finishing',
    index: 5,
    title: 'Finishing',
    shortTitle: 'Finishing',
    subtitle: 'Buttonholes, Press & Trims',
    defaultRole: 'finishing_artisan',
    defaultRoleId: 'worker-6',
    accentColor: '#14B8A6',
    headerBg: 'bg-teal-950/40',
    badgeBg: 'bg-teal-900/50',
    badgeText: 'text-teal-300 border-teal-800',
    borderColor: 'border-teal-800/40',
    targetDurationDays: 2,
    standardTasks: ['Milanese buttonholes cut', 'Real horn buttons sewn', 'Underpress & steam bake', 'Final QA measurement audit']
  },
  {
    id: 'ready_for_pickup',
    index: 6,
    title: 'Ready for Pickup',
    shortTitle: 'Ready',
    subtitle: 'Suit Carrier & Dispatch',
    defaultRole: 'atelier_concierge',
    defaultRoleId: 'worker-7',
    accentColor: '#10B981',
    headerBg: 'bg-emerald-950/40',
    badgeBg: 'bg-emerald-900/50',
    badgeText: 'text-emerald-300 border-emerald-800',
    borderColor: 'border-emerald-800/40',
    targetDurationDays: 1,
    standardTasks: ['Cedar hanger mounted', 'Bespoke garment bag zipped', 'WhatsApp notification dispatched', 'Final balance settled']
  }
];

export const INITIAL_PRODUCTION_ORDERS: ProductionOrder[] = [
  // 1. Consultation Stage
  {
    id: 'ord-8042',
    orderNumber: 'ORD-8042',
    customerName: 'Nana Kwame Mensah',
    customerPhone: '+233 24 123 4567',
    customerEmail: 'nana.mensah@ghanawealth.com',
    garmentStyle: 'Royal 3-Piece Silk Kaftan Suit',
    garmentCategory: 'Shirts & Kaftans',
    fabricName: 'Emerald Green Handwoven Kente & Raw Silk',
    fabricColorHex: '#047857',
    fabricColorName: 'Emerald & Gold',
    currentStage: 'consultation',
    priority: 'urgent',
    isUrgent: true,
    urgentReason: '⚡ VIP State Banquet - 3 Days Left',
    daysLeftToDelivery: 3,
    targetDeliveryDate: '2026-08-29',
    createdAt: '2026-08-25',
    updatedAt: '2026-08-26T02:10:00Z',
    totalPriceGHS: 4800,
    depositPaidGHS: 3000,
    assignedWorkerId: 'worker-1',
    assignedWorkerName: 'Esi Sutherland',
    assignedWorkerRole: 'Lead Stylist',
    stageChecklist: [
      { id: 'c-1', label: 'Style sketch confirmed', completed: true },
      { id: 'c-2', label: 'Fabric swatches approved', completed: true },
      { id: 'c-3', label: '3D biometric scan recorded', completed: false },
      { id: 'c-4', label: '50% deposit received', completed: true }
    ],
    notes: 'Client requests gold thread embroidery along the chest placket and grandad collar.',
    clientMeasurementsSummary: 'Chest: 42.5", Waist: 35", Sleeve: 26", Length: 39"',
    history: [
      { id: 'h-1', stage: 'consultation', stageTitle: 'Consultation', workerName: 'Esi Sutherland', timestamp: '2026-08-25 10:30', note: 'Consultation booked and fabric selected' }
    ]
  },
  {
    id: 'ord-8043',
    orderNumber: 'ORD-8043',
    customerName: 'Dr. Aisha Bello',
    customerPhone: '+234 80 987 6543',
    customerEmail: 'aisha.bello@lagosmed.org',
    garmentStyle: 'Double-Breasted Wool Crepe Blazer Set',
    garmentCategory: 'Suits & Tuxedos',
    fabricName: 'Italian Super 140s Wool (Dusty Rose)',
    fabricColorHex: '#BE185D',
    fabricColorName: 'Dusty Rose',
    currentStage: 'consultation',
    priority: 'standard',
    isUrgent: false,
    daysLeftToDelivery: 10,
    targetDeliveryDate: '2026-09-05',
    createdAt: '2026-08-25',
    updatedAt: '2026-08-26T01:15:00Z',
    totalPriceGHS: 3600,
    depositPaidGHS: 1800,
    assignedWorkerId: 'worker-1',
    assignedWorkerName: 'Esi Sutherland',
    assignedWorkerRole: 'Lead Stylist',
    stageChecklist: [
      { id: 'c-1', label: 'Style sketch confirmed', completed: true },
      { id: 'c-2', label: 'Fabric swatches approved', completed: false },
      { id: 'c-3', label: '3D biometric scan recorded', completed: false },
      { id: 'c-4', label: '50% deposit received', completed: true }
    ],
    notes: 'Pick stitching on lapels, wide peaked lapel design.',
    clientMeasurementsSummary: 'Bust: 38", Waist: 30", Hip: 41", Shoulder: 15.5"',
    history: [
      { id: 'h-2', stage: 'consultation', stageTitle: 'Consultation', workerName: 'Esi Sutherland', timestamp: '2026-08-25 14:00' }
    ]
  },

  // 2. Pattern Drafting Stage
  {
    id: 'ord-8038',
    orderNumber: 'ORD-8038',
    customerName: 'Chief Emeka Okafor',
    customerPhone: '+234 81 234 5678',
    customerEmail: 'e.okafor@okaforholdings.ng',
    garmentStyle: 'Grand Embroidered Agbada & Fila Cap',
    garmentCategory: 'Traditional & Ceremonial',
    fabricName: 'Swiss Jacquard Damask (Royal Burgundy)',
    fabricColorHex: '#881337',
    fabricColorName: 'Royal Burgundy',
    currentStage: 'pattern_drafting',
    priority: 'urgent',
    isUrgent: true,
    urgentReason: '🔥 Chieftaincy Title Coronation - 2 Days',
    daysLeftToDelivery: 2,
    targetDeliveryDate: '2026-08-28',
    createdAt: '2026-08-22',
    updatedAt: '2026-08-26T02:40:00Z',
    totalPriceGHS: 6200,
    depositPaidGHS: 6200,
    assignedWorkerId: 'worker-2',
    assignedWorkerName: 'Kojo Mensah',
    assignedWorkerRole: 'Master Pattern Cutter',
    stageChecklist: [
      { id: 'pd-1', label: 'Client posture drafted', completed: true },
      { id: 'pd-2', label: 'Ease allowances mapped', completed: true },
      { id: 'pd-3', label: 'Block pieces graded', completed: true },
      { id: 'pd-4', label: 'Pattern digitized', completed: false }
    ],
    notes: 'Extra full 5-yard sweep on outer Agbada. High collar inner Kaftan.',
    clientMeasurementsSummary: 'Chest: 46", Waist: 42", Agbada Length: 58", Sleeve: 35"',
    history: [
      { id: 'h-3', stage: 'consultation', stageTitle: 'Consultation', workerName: 'Esi Sutherland', timestamp: '2026-08-22' },
      { id: 'h-4', stage: 'pattern_drafting', stageTitle: 'Pattern Drafting', workerName: 'Kojo Mensah', timestamp: '2026-08-24', note: 'Drafting oversized drape block' }
    ]
  },
  {
    id: 'ord-8039',
    orderNumber: 'ORD-8039',
    customerName: 'Lady Abena Asare',
    customerPhone: '+233 20 876 5432',
    customerEmail: 'abena.asare@accrarts.com',
    garmentStyle: 'Royal Kaba & Slit with Beaded Corset',
    garmentCategory: 'Dresses & Gowns',
    fabricName: 'Bonwire Kente & French Beaded Tulle',
    fabricColorHex: '#D97706',
    fabricColorName: 'Ochre & Gold Kente',
    currentStage: 'pattern_drafting',
    priority: 'high',
    isUrgent: false,
    daysLeftToDelivery: 6,
    targetDeliveryDate: '2026-09-01',
    createdAt: '2026-08-23',
    updatedAt: '2026-08-25T16:00:00Z',
    totalPriceGHS: 5400,
    depositPaidGHS: 3500,
    assignedWorkerId: 'worker-2',
    assignedWorkerName: 'Kojo Mensah',
    assignedWorkerRole: 'Master Pattern Cutter',
    stageChecklist: [
      { id: 'pd-1', label: 'Client posture drafted', completed: true },
      { id: 'pd-2', label: 'Ease allowances mapped', completed: true },
      { id: 'pd-3', label: 'Block pieces graded', completed: false },
      { id: 'pd-4', label: 'Pattern digitized', completed: false }
    ],
    notes: 'Internal steel boning structure in corset. Asymmetric peplum.',
    clientMeasurementsSummary: 'Bust: 36", Underbust: 29", Waist: 27", High Hip: 37", Slit Length: 42"',
    history: [
      { id: 'h-5', stage: 'pattern_drafting', stageTitle: 'Pattern Drafting', workerName: 'Kojo Mensah', timestamp: '2026-08-24' }
    ]
  },

  // 3. Cutting Stage
  {
    id: 'ord-8034',
    orderNumber: 'ORD-8034',
    customerName: 'Hon. Kwame Danso',
    customerPhone: '+233 24 333 9988',
    customerEmail: 'kdanso@parliament.gov.gh',
    garmentStyle: 'Bespoke 3-Piece Tuxedo (Shawl Lapel)',
    garmentCategory: 'Suits & Tuxedos',
    fabricName: 'Midnight Navy Barathea Wool & Duchesse Satin',
    fabricColorHex: '#1E1B4B',
    fabricColorName: 'Midnight Navy',
    currentStage: 'cutting',
    priority: 'urgent',
    isUrgent: true,
    urgentReason: '⚡ Diplomatic Gala - Fitting Tomorrow!',
    daysLeftToDelivery: 1,
    targetDeliveryDate: '2026-08-27',
    createdAt: '2026-08-20',
    updatedAt: '2026-08-26T03:00:00Z',
    totalPriceGHS: 7500,
    depositPaidGHS: 5000,
    assignedWorkerId: 'worker-3',
    assignedWorkerName: 'Kwame Osei',
    assignedWorkerRole: 'Chief Cutting Master',
    stageChecklist: [
      { id: 'cut-1', label: 'Grainline alignment checked', completed: true },
      { id: 'cut-2', label: 'Main fabric sheared', completed: true },
      { id: 'cut-3', label: 'Silk lining cut', completed: true },
      { id: 'cut-4', label: 'Horsehair canvas fused', completed: false }
    ],
    notes: 'Satin side braid on trousers. Silk covered buttons for vest & jacket.',
    clientMeasurementsSummary: 'Chest: 44", Waist: 38", Inseam: 31.5", Outseam: 42", Shoulder: 19"',
    history: [
      { id: 'h-6', stage: 'pattern_drafting', stageTitle: 'Pattern Drafting', workerName: 'Kojo Mensah', timestamp: '2026-08-22' },
      { id: 'h-7', stage: 'cutting', stageTitle: 'Cutting', workerName: 'Kwame Osei', timestamp: '2026-08-25', note: 'Barathea sheared with 2" inlays' }
    ]
  },
  {
    id: 'ord-8035',
    orderNumber: 'ORD-8035',
    customerName: 'Kofi Annan Jr.',
    customerPhone: '+233 50 765 4321',
    customerEmail: 'kofi.jr@globalimpact.ch',
    garmentStyle: 'Safari Linen Over-Shirt & Trousers',
    garmentCategory: 'Separates',
    fabricName: 'Irish Heavyweight Pure Linen (Tobacco Sand)',
    fabricColorHex: '#78350F',
    fabricColorName: 'Tobacco Brown',
    currentStage: 'cutting',
    priority: 'standard',
    isUrgent: false,
    daysLeftToDelivery: 5,
    targetDeliveryDate: '2026-08-31',
    createdAt: '2026-08-21',
    updatedAt: '2026-08-25T11:00:00Z',
    totalPriceGHS: 2900,
    depositPaidGHS: 2000,
    assignedWorkerId: 'worker-3',
    assignedWorkerName: 'Kwame Osei',
    assignedWorkerRole: 'Chief Cutting Master',
    stageChecklist: [
      { id: 'cut-1', label: 'Grainline alignment checked', completed: true },
      { id: 'cut-2', label: 'Main fabric sheared', completed: true },
      { id: 'cut-3', label: 'Silk lining cut', completed: false },
      { id: 'cut-4', label: 'Horsehair canvas fused', completed: false }
    ],
    notes: 'Horn button cargo bellows pockets on chest with center box pleat.',
    clientMeasurementsSummary: 'Chest: 40", Waist: 33", Sleeve: 25.5", Collar: 16"',
    history: [
      { id: 'h-8', stage: 'cutting', stageTitle: 'Cutting', workerName: 'Kwame Osei', timestamp: '2026-08-25' }
    ]
  },

  // 4. First Fitting Stage
  {
    id: 'ord-8029',
    orderNumber: 'ORD-8029',
    customerName: 'Grace Addo',
    customerPhone: '+233 24 999 1122',
    customerEmail: 'grace.addo@addolaw.com',
    garmentStyle: 'Mermaid Evening Gown with Detachable Train',
    garmentCategory: 'Dresses & Gowns',
    fabricName: 'Heavy Silk Mikado (Emerald Teal)',
    fabricColorHex: '#0F766E',
    fabricColorName: 'Emerald Teal',
    currentStage: 'first_fitting',
    priority: 'urgent',
    isUrgent: true,
    urgentReason: '⚡ Fitting Scheduled in 2 Hours',
    daysLeftToDelivery: 4,
    targetDeliveryDate: '2026-08-30',
    createdAt: '2026-08-18',
    updatedAt: '2026-08-26T03:15:00Z',
    totalPriceGHS: 5800,
    depositPaidGHS: 4000,
    assignedWorkerId: 'worker-4',
    assignedWorkerName: 'Ama Serwaa',
    assignedWorkerRole: 'Senior Fitting Specialist',
    stageChecklist: [
      { id: 'fit-1', label: 'Skeleton baste assembled', completed: true },
      { id: 'fit-2', label: 'Client try-on in salon', completed: true },
      { id: 'fit-3', label: 'Shoulder slope pinned', completed: false },
      { id: 'fit-4', label: 'Alteration notes logged', completed: false }
    ],
    notes: 'Check waist hollow and back contouring. Client wearing 4" heels.',
    clientMeasurementsSummary: 'Bust: 35", Waist: 26.5", Hip: 39", Apex: 10", Nape to Waist: 15.5"',
    history: [
      { id: 'h-9', stage: 'cutting', stageTitle: 'Cutting', workerName: 'Kwame Osei', timestamp: '2026-08-22' },
      { id: 'h-10', stage: 'first_fitting', stageTitle: 'First Fitting', workerName: 'Ama Serwaa', timestamp: '2026-08-24', note: 'Skeleton baste ready on mannequin' }
    ]
  },
  {
    id: 'ord-8030',
    orderNumber: 'ORD-8030',
    customerName: 'Marcus Sterling',
    customerPhone: '+44 77 0090 0123',
    customerEmail: 'm.sterling@sterlingcap.co.uk',
    garmentStyle: 'Double-Breasted Cashmere 2-Piece Suit',
    garmentCategory: 'Suits & Tuxedos',
    fabricName: 'Scabal 100% Cashmere & Vicuna (Charcoal Flannel)',
    fabricColorHex: '#334155',
    fabricColorName: 'Charcoal Grey',
    currentStage: 'first_fitting',
    priority: 'high',
    isUrgent: false,
    daysLeftToDelivery: 7,
    targetDeliveryDate: '2026-09-02',
    createdAt: '2026-08-19',
    updatedAt: '2026-08-25T17:30:00Z',
    totalPriceGHS: 8900,
    depositPaidGHS: 5000,
    assignedWorkerId: 'worker-4',
    assignedWorkerName: 'Ama Serwaa',
    assignedWorkerRole: 'Senior Fitting Specialist',
    stageChecklist: [
      { id: 'fit-1', label: 'Skeleton baste assembled', completed: true },
      { id: 'fit-2', label: 'Client try-on in salon', completed: false },
      { id: 'fit-3', label: 'Shoulder slope pinned', completed: false },
      { id: 'fit-4', label: 'Alteration notes logged', completed: false }
    ],
    notes: 'Low right shoulder (-0.5"). Check drape around blade area.',
    clientMeasurementsSummary: 'Chest: 41.5", Waist: 34", Sleeve: 25", Back Width: 16.5"',
    history: [
      { id: 'h-11', stage: 'first_fitting', stageTitle: 'First Fitting', workerName: 'Ama Serwaa', timestamp: '2026-08-25' }
    ]
  },

  // 5. Assembly Stage
  {
    id: 'ord-8022',
    orderNumber: 'ORD-8022',
    customerName: 'Tariq Al-Mansoor',
    customerPhone: '+971 50 123 4567',
    customerEmail: 'tariq@almansoorgroup.ae',
    garmentStyle: 'Imperial Embroidered Kaftan & Trousers',
    garmentCategory: 'Shirts & Kaftans',
    fabricName: 'Crisp Egyptian Giza Cotton 200s (Pure White)',
    fabricColorHex: '#E2E8F0',
    fabricColorName: 'Pearl White',
    currentStage: 'assembly',
    priority: 'urgent',
    isUrgent: true,
    urgentReason: '⚡ Flight Departure in 36 Hours',
    daysLeftToDelivery: 1,
    targetDeliveryDate: '2026-08-27',
    createdAt: '2026-08-15',
    updatedAt: '2026-08-26T01:00:00Z',
    totalPriceGHS: 4200,
    depositPaidGHS: 4200,
    assignedWorkerId: 'worker-5',
    assignedWorkerName: 'Ibrahim Diallo',
    assignedWorkerRole: 'Senior Coat Maker',
    stageChecklist: [
      { id: 'as-1', label: 'Pocket welts constructed', completed: true },
      { id: 'as-2', label: 'Floating canvas basted', completed: true },
      { id: 'as-3', label: 'Sleeve heads pitched', completed: true },
      { id: 'as-4', label: 'Lining hand-felled', completed: false }
    ],
    notes: 'Fine geometric silver embroidery along Mandarin collar and French cuffs.',
    clientMeasurementsSummary: 'Chest: 39", Waist: 32", Neck: 16", Kaftan Length: 41"',
    history: [
      { id: 'h-12', stage: 'first_fitting', stageTitle: 'First Fitting', workerName: 'Ama Serwaa', timestamp: '2026-08-21' },
      { id: 'h-13', stage: 'assembly', stageTitle: 'Assembly', workerName: 'Ibrahim Diallo', timestamp: '2026-08-23', note: 'Machining collar & chest embroidery' }
    ]
  },
  {
    id: 'ord-8024',
    orderNumber: 'ORD-8024',
    customerName: 'Kweku Baako',
    customerPhone: '+233 26 444 8877',
    customerEmail: 'kbaako@investghana.com',
    garmentStyle: 'Classic 2-Piece British Wool Lounge Suit',
    garmentCategory: 'Suits & Tuxedos',
    fabricName: 'Huddersfield Super 130s Wool (Navy Pinstripe)',
    fabricColorHex: '#1E293B',
    fabricColorName: 'Navy Pinstripe',
    currentStage: 'assembly',
    priority: 'standard',
    isUrgent: false,
    daysLeftToDelivery: 5,
    targetDeliveryDate: '2026-08-31',
    createdAt: '2026-08-16',
    updatedAt: '2026-08-25T14:20:00Z',
    totalPriceGHS: 4500,
    depositPaidGHS: 3000,
    assignedWorkerId: 'worker-5',
    assignedWorkerName: 'Ibrahim Diallo',
    assignedWorkerRole: 'Senior Coat Maker',
    stageChecklist: [
      { id: 'as-1', label: 'Pocket welts constructed', completed: true },
      { id: 'as-2', label: 'Floating canvas basted', completed: true },
      { id: 'as-3', label: 'Sleeve heads pitched', completed: false },
      { id: 'as-4', label: 'Lining hand-felled', completed: false }
    ],
    notes: '2-button single breasted, twin side vents, ticket pocket.',
    clientMeasurementsSummary: 'Chest: 43", Waist: 36", Sleeve: 26", Inseam: 32"',
    history: [
      { id: 'h-14', stage: 'assembly', stageTitle: 'Assembly', workerName: 'Ibrahim Diallo', timestamp: '2026-08-24' }
    ]
  },

  // 6. Finishing Stage
  {
    id: 'ord-8018',
    orderNumber: 'ORD-8018',
    customerName: 'Senator Bola Tinubu Jr.',
    customerPhone: '+234 80 555 7788',
    customerEmail: 'bola.jr@abujaaffairs.ng',
    garmentStyle: 'Hand-Embroidered Senator Suit & Stole',
    garmentCategory: 'Traditional & Ceremonial',
    fabricName: 'Super Cashmere Blend (Rich Jet Black)',
    fabricColorHex: '#09090B',
    fabricColorName: 'Jet Black',
    currentStage: 'finishing',
    priority: 'urgent',
    isUrgent: true,
    urgentReason: '🔥 Wedding Ceremony - Tomorrow Morning',
    daysLeftToDelivery: 0,
    targetDeliveryDate: '2026-08-26',
    createdAt: '2026-08-12',
    updatedAt: '2026-08-26T03:20:00Z',
    totalPriceGHS: 5200,
    depositPaidGHS: 5200,
    assignedWorkerId: 'worker-6',
    assignedWorkerName: 'Patience Darko',
    assignedWorkerRole: 'Finishing & Pressing Artisan',
    stageChecklist: [
      { id: 'fin-1', label: 'Milanese buttonholes cut', completed: true },
      { id: 'fin-2', label: 'Real horn buttons sewn', completed: true },
      { id: 'fin-3', label: 'Underpress & steam bake', completed: true },
      { id: 'fin-4', label: 'Final QA measurement audit', completed: false }
    ],
    notes: 'Final steam press and collar contour baking in progress.',
    clientMeasurementsSummary: 'Chest: 45", Waist: 40", Top Length: 38", Trouser Outseam: 43"',
    history: [
      { id: 'h-15', stage: 'assembly', stageTitle: 'Assembly', workerName: 'Ibrahim Diallo', timestamp: '2026-08-22' },
      { id: 'h-16', stage: 'finishing', stageTitle: 'Finishing', workerName: 'Patience Darko', timestamp: '2026-08-25', note: 'Buttonholes hand stitched' }
    ]
  },
  {
    id: 'ord-8019',
    orderNumber: 'ORD-8019',
    customerName: 'Yaa Asantewaa Osei',
    customerPhone: '+233 24 666 4321',
    customerEmail: 'yaa.osei@asanteheritage.gh',
    garmentStyle: 'Hand-Woven Royal Kente Evening Corset Gown',
    garmentCategory: 'Dresses & Gowns',
    fabricName: 'Museum Grade 24-Rib Kente & Silk Taffeta',
    fabricColorHex: '#B45309',
    fabricColorName: 'Royal Gold & Indigo',
    currentStage: 'finishing',
    priority: 'high',
    isUrgent: false,
    daysLeftToDelivery: 3,
    targetDeliveryDate: '2026-08-29',
    createdAt: '2026-08-14',
    updatedAt: '2026-08-25T18:00:00Z',
    totalPriceGHS: 7200,
    depositPaidGHS: 5000,
    assignedWorkerId: 'worker-6',
    assignedWorkerName: 'Patience Darko',
    assignedWorkerRole: 'Finishing & Pressing Artisan',
    stageChecklist: [
      { id: 'fin-1', label: 'Milanese buttonholes cut', completed: true },
      { id: 'fin-2', label: 'Real horn buttons sewn', completed: true },
      { id: 'fin-3', label: 'Underpress & steam bake', completed: false },
      { id: 'fin-4', label: 'Final QA measurement audit', completed: false }
    ],
    notes: 'Delicate gold Swarovski beading along corset neckline.',
    clientMeasurementsSummary: 'Bust: 37", Waist: 28", Hip: 40", Nape to Floor: 59"',
    history: [
      { id: 'h-17', stage: 'finishing', stageTitle: 'Finishing', workerName: 'Patience Darko', timestamp: '2026-08-25' }
    ]
  },

  // 7. Ready for Pickup Stage
  {
    id: 'ord-8010',
    orderNumber: 'ORD-8010',
    customerName: 'Ambassador Kofi Mensah',
    customerPhone: '+233 20 111 2233',
    customerEmail: 'kmensah@mofa.gov.gh',
    garmentStyle: 'Midnight Blue Velvet Smoking Jacket & Trouser',
    garmentCategory: 'Suits & Tuxedos',
    fabricName: 'Italian Cotton Velvet & Silk Quilted Facing',
    fabricColorHex: '#172554',
    fabricColorName: 'Midnight Blue Velvet',
    currentStage: 'ready_for_pickup',
    priority: 'urgent',
    isUrgent: true,
    urgentReason: '⚡ VIP Diplomatic Courier Pickup',
    daysLeftToDelivery: 0,
    targetDeliveryDate: '2026-08-26',
    createdAt: '2026-08-10',
    updatedAt: '2026-08-26T02:00:00Z',
    totalPriceGHS: 6500,
    depositPaidGHS: 6500,
    assignedWorkerId: 'worker-7',
    assignedWorkerName: 'Samuel Appiah',
    assignedWorkerRole: 'Atelier QA & Dispatch Concierge',
    stageChecklist: [
      { id: 'r-1', label: 'Cedar hanger mounted', completed: true },
      { id: 'r-2', label: 'Bespoke garment bag zipped', completed: true },
      { id: 'r-3', label: 'WhatsApp notification dispatched', completed: true },
      { id: 'r-4', label: 'Final balance settled', completed: true }
    ],
    notes: 'Garment steamed, perfumed with atelier cedar essence, stored in Vault Bay #4.',
    clientMeasurementsSummary: 'Chest: 43.5", Waist: 37", Sleeve: 25.5", Shoulder: 18.5"',
    history: [
      { id: 'h-18', stage: 'finishing', stageTitle: 'Finishing', workerName: 'Patience Darko', timestamp: '2026-08-24' },
      { id: 'h-19', stage: 'ready_for_pickup', stageTitle: 'Ready for Pickup', workerName: 'Samuel Appiah', timestamp: '2026-08-25', note: 'Passed final QA 100%' }
    ]
  },
  {
    id: 'ord-8012',
    orderNumber: 'ORD-8012',
    customerName: 'Chidi Mokeme',
    customerPhone: '+234 80 333 1122',
    customerEmail: 'chidi.m@nollywoodluxe.ng',
    garmentStyle: 'Bespoke 3-Piece Gold Thread Kaftan Set',
    garmentCategory: 'Shirts & Kaftans',
    fabricName: 'Austrian Brocade with Gold Accent Yarn',
    fabricColorHex: '#A16207',
    fabricColorName: 'Antique Gold Brocade',
    currentStage: 'ready_for_pickup',
    priority: 'standard',
    isUrgent: false,
    daysLeftToDelivery: 2,
    targetDeliveryDate: '2026-08-28',
    createdAt: '2026-08-11',
    updatedAt: '2026-08-25T15:00:00Z',
    totalPriceGHS: 4900,
    depositPaidGHS: 4900,
    assignedWorkerId: 'worker-7',
    assignedWorkerName: 'Samuel Appiah',
    assignedWorkerRole: 'Atelier QA & Dispatch Concierge',
    stageChecklist: [
      { id: 'r-1', label: 'Cedar hanger mounted', completed: true },
      { id: 'r-2', label: 'Bespoke garment bag zipped', completed: true },
      { id: 'r-3', label: 'WhatsApp notification dispatched', completed: true },
      { id: 'r-4', label: 'Final balance settled', completed: true }
    ],
    notes: 'Client notified via WhatsApp with tracking #GHA-8012.',
    clientMeasurementsSummary: 'Chest: 42", Waist: 34", Top Length: 39", Inseam: 32"',
    history: [
      { id: 'h-20', stage: 'ready_for_pickup', stageTitle: 'Ready for Pickup', workerName: 'Samuel Appiah', timestamp: '2026-08-25' }
    ]
  }
];
