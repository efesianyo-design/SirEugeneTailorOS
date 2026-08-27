/**
 * TailorOS - Dynamic Garment & Measurement Data & Engine
 * Supports custom bespoke templates (Kaba & Slit, Agbada, Kaftan, Tuxedo, Corset),
 * dynamic measurement fields, fractions-to-metric conversions, and workshop presets.
 */

export interface MeasurementFieldDef {
  id: string;
  key: string;
  label: string;
  category: 'upper_body' | 'lower_body' | 'traditional' | 'specialized';
  description: string;
  defaultUnit: 'inch' | 'cm';
  minValInches: number;
  maxValInches: number;
  stepInches: number;
  anatomicalGuide: string;
  bodyRegion: 'head_neck' | 'chest_bust' | 'waist_stomach' | 'hips_crotch' | 'arms_shoulders' | 'legs_length' | 'traditional_sweep';
  isCustom?: boolean;
}

export interface GarmentTemplate {
  id: string;
  name: string;
  category: 'African Traditional' | 'Western Formal' | 'Couture & Gowns' | 'Casual & Lounge' | 'Custom';
  description: string;
  iconName: string;
  gender: 'male' | 'female' | 'unisex';
  fieldIds: string[]; // List of measurement field IDs in measurement order
  cuttingNotes?: string;
  isSystem?: boolean;
}

export interface CustomerMeasurementSession {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerGender: string;
  templateId: string;
  templateName: string;
  unit: 'inch' | 'cm';
  takenBy: string;
  date: string;
  notes: string;
  values: Record<string, number>; // Stored in decimal inches as standard baseline
  customFields: MeasurementFieldDef[]; // One-off fields added during the session
}

// Master Catalog of Anatomical & Traditional Measurement Points
export const MASTER_MEASUREMENT_FIELDS: MeasurementFieldDef[] = [
  // Upper Body / Chest
  {
    id: 'f_neck',
    key: 'neck',
    label: 'Neck Circumference',
    category: 'upper_body',
    description: 'Circumference around the base of the neck, with 1 finger inside the tape.',
    defaultUnit: 'inch',
    minValInches: 12,
    maxValInches: 24,
    stepInches: 0.25,
    anatomicalGuide: 'Place tape at collar bone juncture, keep tape level.',
    bodyRegion: 'head_neck',
  },
  {
    id: 'f_chest_full',
    key: 'chest_full',
    label: 'Full Chest / Bust',
    category: 'upper_body',
    description: 'Measured horizontally around the fullest part of the chest/bust under arms.',
    defaultUnit: 'inch',
    minValInches: 26,
    maxValInches: 65,
    stepInches: 0.25,
    anatomicalGuide: 'Keep tape snug across shoulder blades and across the fullest bust/pec point.',
    bodyRegion: 'chest_bust',
  },
  {
    id: 'f_overbust',
    key: 'overbust',
    label: 'Overbust / Upper Chest',
    category: 'upper_body',
    description: 'Measured directly above the bust line under armpits across the chest plate.',
    defaultUnit: 'inch',
    minValInches: 26,
    maxValInches: 60,
    stepInches: 0.25,
    anatomicalGuide: 'Tape passes high under arms and straight across upper chest.',
    bodyRegion: 'chest_bust',
  },
  {
    id: 'f_underbust',
    key: 'underbust',
    label: 'Underbust Circumference',
    category: 'upper_body',
    description: 'Directly beneath the bust crease. Essential for Kaba, corset, and bra fits.',
    defaultUnit: 'inch',
    minValInches: 22,
    maxValInches: 55,
    stepInches: 0.25,
    anatomicalGuide: 'Firm horizontal fit right under the breast fold.',
    bodyRegion: 'chest_bust',
  },
  {
    id: 'f_apex_to_apex',
    key: 'apex_to_apex',
    label: 'Apex to Apex (Bust Span)',
    category: 'upper_body',
    description: 'Distance between left and right bust points (nipple to nipple). Crucial for darts.',
    defaultUnit: 'inch',
    minValInches: 5,
    maxValInches: 12,
    stepInches: 0.25,
    anatomicalGuide: 'Measure point-to-point across highest bust mounds.',
    bodyRegion: 'chest_bust',
  },
  {
    id: 'f_shoulder_to_apex',
    key: 'shoulder_to_apex',
    label: 'Shoulder to Apex (Bust Point)',
    category: 'upper_body',
    description: 'From high shoulder neck point straight down to the apex/bust point.',
    defaultUnit: 'inch',
    minValInches: 8,
    maxValInches: 18,
    stepInches: 0.25,
    anatomicalGuide: 'From base of neck intersection straight vertically down to nipple.',
    bodyRegion: 'chest_bust',
  },
  {
    id: 'f_shoulder_to_underbust',
    key: 'shoulder_to_underbust',
    label: 'Shoulder to Underbust',
    category: 'upper_body',
    description: 'From shoulder neck point over the bust peak down to underbust band.',
    defaultUnit: 'inch',
    minValInches: 11,
    maxValInches: 22,
    stepInches: 0.25,
    anatomicalGuide: 'Follows curve of bust to underbust root.',
    bodyRegion: 'chest_bust',
  },
  {
    id: 'f_shoulder_width',
    key: 'shoulder_width',
    label: 'Shoulder Width (Cross Shoulder)',
    category: 'upper_body',
    description: 'Across the back from left acromion shoulder bone to right acromion.',
    defaultUnit: 'inch',
    minValInches: 13,
    maxValInches: 26,
    stepInches: 0.25,
    anatomicalGuide: 'Curve tape slightly along natural upper back neck base curve.',
    bodyRegion: 'arms_shoulders',
  },
  {
    id: 'f_cross_back',
    key: 'cross_back',
    label: 'Cross Back (Armhole to Armhole)',
    category: 'upper_body',
    description: 'Across mid-back between armhole crease lines.',
    defaultUnit: 'inch',
    minValInches: 12,
    maxValInches: 24,
    stepInches: 0.25,
    anatomicalGuide: 'Measure 4 inches down from back neck bone horizontally.',
    bodyRegion: 'arms_shoulders',
  },
  {
    id: 'f_sleeve_length',
    key: 'sleeve_length',
    label: 'Sleeve Length (Full)',
    category: 'upper_body',
    description: 'From outer shoulder bone over slightly bent elbow to wrist bone.',
    defaultUnit: 'inch',
    minValInches: 18,
    maxValInches: 32,
    stepInches: 0.25,
    anatomicalGuide: 'Arm slightly bent at 90 degrees or natural rest.',
    bodyRegion: 'arms_shoulders',
  },
  {
    id: 'f_short_sleeve_length',
    key: 'short_sleeve_length',
    label: 'Short Sleeve Length',
    category: 'upper_body',
    description: 'From shoulder bone to desired short sleeve hem level.',
    defaultUnit: 'inch',
    minValInches: 6,
    maxValInches: 16,
    stepInches: 0.25,
    anatomicalGuide: 'Measure down along outer arm to client-preferred bicep drop.',
    bodyRegion: 'arms_shoulders',
  },
  {
    id: 'f_bicep',
    key: 'bicep',
    label: 'Bicep Circumference (Muscle)',
    category: 'upper_body',
    description: 'Around the fullest part of the upper arm with arm relaxed.',
    defaultUnit: 'inch',
    minValInches: 9,
    maxValInches: 24,
    stepInches: 0.25,
    anatomicalGuide: 'Wrap tape horizontally around upper arm mid-girth.',
    bodyRegion: 'arms_shoulders',
  },
  {
    id: 'f_wrist',
    key: 'wrist',
    label: 'Wrist Circumference',
    category: 'upper_body',
    description: 'Circumference around the prominent wrist bone.',
    defaultUnit: 'inch',
    minValInches: 5.5,
    maxValInches: 11,
    stepInches: 0.125,
    anatomicalGuide: 'Just above hand joint with room for cufflinks or button ease.',
    bodyRegion: 'arms_shoulders',
  },
  {
    id: 'f_blouse_kaba_length',
    key: 'blouse_kaba_length',
    label: 'Blouse / Kaba Length',
    category: 'traditional',
    description: 'From shoulder neck line over bust down to desired blouse peplum hem.',
    defaultUnit: 'inch',
    minValInches: 18,
    maxValInches: 32,
    stepInches: 0.5,
    anatomicalGuide: 'Measure over bust to high or low hip depending on peplum design.',
    bodyRegion: 'waist_stomach',
  },
  {
    id: 'f_jacket_length',
    key: 'jacket_length',
    label: 'Front Jacket / Kaftan Length',
    category: 'upper_body',
    description: 'From neck base beside collar down to thumb knuckle or desired hem.',
    defaultUnit: 'inch',
    minValInches: 24,
    maxValInches: 48,
    stepInches: 0.5,
    anatomicalGuide: 'Standard suit jacket stops at mid-thumb; Kaftan extends past knee.',
    bodyRegion: 'waist_stomach',
  },
  {
    id: 'f_vest_length',
    key: 'vest_length',
    label: 'Waistcoat / Vest Length',
    category: 'upper_body',
    description: 'From shoulder neck seam over chest down 1 inch below trouser waistband.',
    defaultUnit: 'inch',
    minValInches: 20,
    maxValInches: 30,
    stepInches: 0.25,
    anatomicalGuide: 'Must cover trouser waistband fully with zero shirt peek.',
    bodyRegion: 'waist_stomach',
  },

  // Mid & Lower Body
  {
    id: 'f_stomach_waist',
    key: 'stomach_waist',
    label: 'Natural Waist / Stomach',
    category: 'upper_body',
    description: 'At narrowest torso point or over the fullest navel belly contour.',
    defaultUnit: 'inch',
    minValInches: 22,
    maxValInches: 65,
    stepInches: 0.25,
    anatomicalGuide: 'Measure over navel with client in normal breathing posture.',
    bodyRegion: 'waist_stomach',
  },
  {
    id: 'f_trouser_waist',
    key: 'trouser_waist',
    label: 'Trouser / Skirt Waistband',
    category: 'lower_body',
    description: 'Where client actually wears their trousers or skirt waist.',
    defaultUnit: 'inch',
    minValInches: 22,
    maxValInches: 62,
    stepInches: 0.25,
    anatomicalGuide: 'Wrap tape snugly where trouser waistband will sit.',
    bodyRegion: 'waist_stomach',
  },
  {
    id: 'f_hip_seat',
    key: 'hip_seat',
    label: 'Hip / Full Seat Circumference',
    category: 'lower_body',
    description: 'Horizontally around the widest part of the buttocks/hips.',
    defaultUnit: 'inch',
    minValInches: 28,
    maxValInches: 70,
    stepInches: 0.25,
    anatomicalGuide: 'Stand client with feet together; measure around maximum seat curve.',
    bodyRegion: 'hips_crotch',
  },
  {
    id: 'f_high_hip',
    key: 'high_hip',
    label: 'High Hip (Iliac Crest)',
    category: 'lower_body',
    description: 'Around top of hip bones approx 3-4" below waist.',
    defaultUnit: 'inch',
    minValInches: 26,
    maxValInches: 64,
    stepInches: 0.25,
    anatomicalGuide: 'Essential for pencil skirts, fitted dresses, and corsetry.',
    bodyRegion: 'hips_crotch',
  },
  {
    id: 'f_crotch_depth',
    key: 'crotch_depth',
    label: 'Crotch Depth / Rise (U-Rise)',
    category: 'lower_body',
    description: 'Seated on hard chair: waist to chair surface; or full U-rise front to back.',
    defaultUnit: 'inch',
    minValInches: 8.5,
    maxValInches: 16.5,
    stepInches: 0.25,
    anatomicalGuide: 'Client sits upright on flat bench; measure waist to bench surface.',
    bodyRegion: 'hips_crotch',
  },
  {
    id: 'f_trouser_outseam',
    key: 'trouser_outseam',
    label: 'Trouser Outseam (Full Length)',
    category: 'lower_body',
    description: 'From top of trouser waistband along outside leg to shoe heel/sole.',
    defaultUnit: 'inch',
    minValInches: 30,
    maxValInches: 52,
    stepInches: 0.5,
    anatomicalGuide: 'Measure down side of hip straight to floor with shoes on.',
    bodyRegion: 'legs_length',
  },
  {
    id: 'f_trouser_inseam',
    key: 'trouser_inseam',
    label: 'Trouser Inseam',
    category: 'lower_body',
    description: 'From crotch fork down inside leg seam to desired shoe break.',
    defaultUnit: 'inch',
    minValInches: 24,
    maxValInches: 40,
    stepInches: 0.25,
    anatomicalGuide: 'Snug against crotch apex straight down inner leg.',
    bodyRegion: 'legs_length',
  },
  {
    id: 'f_thigh_lap',
    key: 'thigh_lap',
    label: 'Thigh / Lap Circumference',
    category: 'lower_body',
    description: 'Around the widest part of the upper thigh 1 inch below crotch.',
    defaultUnit: 'inch',
    minValInches: 16,
    maxValInches: 38,
    stepInches: 0.25,
    anatomicalGuide: 'Horizontally around top of leg under crotch level.',
    bodyRegion: 'legs_length',
  },
  {
    id: 'f_knee',
    key: 'knee',
    label: 'Knee Circumference',
    category: 'lower_body',
    description: 'Around the center of the knee cap with leg relaxed.',
    defaultUnit: 'inch',
    minValInches: 12,
    maxValInches: 26,
    stepInches: 0.25,
    anatomicalGuide: 'Wrap around mid-knee joint.',
    bodyRegion: 'legs_length',
  },
  {
    id: 'f_trouser_bottom_width',
    key: 'trouser_bottom_width',
    label: 'Trouser Bottom / Cuff Width',
    category: 'lower_body',
    description: 'Total flat or round circumference at the ankle hem opening.',
    defaultUnit: 'inch',
    minValInches: 12,
    maxValInches: 24,
    stepInches: 0.25,
    anatomicalGuide: 'Determines slim taper (14-15"), classic (16-17"), or bootcut (18"+).',
    bodyRegion: 'legs_length',
  },

  // Traditional & Grand Garments
  {
    id: 'f_slit_skirt_length',
    key: 'slit_skirt_length',
    label: 'Slit / Skirt Length',
    category: 'traditional',
    description: 'From skirt waistband over hips down to floor / ankle bone.',
    defaultUnit: 'inch',
    minValInches: 32,
    maxValInches: 50,
    stepInches: 0.5,
    anatomicalGuide: 'Traditional Ghanaian Slit length usually brushes top of footwear.',
    bodyRegion: 'legs_length',
  },
  {
    id: 'f_slit_sweep',
    key: 'slit_sweep',
    label: 'Slit / Skirt Bottom Sweep',
    category: 'traditional',
    description: 'Total hem circumference of the skirt / slit for walking ease.',
    defaultUnit: 'inch',
    minValInches: 34,
    maxValInches: 80,
    stepInches: 1.0,
    anatomicalGuide: 'Allows adequate stride clearance (includes overlap or pleats).',
    bodyRegion: 'traditional_sweep',
  },
  {
    id: 'f_agbada_wingspan',
    key: 'agbada_wingspan',
    label: 'Agbada Wingspan (Wrist-to-Wrist)',
    category: 'traditional',
    description: 'Total span from left wrist across outstretched shoulders to right wrist.',
    defaultUnit: 'inch',
    minValInches: 48,
    maxValInches: 76,
    stepInches: 1.0,
    anatomicalGuide: 'Client holds arms horizontally spread; measure wrist bone to wrist bone.',
    bodyRegion: 'traditional_sweep',
  },
  {
    id: 'f_agbada_full_length',
    key: 'agbada_full_length',
    label: 'Agbada Grand Outer Robe Length',
    category: 'traditional',
    description: 'From shoulder base down to mid-calf or ankle bone.',
    defaultUnit: 'inch',
    minValInches: 44,
    maxValInches: 64,
    stepInches: 1.0,
    anatomicalGuide: 'Outer grand regalia drape length.',
    bodyRegion: 'traditional_sweep',
  },
  {
    id: 'f_kaftan_inner_length',
    key: 'kaftan_inner_length',
    label: 'Inner Kaftan Top Length',
    category: 'traditional',
    description: 'From shoulder seam down to mid-thigh or knee.',
    defaultUnit: 'inch',
    minValInches: 32,
    maxValInches: 46,
    stepInches: 0.5,
    anatomicalGuide: 'Base tunic worn underneath grand Agbada robe.',
    bodyRegion: 'waist_stomach',
  },
  {
    id: 'f_waist_to_floor',
    key: 'waist_to_floor',
    label: 'Waist to Floor (Gown / Train)',
    category: 'specialized',
    description: 'From natural waist directly down to floor with heels on.',
    defaultUnit: 'inch',
    minValInches: 36,
    maxValInches: 62,
    stepInches: 0.5,
    anatomicalGuide: 'Crucial for ballgowns, mermaid bridal silhouettes, and evening wear.',
    bodyRegion: 'legs_length',
  },
  {
    id: 'f_train_length',
    key: 'train_length',
    label: 'Gown Train Extension',
    category: 'specialized',
    description: 'Additional length of fabric extending past the floor at the back.',
    defaultUnit: 'inch',
    minValInches: 0,
    maxValInches: 72,
    stepInches: 2.0,
    anatomicalGuide: 'Measured from hemline touching floor out to tip of trailing train.',
    bodyRegion: 'traditional_sweep',
  },
];

// Pre-Configured Bespoke Garment Templates
export const DEFAULT_GARMENT_TEMPLATES: GarmentTemplate[] = [
  {
    id: 'tmpl_kaba_slit',
    name: 'Ghanaian Kaba & Slit (2-Piece Traditional)',
    category: 'African Traditional',
    gender: 'female',
    description: 'Classic West African haute couture. Structured fitted blouse (Kaba) with peplum and long wrapped or zip slit skirt.',
    iconName: 'Sparkles',
    isSystem: true,
    cuttingNotes: 'Requires tight apex-to-apex dart placement and precise underbust band curvature. Add 1.5" ease to hip for slit walking overlap.',
    fieldIds: [
      'f_overbust',
      'f_chest_full',
      'f_underbust',
      'f_apex_to_apex',
      'f_shoulder_to_apex',
      'f_shoulder_to_underbust',
      'f_shoulder_width',
      'f_sleeve_length',
      'f_bicep',
      'f_blouse_kaba_length',
      'f_trouser_waist',
      'f_high_hip',
      'f_hip_seat',
      'f_slit_skirt_length',
      'f_slit_sweep',
    ],
  },
  {
    id: 'tmpl_agbada_3pc',
    name: 'Agbada Grand Regalia (3-Piece Complete)',
    category: 'African Traditional',
    gender: 'male',
    description: 'Prestigious ceremonial 3-piece: Grand Outer Robe (Awosoke), Inner Long Tunic (Awotele), and Tailored Trousers (Sokoto).',
    iconName: 'Crown',
    isSystem: true,
    cuttingNotes: 'Agbada wingspan requires precise wrist-to-wrist measurement. Ensure generous inner kaftan bicep ease for arm mobility.',
    fieldIds: [
      'f_agbada_wingspan',
      'f_agbada_full_length',
      'f_neck',
      'f_chest_full',
      'f_shoulder_width',
      'f_sleeve_length',
      'f_bicep',
      'f_kaftan_inner_length',
      'f_trouser_waist',
      'f_hip_seat',
      'f_crotch_depth',
      'f_thigh_lap',
      'f_trouser_outseam',
      'f_trouser_bottom_width',
    ],
  },
  {
    id: 'tmpl_senator_kaftan',
    name: 'Senator Kaftan & Tailored Pants',
    category: 'African Traditional',
    gender: 'male',
    description: 'Modern West African formalwear featuring long tailored band-collar tunic with concealed placket and matching trousers.',
    iconName: 'Shirt',
    isSystem: true,
    cuttingNotes: 'Cut with 2.5" chest ease. Sleeve length stops right at the wrist bone for clean wristwatch presentation.',
    fieldIds: [
      'f_neck',
      'f_chest_full',
      'f_shoulder_width',
      'f_sleeve_length',
      'f_short_sleeve_length',
      'f_bicep',
      'f_wrist',
      'f_jacket_length',
      'f_trouser_waist',
      'f_hip_seat',
      'f_crotch_depth',
      'f_thigh_lap',
      'f_trouser_outseam',
      'f_trouser_bottom_width',
    ],
  },
  {
    id: 'tmpl_tuxedo_3pc',
    name: 'Bespoke 3-Piece Tuxedo / Lounge Suit',
    category: 'Western Formal',
    gender: 'male',
    description: 'Savile Row full bespoke suit: Canvas Peak/Shawl Jacket, Silk-Trimmed Waistcoat, and High-Rise Dress Trousers.',
    iconName: 'Briefcase',
    isSystem: true,
    cuttingNotes: 'Floating horsehair canvas requires natural waist and front/back balance. Measure crotch rise seated for perfect drape.',
    fieldIds: [
      'f_neck',
      'f_chest_full',
      'f_stomach_waist',
      'f_shoulder_width',
      'f_cross_back',
      'f_sleeve_length',
      'f_bicep',
      'f_wrist',
      'f_jacket_length',
      'f_vest_length',
      'f_trouser_waist',
      'f_hip_seat',
      'f_crotch_depth',
      'f_trouser_outseam',
      'f_trouser_inseam',
      'f_thigh_lap',
      'f_knee',
      'f_trouser_bottom_width',
    ],
  },
  {
    id: 'tmpl_corset_ballgown',
    name: 'Couture Corset & Mermaid Evening Gown',
    category: 'Couture & Gowns',
    gender: 'female',
    description: 'Internal boned corset structure with body-contouring hips, flare skirt, and optional trailing red-carpet train.',
    iconName: 'Flame',
    isSystem: true,
    cuttingNotes: 'Negative 1.5" reduction on natural waist for boning reduction. Exact apex-to-apex distance is critical for cup placement.',
    fieldIds: [
      'f_overbust',
      'f_chest_full',
      'f_underbust',
      'f_apex_to_apex',
      'f_shoulder_to_apex',
      'f_shoulder_to_underbust',
      'f_stomach_waist',
      'f_high_hip',
      'f_hip_seat',
      'f_waist_to_floor',
      'f_train_length',
    ],
  },
  {
    id: 'tmpl_safari_suit',
    name: 'Savannah Safari Shirt-Jacket & Chinos',
    category: 'Casual & Lounge',
    gender: 'unisex',
    description: 'Belted safari jacket with 4 pleated bellow cargo pockets and relaxed tailored flat-front chinos.',
    iconName: 'Compass',
    isSystem: true,
    cuttingNotes: 'Add 3" ease for chest bellows pockets and shoulder pleats.',
    fieldIds: [
      'f_neck',
      'f_chest_full',
      'f_shoulder_width',
      'f_short_sleeve_length',
      'f_bicep',
      'f_jacket_length',
      'f_trouser_waist',
      'f_hip_seat',
      'f_thigh_lap',
      'f_trouser_outseam',
      'f_trouser_bottom_width',
    ],
  },
];

// Sample Initial Customer Measurement Sessions
export const INITIAL_MEASUREMENT_SESSIONS: CustomerMeasurementSession[] = [
  {
    id: 'sess_kwame_agbada',
    customerId: 'cust-9921-kwame',
    customerName: 'Kwame Mensah-Bonsu',
    customerPhone: '+233 50 123 4567',
    customerGender: 'male',
    templateId: 'tmpl_agbada_3pc',
    templateName: 'Agbada Grand Regalia (3-Piece Complete)',
    unit: 'inch',
    takenBy: 'Master Cutter Kofi Asante',
    date: '2026-08-26',
    notes: 'Diplomatic Gala commission. Grand royal sweep requested. Athletic broad shoulders.',
    values: {
      agbada_wingspan: 66.5,
      agbada_full_length: 56.0,
      neck: 17.0,
      chest_full: 43.5,
      shoulder_width: 19.5,
      sleeve_length: 26.0,
      bicep: 15.5,
      kaftan_inner_length: 39.0,
      trouser_waist: 35.0,
      hip_seat: 42.5,
      crotch_depth: 11.5,
      thigh_lap: 25.5,
      trouser_outseam: 42.5,
      trouser_bottom_width: 15.5,
    },
    customFields: [
      {
        id: 'cust_f_wrist_gold_slit',
        key: 'cufflink_wrist_clearance',
        label: 'Gold Cufflink Slit Clearance',
        category: 'traditional',
        description: 'Extra ease for heavy Ghanaian gold ceremonial cufflinks',
        defaultUnit: 'inch',
        minValInches: 6,
        maxValInches: 12,
        stepInches: 0.25,
        anatomicalGuide: 'Measure wrist circumference with cufflink sample in place',
        bodyRegion: 'arms_shoulders',
        isCustom: true,
      },
    ],
  },
  {
    id: 'sess_efua_kaba',
    customerId: 'cust-3312-efua',
    customerName: 'Hon. Efua Sutherland-Addy',
    customerPhone: '+233 20 888 4421',
    customerGender: 'female',
    templateId: 'tmpl_kaba_slit',
    templateName: 'Ghanaian Kaba & Slit (2-Piece Traditional)',
    unit: 'inch',
    takenBy: 'Senior Couturiere Mary Osei',
    date: '2026-08-25',
    notes: 'State Banquet. Authentic Vlisco Super Wax with corset inner backing.',
    values: {
      overbust: 38.0,
      chest_full: 40.5,
      underbust: 33.5,
      apex_to_apex: 8.25,
      shoulder_to_apex: 11.5,
      shoulder_to_underbust: 15.25,
      shoulder_width: 16.5,
      sleeve_length: 19.5,
      bicep: 14.0,
      blouse_kaba_length: 24.5,
      trouser_waist: 32.0,
      high_hip: 39.0,
      hip_seat: 43.5,
      slit_skirt_length: 41.5,
      slit_sweep: 44.0,
    },
    customFields: [],
  },
];

// ============================================================================
// FRACTIONAL & UNIT CONVERSION UTILITIES
// ============================================================================

/**
 * Converts decimal inches to standard atelier fractional representation (e.g. 34.5 -> "34 1/2\"", 42.75 -> "42 3/4\"")
 */
export function formatFractionalInches(val: number): string {
  if (val === undefined || val === null || isNaN(val)) return '0"';
  
  const whole = Math.floor(val);
  const remainder = val - whole;
  
  // Snap remainder to nearest 1/8th inch
  const eighths = Math.round(remainder * 8);
  
  if (eighths === 0) {
    return `${whole}"`;
  }
  if (eighths === 8) {
    return `${whole + 1}"`;
  }
  
  // Simplify fraction
  let num = eighths;
  let den = 8;
  
  if (num % 4 === 0) {
    num /= 4;
    den /= 4;
  } else if (num % 2 === 0) {
    num /= 2;
    den /= 2;
  }
  
  if (whole === 0) {
    return `${num}/${den}"`;
  }
  
  return `${whole} ${num}/${den}"`;
}

/**
 * Converts decimal inches to centimeters (1 inch = 2.54 cm)
 */
export function inchesToCm(valInInches: number): number {
  if (!valInInches || isNaN(valInInches)) return 0;
  return Number((valInInches * 2.54).toFixed(1));
}

/**
 * Converts centimeters to decimal inches (1 cm = 0.393701 inches)
 */
export function cmToInches(valInCm: number): number {
  if (!valInCm || isNaN(valInCm)) return 0;
  return Number((valInCm / 2.54).toFixed(3));
}

/**
 * Formats value depending on current global unit ('inch' | 'cm')
 */
export function formatDisplayMeasurement(valInInches: number, unit: 'inch' | 'cm'): string {
  if (unit === 'cm') {
    return `${inchesToCm(valInInches)} cm`;
  }
  return formatFractionalInches(valInInches);
}
