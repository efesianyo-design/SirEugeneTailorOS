/**
 * TailorMate Comprehensive Data Models & Seed State
 * TailorOS Engine + TailorMate Mobile UX Integration
 */

export interface TailorCustomer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  gender: 'male' | 'female' | 'other';
  location: string;
  vipTier: 'Gold VIP' | 'Silver' | 'Standard' | 'Royal Ambassador';
  totalOrdersCount: number;
  totalSpentGHS: number;
  avatarColor: string;
  preferredGarments: string[];
  measurements: Record<string, number | string>;
  notes?: string;
}

export interface TailorOrder {
  id: string;
  orderNumber: string; // e.g. "ORD-8921"
  customerId: string;
  customerName: string;
  customerPhone: string;
  garmentStyle: string; // e.g. "Ghanaian Kaba & Slit", "Royal Agbada 3-Piece", "Savile Row Tuxedo"
  garmentCategory: 'Suits & Tuxedos' | 'Traditional Kaba & Slit' | 'Agbada & Kaftan' | 'Bridal & Corset' | 'Senator & Casual';
  fabricName: string; // e.g. "Vlisco Super Wax", "Scabal Super 150s Wool"
  fabricColorHex: string;
  fabricColorName: string;
  orderDate: string; // "2026-08-20"
  deliveryDate: string; // "2026-08-29"
  trialDate?: string; // "2026-08-25"
  daysLeft: number;
  status: 'Active' | 'Past Due' | 'Upcoming' | 'Completed' | 'Urgent' | 'Delivered' | 'In Transit';
  currentStage: 'consultation' | 'pattern_drafting' | 'cutting' | 'first_fitting' | 'assembly' | 'finishing' | 'ready_for_pickup';
  totalAmountGHS: number;
  depositPaidGHS: number;
  balanceDueGHS: number;
  assignedArtisanId: string;
  assignedArtisanName: string;
  assignedArtisanRole: string;
  isUrgent: boolean;
  urgentReason?: string;
  measurementsSummary?: string;
  itemsCount: number;
}

export interface TailorTask {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  garmentStyle: string;
  stepName: 'Pattern Drafting' | 'Fabric Cutting' | 'Basting & Fusing' | 'First Fitting Trial' | 'Sleeve & Collar Assembly' | 'Embroidery & Handwork' | 'Finishing & Buttonholes' | 'Steam Ironing & QC';
  assignedArtisanName: string;
  assignedArtisanRole: string;
  assignedArtisanAvatar: string;
  dueDate: string; // "2026-08-27"
  dueTime: string; // "14:00"
  status: 'Active' | 'Delayed' | 'Due Today' | 'Due Tomorrow' | 'Completed';
  completed: boolean;
  notes?: string;
}

export interface WorkerProfile {
  id: string;
  name: string;
  roleTitle: string; // "Master Pattern Cutter", "Lead Coat Maker", etc.
  phone: string;
  specialization: string;
  activeOrdersCount: number;
  completedThisMonth: number;
  pendingDuesGHS: number;
  paidThisMonthGHS: number;
  commissionRatePercent: number;
  avatarColor: string;
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: 'Fabric Roll' | 'Notions & Buttons' | 'Linings & Interfacing' | 'Threads' | 'Readymade Garment';
  quantity: number;
  unit: 'Yards' | 'Meters' | 'Pcs' | 'Spools' | 'Sets';
  unitCostGHS: number;
  sellingPriceGHS: number;
  reorderLevel: number;
  supplierName: string;
  fabricColorHex?: string;
}

export interface ShopExpense {
  id: string;
  title: string;
  category: 'Shop Level' | 'Item Level' | 'Equipment' | 'Utility & Rent' | 'Artisan Payout';
  amountGHS: number;
  date: string;
  recordedBy: string;
  paymentMethod: 'Mobile Money (MTN MoMo)' | 'Cash' | 'Bank Transfer';
  receiptNote: string;
}

export interface LookbookFolder {
  id: string;
  name: string;
  itemCount: number;
  coverImage: string;
  description: string;
}

export interface TailorStore {
  id: string;
  name: string;
  code: string;
  location: string;
  phone: string;
  isPrimary: boolean;
  ordersCount: number;
  activeStaffCount: number;
}

// ---------------------------------------------------------------------------
// SEED CUSTOMERS (14 detailed clients)
// ---------------------------------------------------------------------------
export const SEED_CUSTOMERS: TailorCustomer[] = [
  {
    id: 'cust-1',
    name: 'Hon. Kwabena Mensah',
    phone: '+233 24 456 7890',
    email: 'k.mensah@parliament.gov.gh',
    gender: 'male',
    location: 'Airport Residential, Accra',
    vipTier: 'Royal Ambassador',
    totalOrdersCount: 18,
    totalSpentGHS: 68500,
    avatarColor: '#D97706',
    preferredGarments: ['3-Piece Bespoke Tuxedo', 'Presidential Agbada', 'Senator Suit'],
    measurements: {
      chest: 44.5,
      waist: 38.0,
      hip: 43.0,
      shoulder: 19.5,
      sleeve_length: 26.0,
      jacket_length: 32.0,
      trouser_length: 42.5,
      thigh: 27.0,
      neck: 17.5
    },
    notes: 'Prefers English wool with horn buttons. High priority diplomatic deliveries.'
  },
  {
    id: 'cust-2',
    name: 'Dr. Serwaa Boateng',
    phone: '+233 20 891 2345',
    email: 'dr.serwaa@ug.edu.gh',
    gender: 'female',
    location: 'Cantonments, Accra',
    vipTier: 'Gold VIP',
    totalOrdersCount: 12,
    totalSpentGHS: 42000,
    avatarColor: '#9333EA',
    preferredGarments: ['Traditional Kaba & Slit', 'Bridal Corset Gown', 'Peplum Blazer'],
    measurements: {
      bust: 39.0,
      under_bust: 32.5,
      waist: 30.5,
      high_hip: 40.0,
      full_hip: 44.5,
      shoulder: 16.0,
      kaba_length: 24.5,
      slit_length: 43.0,
      armhole: 17.5
    },
    notes: 'Exquisite beaded lace finishes. Always double-interfaced neckline.'
  },
  {
    id: 'cust-3',
    name: 'Chief Emmanuel Adebayo',
    phone: '+234 803 123 4567',
    email: 'adebayo.holdings@lagos.ng',
    gender: 'male',
    location: 'Victoria Island, Lagos / Accra Office',
    vipTier: 'Royal Ambassador',
    totalOrdersCount: 22,
    totalSpentGHS: 94000,
    avatarColor: '#059669',
    preferredGarments: ['Grand Royal Agbada 3-Piece', 'Hand-woven Aso-Oke Suit'],
    measurements: {
      chest: 46.0,
      waist: 41.0,
      hip: 45.0,
      shoulder: 20.5,
      agbada_length: 56.0,
      agbada_span: 64.0,
      inner_kaftan_length: 38.0,
      trouser_length: 43.0,
      neck: 18.0
    },
    notes: 'Heavy gold and copper thread embroidery on neckline and chest yoke.'
  },
  {
    id: 'cust-4',
    name: 'Akosua Darko-Sarkodie',
    phone: '+233 55 778 9900',
    email: 'akosua.darko@creativehub.io',
    gender: 'female',
    location: 'East Legon Hills, Accra',
    vipTier: 'Gold VIP',
    totalOrdersCount: 9,
    totalSpentGHS: 31500,
    avatarColor: '#DB2777',
    preferredGarments: ['Modern Corset Mermaid Dress', 'Bespoke Evening Jumpsuit'],
    measurements: {
      bust: 36.5,
      waist: 27.0,
      hip: 40.5,
      shoulder: 15.0,
      dress_length: 60.0,
      sleeve_length: 24.0
    }
  },
  {
    id: 'cust-5',
    name: 'Kofi Annan Jr.',
    phone: '+233 24 333 4455',
    email: 'k.annan@diplomats.org',
    gender: 'male',
    location: 'Ridge Ambassadorial Enclave',
    vipTier: 'Silver',
    totalOrdersCount: 7,
    totalSpentGHS: 24500,
    avatarColor: '#2563EB',
    preferredGarments: ['Navy Double Breasted Blazer', 'Linen Summer Kaftan'],
    measurements: {
      chest: 41.0,
      waist: 34.0,
      hip: 40.0,
      shoulder: 18.5,
      jacket_length: 30.5,
      trouser_length: 41.0
    }
  },
  {
    id: 'cust-6',
    name: 'Nana Yaa Asantewaa Osei',
    phone: '+233 27 654 3210',
    email: 'nana.osei@heritagegh.com',
    gender: 'female',
    location: 'Dzorwulu, Accra',
    vipTier: 'Gold VIP',
    totalOrdersCount: 14,
    totalSpentGHS: 48000,
    avatarColor: '#E11D48',
    preferredGarments: ['Royal Kente Ball Gown', 'Fitted Kaba & Mermaid Slit'],
    measurements: {
      bust: 42.0,
      under_bust: 35.0,
      waist: 34.0,
      hip: 46.0,
      shoulder: 17.0,
      kaba_length: 25.0,
      slit_length: 44.0
    }
  },
  {
    id: 'cust-7',
    name: 'Ekow Quansah',
    phone: '+233 26 112 2334',
    email: 'ekow@techaccra.com',
    gender: 'male',
    location: 'Osu, Accra',
    vipTier: 'Standard',
    totalOrdersCount: 4,
    totalSpentGHS: 11200,
    avatarColor: '#475569',
    preferredGarments: ['Minimalist Safari Jacket', 'Mandarin Collar Shirt'],
    measurements: {
      chest: 39.5,
      waist: 32.0,
      hip: 38.5,
      shoulder: 17.5,
      shirt_length: 29.0
    }
  },
  {
    id: 'cust-8',
    name: 'Lady Genevieve Dufie',
    phone: '+233 50 998 8776',
    email: 'gen.dufie@luxuryproperties.gh',
    gender: 'female',
    location: 'Trasacco Valley, Accra',
    vipTier: 'Royal Ambassador',
    totalOrdersCount: 16,
    totalSpentGHS: 62000,
    avatarColor: '#7C3AED',
    preferredGarments: ['Bespoke Silk Organza Kaftan', 'Bridal Reception Gown'],
    measurements: {
      bust: 38.0,
      waist: 29.0,
      hip: 42.0,
      shoulder: 15.5,
      dress_length: 58.5
    }
  },
  {
    id: 'cust-9',
    name: 'Marcus Sterling',
    phone: '+44 7911 123456',
    email: 'marcus@sterlinginvest.co.uk',
    gender: 'male',
    location: 'London & Labone Residence',
    vipTier: 'Gold VIP',
    totalOrdersCount: 8,
    totalSpentGHS: 36000,
    avatarColor: '#0D9488',
    preferredGarments: ['3-Piece Wool & Cashmere Suit', 'Tuxedo with Silk Grosgrain'],
    measurements: {
      chest: 42.0,
      waist: 35.0,
      hip: 41.0,
      shoulder: 19.0,
      jacket_length: 31.5,
      trouser_length: 42.0
    }
  },
  {
    id: 'cust-10',
    name: 'Amina Bello-Zubairu',
    phone: '+234 812 998 1122',
    email: 'amina@northstarholding.ng',
    gender: 'female',
    location: 'Abuja Maitama / Accra',
    vipTier: 'Gold VIP',
    totalOrdersCount: 11,
    totalSpentGHS: 39500,
    avatarColor: '#EA580C',
    preferredGarments: ['Embroidered Boubou Royale', 'Silk Habotai Abaya'],
    measurements: {
      bust: 41.0,
      waist: 33.0,
      hip: 45.0,
      shoulder: 16.5,
      dress_length: 62.0
    }
  },
  {
    id: 'cust-11',
    name: 'Archbishop Samuel Appiah',
    phone: '+233 24 888 1212',
    email: 'bishop.appiah@clergynet.org',
    gender: 'male',
    location: 'Adabraka, Accra',
    vipTier: 'Silver',
    totalOrdersCount: 6,
    totalSpentGHS: 19800,
    avatarColor: '#6B7280',
    preferredGarments: ['Bespoke Clerical Vestment', 'Senator Suit with Contrast Piping'],
    measurements: {
      chest: 43.0,
      waist: 39.0,
      hip: 42.0,
      shoulder: 19.0,
      shirt_length: 34.0
    }
  },
  {
    id: 'cust-12',
    name: 'Priscilla Ewurama Baidoo',
    phone: '+233 54 223 9988',
    email: 'priscilla.baidoo@lawghana.com',
    gender: 'female',
    location: 'Roman Ridge, Accra',
    vipTier: 'Standard',
    totalOrdersCount: 5,
    totalSpentGHS: 14500,
    avatarColor: '#0284C7',
    preferredGarments: ['Court Room Power Suit', 'Kaba & Slit with Modern Peplum'],
    measurements: {
      bust: 37.0,
      waist: 28.5,
      hip: 39.0,
      shoulder: 15.0,
      jacket_length: 25.0
    }
  },
  {
    id: 'cust-13',
    name: 'Senator Ikechukwu Obi',
    phone: '+234 809 334 5566',
    email: 'senator.obi@senate.gov.ng',
    gender: 'male',
    location: 'Enugu & Accra Airport Villa',
    vipTier: 'Royal Ambassador',
    totalOrdersCount: 15,
    totalSpentGHS: 72000,
    avatarColor: '#B45309',
    preferredGarments: ['Heavy Wool Senator Set', 'Bespoke Isiagu Tunic'],
    measurements: {
      chest: 45.0,
      waist: 40.0,
      hip: 44.0,
      shoulder: 20.0,
      tunic_length: 37.0,
      trouser_length: 42.5
    }
  },
  {
    id: 'cust-14',
    name: 'Efua Sutherland-Addy',
    phone: '+233 20 445 6677',
    email: 'efua.addy@artsghana.org',
    gender: 'female',
    location: 'Legon Botanical Enclave',
    vipTier: 'Gold VIP',
    totalOrdersCount: 10,
    totalSpentGHS: 33000,
    avatarColor: '#16A34A',
    preferredGarments: ['Hand-dyed Batik Kaftan', 'Contemporary Kente Wrap Gown'],
    measurements: {
      bust: 40.0,
      waist: 32.0,
      hip: 43.5,
      shoulder: 16.0,
      dress_length: 57.0
    }
  }
];

// ---------------------------------------------------------------------------
// SEED ORDERS (Covers Active, Past Due, Upcoming, Completed, Urgent, Delivered, In Transit)
// ---------------------------------------------------------------------------
export const SEED_ORDERS: TailorOrder[] = [
  {
    id: 'ord-8921',
    orderNumber: 'ORD-8921',
    customerId: 'cust-1',
    customerName: 'Hon. Kwabena Mensah',
    customerPhone: '+233 24 456 7890',
    garmentStyle: '3-Piece Midnight Blue Bespoke Tuxedo',
    garmentCategory: 'Suits & Tuxedos',
    fabricName: 'Scabal Super 150s Wool with Silk Grosgrain Lapels',
    fabricColorHex: '#0F172A',
    fabricColorName: 'Midnight Navy',
    orderDate: '2026-08-18',
    deliveryDate: '2026-08-28',
    trialDate: '2026-08-25',
    daysLeft: 1,
    status: 'Active',
    currentStage: 'finishing',
    totalAmountGHS: 5800,
    depositPaidGHS: 3500,
    balanceDueGHS: 2300,
    assignedArtisanId: 'worker-6',
    assignedArtisanName: 'Emmanuel Ofori',
    assignedArtisanRole: 'Finishing & Buttonhole Master',
    isUrgent: true,
    urgentReason: 'UN General Assembly Gala Opening in NYC',
    measurementsSummary: 'Chest: 44.5", Waist: 38.0", Trouser: 42.5"',
    itemsCount: 3
  },
  {
    id: 'ord-8922',
    orderNumber: 'ORD-8922',
    customerId: 'cust-2',
    customerName: 'Dr. Serwaa Boateng',
    customerPhone: '+233 20 891 2345',
    garmentStyle: 'Ghanaian Kaba & Mermaid Slit with Beaded Lace',
    garmentCategory: 'Traditional Kaba & Slit',
    fabricName: 'Vlisco Authentic Super-Wax + Hand-Beaded French Tulle',
    fabricColorHex: '#B45309',
    fabricColorName: 'Royal Ochre & Emerald',
    orderDate: '2026-08-19',
    deliveryDate: '2026-08-29',
    trialDate: '2026-08-26',
    daysLeft: 2,
    status: 'Active',
    currentStage: 'assembly',
    totalAmountGHS: 4600,
    depositPaidGHS: 3000,
    balanceDueGHS: 1600,
    assignedArtisanId: 'worker-5',
    assignedArtisanName: 'Abena Frimpong',
    assignedArtisanRole: 'Master Tailoress & Corsetiere',
    isUrgent: false,
    measurementsSummary: 'Bust: 39.0", Waist: 30.5", Slit: 43.0"',
    itemsCount: 2
  },
  {
    id: 'ord-8923',
    orderNumber: 'ORD-8923',
    customerId: 'cust-3',
    customerName: 'Chief Emmanuel Adebayo',
    customerPhone: '+234 803 123 4567',
    garmentStyle: 'Royal Agbada 3-Piece with Copper Yoke Embroidery',
    garmentCategory: 'Agbada & Kaftan',
    fabricName: 'Heavy Swiss Damask Silk with Golden Thread Yoke',
    fabricColorHex: '#14532D',
    fabricColorName: 'Forest Emerald & Copper',
    orderDate: '2026-08-22',
    deliveryDate: '2026-08-27', // Due today / Past due test
    trialDate: '2026-08-24',
    daysLeft: 0,
    status: 'Urgent',
    currentStage: 'first_fitting',
    totalAmountGHS: 7200,
    depositPaidGHS: 5000,
    balanceDueGHS: 2200,
    assignedArtisanId: 'worker-4',
    assignedArtisanName: 'David Gyasi',
    assignedArtisanRole: 'Bespoke Fitter & Structurist',
    isUrgent: true,
    urgentReason: 'Chieftaincy Coronation Ceremony in Lagos',
    measurementsSummary: 'Chest: 46.0", Agbada Span: 64.0", Length: 56.0"',
    itemsCount: 3
  },
  {
    id: 'ord-8924',
    orderNumber: 'ORD-8924',
    customerId: 'cust-4',
    customerName: 'Akosua Darko-Sarkodie',
    customerPhone: '+233 55 778 9900',
    garmentStyle: 'Modern Corset Mermaid Evening Gown',
    garmentCategory: 'Bridal & Corset',
    fabricName: 'Duchess Satin with Boned Illusion Bodice',
    fabricColorHex: '#831843',
    fabricColorName: 'Deep Wine Ruby',
    orderDate: '2026-08-24',
    deliveryDate: '2026-09-02',
    trialDate: '2026-08-30',
    daysLeft: 6,
    status: 'Upcoming',
    currentStage: 'cutting',
    totalAmountGHS: 5400,
    depositPaidGHS: 3500,
    balanceDueGHS: 1900,
    assignedArtisanId: 'worker-3',
    assignedArtisanName: 'Kojo Antwi',
    assignedArtisanRole: 'Master Fabric Cutter',
    isUrgent: false,
    measurementsSummary: 'Bust: 36.5", Waist: 27.0", Hip: 40.5"',
    itemsCount: 1
  },
  {
    id: 'ord-8925',
    orderNumber: 'ORD-8925',
    customerId: 'cust-5',
    customerName: 'Kofi Annan Jr.',
    customerPhone: '+233 24 333 4455',
    garmentStyle: 'Navy Double Breasted Blazer & Cream Trousers',
    garmentCategory: 'Suits & Tuxedos',
    fabricName: 'Dormeuil Tropical Wool Hopsack',
    fabricColorHex: '#1E3A8A',
    fabricColorName: 'Regatta Navy',
    orderDate: '2026-08-15',
    deliveryDate: '2026-08-26', // Yesterday -> Past Due
    trialDate: '2026-08-23',
    daysLeft: -1,
    status: 'Past Due',
    currentStage: 'finishing',
    totalAmountGHS: 4200,
    depositPaidGHS: 4200,
    balanceDueGHS: 0,
    assignedArtisanId: 'worker-6',
    assignedArtisanName: 'Emmanuel Ofori',
    assignedArtisanRole: 'Finishing & Buttonhole Master',
    isUrgent: false,
    measurementsSummary: 'Chest: 41.0", Waist: 34.0", Length: 30.5"',
    itemsCount: 2
  },
  {
    id: 'ord-8926',
    orderNumber: 'ORD-8926',
    customerId: 'cust-6',
    customerName: 'Nana Yaa Asantewaa Osei',
    customerPhone: '+233 27 654 3210',
    garmentStyle: 'Royal Bonwire Kente Fitted Kaba & Mermaid Slit',
    garmentCategory: 'Traditional Kaba & Slit',
    fabricName: 'Hand-woven Authentic 4-Ply Bonwire Silk Kente',
    fabricColorHex: '#EAB308',
    fabricColorName: 'Imperial Gold & Crimson',
    orderDate: '2026-08-10',
    deliveryDate: '2026-08-24',
    daysLeft: 0,
    status: 'Completed',
    currentStage: 'ready_for_pickup',
    totalAmountGHS: 8500,
    depositPaidGHS: 8500,
    balanceDueGHS: 0,
    assignedArtisanId: 'worker-7',
    assignedArtisanName: 'Grace Ansah',
    assignedArtisanRole: 'Atelier QA & Client Concierge',
    isUrgent: false,
    measurementsSummary: 'Bust: 42.0", Waist: 34.0", Hip: 46.0"',
    itemsCount: 2
  },
  {
    id: 'ord-8927',
    orderNumber: 'ORD-8927',
    customerId: 'cust-8',
    customerName: 'Lady Genevieve Dufie',
    customerPhone: '+233 50 998 8776',
    garmentStyle: 'Bespoke Silk Organza Embroidered Kaftan',
    garmentCategory: 'Agbada & Kaftan',
    fabricName: 'Pure Silk Organza with Metallic Threading',
    fabricColorHex: '#6D28D9',
    fabricColorName: 'Amethyst Purple',
    orderDate: '2026-08-12',
    deliveryDate: '2026-08-25',
    daysLeft: 0,
    status: 'Delivered',
    currentStage: 'ready_for_pickup',
    totalAmountGHS: 6200,
    depositPaidGHS: 6200,
    balanceDueGHS: 0,
    assignedArtisanId: 'worker-7',
    assignedArtisanName: 'Grace Ansah',
    assignedArtisanRole: 'Atelier QA & Client Concierge',
    isUrgent: false,
    measurementsSummary: 'Bust: 38.0", Waist: 29.0", Length: 58.5"',
    itemsCount: 1
  },
  {
    id: 'ord-8928',
    orderNumber: 'ORD-8928',
    customerId: 'cust-9',
    customerName: 'Marcus Sterling',
    customerPhone: '+44 7911 123456',
    garmentStyle: '3-Piece Wool & Cashmere Charcoal Business Suit',
    garmentCategory: 'Suits & Tuxedos',
    fabricName: 'Holland & Sherry 100% Cashmere Blend',
    fabricColorHex: '#334155',
    fabricColorName: 'Charcoal Slate',
    orderDate: '2026-08-16',
    deliveryDate: '2026-08-27',
    daysLeft: 0,
    status: 'In Transit',
    currentStage: 'ready_for_pickup',
    totalAmountGHS: 6900,
    depositPaidGHS: 6900,
    balanceDueGHS: 0,
    assignedArtisanId: 'worker-7',
    assignedArtisanName: 'Grace Ansah',
    assignedArtisanRole: 'Atelier QA & Client Concierge',
    isUrgent: false,
    measurementsSummary: 'Chest: 42.0", Waist: 35.0", Trouser: 42.0"',
    itemsCount: 3
  }
];

// ---------------------------------------------------------------------------
// SEED TASKS
// ---------------------------------------------------------------------------
export const SEED_TASKS: TailorTask[] = [
  {
    id: 'tsk-1',
    orderId: 'ord-8921',
    orderNumber: 'ORD-8921',
    customerName: 'Hon. Kwabena Mensah',
    garmentStyle: '3-Piece Tuxedo',
    stepName: 'Finishing & Buttonholes',
    assignedArtisanName: 'Emmanuel Ofori',
    assignedArtisanRole: 'Finishing Specialist',
    assignedArtisanAvatar: 'EO',
    dueDate: '2026-08-27',
    dueTime: '11:30',
    status: 'Due Today',
    completed: false,
    notes: 'Hand-sewn silk milanese buttonhole on left lapel.'
  },
  {
    id: 'tsk-2',
    orderId: 'ord-8923',
    orderNumber: 'ORD-8923',
    customerName: 'Chief Emmanuel Adebayo',
    garmentStyle: 'Royal Agbada 3-Piece',
    stepName: 'First Fitting Trial',
    assignedArtisanName: 'David Gyasi',
    assignedArtisanRole: 'Master Fitter',
    assignedArtisanAvatar: 'DG',
    dueDate: '2026-08-27',
    dueTime: '15:00',
    status: 'Due Today',
    completed: false,
    notes: 'VIP fitting in Private VIP Salon Room A.'
  },
  {
    id: 'tsk-3',
    orderId: 'ord-8922',
    orderNumber: 'ORD-8922',
    customerName: 'Dr. Serwaa Boateng',
    garmentStyle: 'Kaba & Mermaid Slit',
    stepName: 'Sleeve & Collar Assembly',
    assignedArtisanName: 'Abena Frimpong',
    assignedArtisanRole: 'Corsetiere',
    assignedArtisanAvatar: 'AF',
    dueDate: '2026-08-28',
    dueTime: '10:00',
    status: 'Due Tomorrow',
    completed: false,
    notes: 'Ensure French lace lining is double-stitched.'
  },
  {
    id: 'tsk-4',
    orderId: 'ord-8924',
    orderNumber: 'ORD-8924',
    customerName: 'Akosua Darko-Sarkodie',
    garmentStyle: 'Corset Mermaid Gown',
    stepName: 'Fabric Cutting',
    assignedArtisanName: 'Kojo Antwi',
    assignedArtisanRole: 'Pattern Cutter',
    assignedArtisanAvatar: 'KA',
    dueDate: '2026-08-29',
    dueTime: '16:00',
    status: 'Active',
    completed: false,
    notes: 'Bias cut on the mermaid flare panels.'
  },
  {
    id: 'tsk-5',
    orderId: 'ord-8925',
    orderNumber: 'ORD-8925',
    customerName: 'Kofi Annan Jr.',
    garmentStyle: 'Double Breasted Blazer',
    stepName: 'Steam Ironing & QC',
    assignedArtisanName: 'Emmanuel Ofori',
    assignedArtisanRole: 'Finishing Specialist',
    assignedArtisanAvatar: 'EO',
    dueDate: '2026-08-26',
    dueTime: '17:00',
    status: 'Delayed',
    completed: false,
    notes: 'Requires heavy wool damp press on shoulders.'
  },
  {
    id: 'tsk-6',
    orderId: 'ord-8926',
    orderNumber: 'ORD-8926',
    customerName: 'Nana Yaa Asantewaa Osei',
    garmentStyle: 'Bonwire Kente Gown',
    stepName: 'Embroidery & Handwork',
    assignedArtisanName: 'Abena Frimpong',
    assignedArtisanRole: 'Master Tailoress',
    assignedArtisanAvatar: 'AF',
    dueDate: '2026-08-24',
    dueTime: '14:00',
    status: 'Completed',
    completed: true,
    notes: 'Gold thread beading successfully verified.'
  }
];

// ---------------------------------------------------------------------------
// WORKERS DATA
// ---------------------------------------------------------------------------
export const SEED_WORKERS: WorkerProfile[] = [
  {
    id: 'worker-1',
    name: 'Samuel Acheampong',
    roleTitle: 'Master Tailor & Stylist',
    phone: '+233 24 100 0001',
    specialization: 'Client Style Consulting & Measurements',
    activeOrdersCount: 4,
    completedThisMonth: 19,
    pendingDuesGHS: 1450,
    paidThisMonthGHS: 4800,
    commissionRatePercent: 8,
    avatarColor: '#F59E0B'
  },
  {
    id: 'worker-2',
    name: 'Kofi Owusu',
    roleTitle: 'Lead Pattern Drafter',
    phone: '+233 24 100 0002',
    specialization: 'Savile Row Drafting & Corset Grading',
    activeOrdersCount: 5,
    completedThisMonth: 24,
    pendingDuesGHS: 1800,
    paidThisMonthGHS: 5200,
    commissionRatePercent: 10,
    avatarColor: '#3B82F6'
  },
  {
    id: 'worker-3',
    name: 'Kojo Antwi',
    roleTitle: 'Master Fabric Cutter',
    phone: '+233 24 100 0003',
    specialization: 'Precision Grainline Shearing & Velvet Cuts',
    activeOrdersCount: 6,
    completedThisMonth: 28,
    pendingDuesGHS: 2100,
    paidThisMonthGHS: 5600,
    commissionRatePercent: 9,
    avatarColor: '#10B981'
  },
  {
    id: 'worker-4',
    name: 'David Gyasi',
    roleTitle: 'Bespoke Fitter & Structurist',
    phone: '+233 24 100 0004',
    specialization: 'Anatomy Corrections & Shoulder Pads Balance',
    activeOrdersCount: 3,
    completedThisMonth: 16,
    pendingDuesGHS: 1200,
    paidThisMonthGHS: 4500,
    commissionRatePercent: 8,
    avatarColor: '#8B5CF6'
  },
  {
    id: 'worker-5',
    name: 'Abena Frimpong',
    roleTitle: 'Lead Coat & Corset Maker',
    phone: '+233 24 100 0005',
    specialization: 'Hand-sewn Canvas, Kaba & Boned Corsets',
    activeOrdersCount: 7,
    completedThisMonth: 22,
    pendingDuesGHS: 2750,
    paidThisMonthGHS: 6100,
    commissionRatePercent: 12,
    avatarColor: '#EC4899'
  },
  {
    id: 'worker-6',
    name: 'Emmanuel Ofori',
    roleTitle: 'Finishing & Buttonhole Master',
    phone: '+233 24 100 0006',
    specialization: 'Hand Milanese Buttonholes & Lining Pick Stitching',
    activeOrdersCount: 4,
    completedThisMonth: 26,
    pendingDuesGHS: 1600,
    paidThisMonthGHS: 4900,
    commissionRatePercent: 7,
    avatarColor: '#14B8A6'
  },
  {
    id: 'worker-7',
    name: 'Grace Ansah',
    roleTitle: 'Atelier QA & Client Concierge',
    phone: '+233 24 100 0007',
    specialization: 'Final Garment Steaming, Packaging & VIP Delivery',
    activeOrdersCount: 8,
    completedThisMonth: 35,
    pendingDuesGHS: 950,
    paidThisMonthGHS: 4200,
    commissionRatePercent: 5,
    avatarColor: '#6366F1'
  }
];

// ---------------------------------------------------------------------------
// CALENDAR DATA & HEATMAP (August / September 2026)
// ---------------------------------------------------------------------------
export interface CalendarDayData {
  dayNumber: number;
  dateStr: string; // "2026-08-01"
  orderCount: number;
  fittingsCount: number;
  deliveriesCount: number;
  trialsCount: number;
  urgentCount: number;
}

export const CALENDAR_HEATMAP_LEGEND = [
  { min: 0, max: 0, label: '0 Orders', colorBg: 'bg-slate-100 dark:bg-slate-800 text-slate-400', hex: '#F1F5F9' },
  { min: 1, max: 5, label: '1 - 5 Orders', colorBg: 'bg-emerald-100 text-emerald-800 border-emerald-300', hex: '#D1FAE5' },
  { min: 6, max: 10, label: '6 - 10 Orders', colorBg: 'bg-lime-200 text-lime-900 border-lime-400', hex: '#D9F99D' },
  { min: 11, max: 20, label: '11 - 20 Orders', colorBg: 'bg-yellow-200 text-yellow-900 border-yellow-400', hex: '#FEF08A' },
  { min: 21, max: 30, label: '21 - 30 Orders', colorBg: 'bg-amber-300 text-amber-950 border-amber-500', hex: '#FCD34D' },
  { min: 31, max: 50, label: '31 - 50 Orders', colorBg: 'bg-orange-400 text-white border-orange-600', hex: '#FB923C' },
  { min: 51, max: 999, label: '50+ Orders', colorBg: 'bg-rose-600 text-white border-rose-700 font-bold', hex: '#E11D48' }
];

export function getHeatmapStyle(count: number): { bgClass: string; hex: string; textColor: string } {
  if (count === 0) return { bgClass: 'bg-slate-100 text-slate-400', hex: '#F8FAFC', textColor: 'text-slate-400' };
  if (count <= 5) return { bgClass: 'bg-emerald-100 text-emerald-900 border border-emerald-300', hex: '#D1FAE5', textColor: 'text-emerald-900' };
  if (count <= 10) return { bgClass: 'bg-lime-200 text-lime-950 border border-lime-400', hex: '#D9F99D', textColor: 'text-lime-950' };
  if (count <= 20) return { bgClass: 'bg-yellow-200 text-yellow-950 border border-yellow-400', hex: '#FEF08A', textColor: 'text-yellow-950' };
  if (count <= 30) return { bgClass: 'bg-amber-300 text-amber-950 border border-amber-500', hex: '#FCD34D', textColor: 'text-amber-950' };
  if (count <= 50) return { bgClass: 'bg-orange-400 text-white border border-orange-600 font-bold', hex: '#FB923C', textColor: 'text-white' };
  return { bgClass: 'bg-rose-600 text-white border border-rose-700 font-bold animate-pulse', hex: '#E11D48', textColor: 'text-white' };
}

// ---------------------------------------------------------------------------
// INVENTORY DATA
// ---------------------------------------------------------------------------
export const SEED_INVENTORY: InventoryItem[] = [
  {
    id: 'inv-1',
    code: 'FAB-001',
    name: 'Scabal Super 150s Midnight Navy Wool',
    category: 'Fabric Roll',
    quantity: 45,
    unit: 'Meters',
    unitCostGHS: 650,
    sellingPriceGHS: 1200,
    reorderLevel: 15,
    supplierName: 'Scabal Textiles Ltd UK',
    fabricColorHex: '#0F172A'
  },
  {
    id: 'inv-2',
    code: 'FAB-002',
    name: 'Vlisco Authentic Super-Wax Hollandais',
    category: 'Fabric Roll',
    quantity: 60,
    unit: 'Yards',
    unitCostGHS: 420,
    sellingPriceGHS: 750,
    reorderLevel: 20,
    supplierName: 'Vlisco Official Accra Depot',
    fabricColorHex: '#B45309'
  },
  {
    id: 'inv-3',
    code: 'NOT-101',
    name: 'Natural Buffalo Horn Buttons (28L / 32L)',
    category: 'Notions & Buttons',
    quantity: 350,
    unit: 'Pcs',
    unitCostGHS: 12,
    sellingPriceGHS: 25,
    reorderLevel: 100,
    supplierName: 'Savile Row Trimmings Co.'
  },
  {
    id: 'inv-4',
    code: 'LIN-201',
    name: 'Bemberg Cupro Jacquard Lining (Gold Paisley)',
    category: 'Linings & Interfacing',
    quantity: 85,
    unit: 'Meters',
    unitCostGHS: 85,
    sellingPriceGHS: 160,
    reorderLevel: 25,
    supplierName: 'Asahi Kasei Textiles',
    fabricColorHex: '#EAB308'
  },
  {
    id: 'inv-5',
    code: 'TH-301',
    name: 'Gutermann Mara 70 Heavy Duty Polyester Thread (Navy)',
    category: 'Threads',
    quantity: 40,
    unit: 'Spools',
    unitCostGHS: 45,
    sellingPriceGHS: 75,
    reorderLevel: 12,
    supplierName: 'Gutermann Germany'
  },
  {
    id: 'inv-6',
    code: 'RDY-401',
    name: 'Readymade Minimalist Kaftan Set (Ivory White)',
    category: 'Readymade Garment',
    quantity: 12,
    unit: 'Sets',
    unitCostGHS: 800,
    sellingPriceGHS: 1650,
    reorderLevel: 5,
    supplierName: 'In-House Studio Production',
    fabricColorHex: '#F8FAFC'
  }
];

// ---------------------------------------------------------------------------
// SHOP EXPENSES
// ---------------------------------------------------------------------------
export const SEED_EXPENSES: ShopExpense[] = [
  {
    id: 'exp-1',
    title: 'Workshop Rent (Savile Row Accra Atelier)',
    category: 'Shop Level',
    amountGHS: 12500,
    date: '2026-08-01',
    recordedBy: 'Eugene S. (Owner)',
    paymentMethod: 'Bank Transfer',
    receiptNote: 'August 2026 Commercial Studio Rent'
  },
  {
    id: 'exp-2',
    title: 'Backup Generator Diesel Fuel (200L)',
    category: 'Utility & Rent',
    amountGHS: 3100,
    date: '2026-08-14',
    recordedBy: 'Grace Ansah',
    paymentMethod: 'Mobile Money (MTN MoMo)',
    receiptNote: 'Shell Airport City fuel purchase'
  },
  {
    id: 'exp-3',
    title: 'Bulk Scabal & Vlisco Material Restock',
    category: 'Item Level',
    amountGHS: 24600,
    date: '2026-08-16',
    recordedBy: 'Eugene S.',
    paymentMethod: 'Bank Transfer',
    receiptNote: 'Batch import from Scabal UK & Vlisco'
  },
  {
    id: 'exp-4',
    title: 'Juki Industrial Sewing Machine Servicing & Oil',
    category: 'Equipment',
    amountGHS: 1450,
    date: '2026-08-20',
    recordedBy: 'Kojo Antwi',
    paymentMethod: 'Cash',
    receiptNote: 'Servicing 6 industrial stitchers + new rotary blades'
  },
  {
    id: 'exp-5',
    title: 'Artisan Mid-Month Commission Advance',
    category: 'Artisan Payout',
    amountGHS: 8500,
    date: '2026-08-15',
    recordedBy: 'Eugene S.',
    paymentMethod: 'Mobile Money (MTN MoMo)',
    receiptNote: 'Direct MoMo disbursements to all 7 atelier artisans'
  }
];

// ---------------------------------------------------------------------------
// LOOKBOOK / GALLERY FOLDERS
// ---------------------------------------------------------------------------
export const SEED_GALLERY_FOLDERS: LookbookFolder[] = [
  {
    id: 'gal-1',
    name: 'Ghanaian Kaba & Slit Collection',
    itemCount: 42,
    coverImage: 'https://images.unsplash.com/photo-1590736704728-f4730bb30770?auto=format&fit=crop&w=600&q=80',
    description: 'Modern corseted peplums, mermaid slits, hand-beaded lace collars and Bonwire Kente combinations.'
  },
  {
    id: 'gal-2',
    name: 'Royal Agbada & Kaftan Luxury',
    itemCount: 38,
    coverImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
    description: '3-Piece grand Agbada robes with metallic geometric embroidery, matched cap and Senator trousers.'
  },
  {
    id: 'gal-3',
    name: 'Savile Row Bespoke Suits & Tuxedos',
    itemCount: 56,
    coverImage: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&q=80',
    description: 'Double-breasted navy blazers, 3-piece peak lapel dinner jackets, and English wool executive suits.'
  },
  {
    id: 'gal-4',
    name: 'Bridal Couture & Corset Gowns',
    itemCount: 29,
    coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
    description: 'Illusion mesh bodices, internal steel boning, cathedral trains, and hand-embroidered pearl beadwork.'
  },
  {
    id: 'gal-5',
    name: 'Saree Blouses & Fusion Haute Couture',
    itemCount: 21,
    coverImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
    description: 'Princess cut blouses, high-neck embellished yokes, and Afro-Asian silk fusion silhouettes.'
  }
];

// ---------------------------------------------------------------------------
// STORES
// ---------------------------------------------------------------------------
export const SEED_STORES: TailorStore[] = [
  {
    id: 'store-1',
    name: 'Savile Row Accra Atelier (HQ)',
    code: 'ACC-HQ-01',
    location: 'Airport Residential / Nkonya Enclave, Accra',
    phone: '+233 24 555 1000',
    isPrimary: true,
    ordersCount: 38,
    activeStaffCount: 7
  },
  {
    id: 'store-2',
    name: 'Savile Row Kumasi Prestige Studio',
    code: 'KMS-02',
    location: 'Ahodwo Roundabout, Kumasi',
    phone: '+233 24 555 2000',
    isPrimary: false,
    ordersCount: 14,
    activeStaffCount: 4
  },
  {
    id: 'store-3',
    name: 'SirEugene Nkonya Wurupong Studio',
    code: 'NKW-03',
    location: 'Main High Street, Nkonya Wurupong, Volta Region',
    phone: '+233 20 555 3000',
    isPrimary: false,
    ordersCount: 9,
    activeStaffCount: 3
  }
];
