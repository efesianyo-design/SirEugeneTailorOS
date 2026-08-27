/**
 * TailorOS - Digital Contract & Measurement Sign-Off Data & Types
 * Defines sample bespoke commissions, shop policies, measurement sets, and PostgreSQL audit schemas.
 */

export interface BespokeContractOrder {
  id: string;
  orderNumber: string;
  shopId: string;
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  shopEmail: string;
  customer: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
    address: string;
    gender: string;
    clientSince: string;
  };
  garment: {
    type: string;
    category: string;
    fabric: {
      name: string;
      code: string;
      mill: string;
      color: string;
      composition: string;
      yardage: string;
    };
    stylingSpecs: {
      lapel: string;
      vents: string;
      buttons: string;
      pockets: string;
      lining: string;
      monogram?: string;
      cuffStyle: string;
      trouserCut: string;
      specialInstructions: string;
    };
  };
  measurements: {
    unit: 'inch' | 'cm';
    recordedDate: string;
    takenBy: string;
    values: Record<string, number>;
  };
  schedule: {
    orderDate: string;
    firstTrialDate: string;
    secondFittingDate?: string;
    finalDeliveryDate: string;
  };
  financials: {
    currency: string;
    symbol: string;
    totalAmount: number;
    depositPaid: number;
    balanceDue: number; // Generated
    paymentMethod: string;
    depositReference: string;
  };
  policies: {
    alterationWindowDays: number;
    depositNonRefundablePercent: number;
    cancellationCutoffDays: number;
    bodyVarianceDisclaimer: string;
    alterationTerms: string;
    unclaimedGarmentPolicy: string;
  };
}

export const SAMPLE_CONTRACT_ORDERS: BespokeContractOrder[] = [
  {
    id: 'ord-2026-089-tux',
    orderNumber: 'ORD-2026-0089',
    shopId: 'a0000000-0000-0000-0000-000000000001',
    shopName: 'Savile Row Atelier & Bespoke Clothiers',
    shopAddress: '14 Osu Badu Street, Airport West, Accra, Ghana',
    shopPhone: '+233 24 555 8920',
    shopEmail: 'concierge@savilerow-accra.com',
    customer: {
      id: 'cust-9921-kwame',
      fullName: 'Kwame Mensah-Bonsu',
      phone: '+233 50 123 4567',
      email: 'kwame.mensah@horizoncap.gh',
      address: 'Plot 42, Cantonments Diplomatic Enclave, Accra',
      gender: 'Male',
      clientSince: '2024-03-15',
    },
    garment: {
      type: 'Bespoke 3-Piece Midnight Navy Dinner Tuxedo',
      category: 'Black Tie & Evening Suits',
      fabric: {
        name: 'Scabal Diamond Chip Super 150s & Silk Weave',
        code: 'SC-150-MN99',
        mill: 'Scabal S.A., Brussels & Huddersfield',
        color: 'Midnight Navy / Grosgrain Silk Facings',
        composition: '95% Super 150s Worsted Wool, 5% Silk Filament',
        yardage: '3.85 Metres',
      },
      stylingSpecs: {
        lapel: 'Satin Silk Peak Lapel (3.75" width) with Milanese Hand-Stitched Buttonhole',
        vents: 'Double Side Vents with 8" drop',
        buttons: 'Hand-covered Grosgrain Satin 1-Button Front, 4 Working Surgeon Cuffs',
        pockets: 'Jetted Double Besom with Silk Piping (No Flap)',
        lining: 'Bemberg Cupro Royal Burgundy Paisley Jacquard',
        monogram: 'K. M. B. (Left Inside Breast Pocket in Gold Thread)',
        cuffStyle: 'Kissing Horn Buttons with Silk Thread Hand-Looping',
        trouserCut: 'Flat Front, Side Adjusters (Brass Buckles), 2" Cuffs, 1" Silk Side Braid',
        specialInstructions: 'Client has slight athletic right-shoulder drop (-0.5"). Compensate with bespoke floating horsehair chest canvas pad.',
      },
    },
    measurements: {
      unit: 'inch',
      recordedDate: '2026-08-25',
      takenBy: 'Master Cutter Kofi Asante',
      values: {
        neck: 16.5,
        chest: 42.5,
        stomach_waist: 35.0,
        trouser_waist: 34.0,
        hip_seat: 41.5,
        shoulder_width: 18.75,
        sleeve_length: 25.5,
        bicep: 14.5,
        wrist: 7.25,
        front_jacket_length: 30.5,
        back_length: 31.0,
        crotch_depth: 11.25,
        trouser_outseam: 42.0,
        trouser_inseam: 31.5,
        thigh: 24.5,
        knee: 18.0,
        trouser_bottom_width: 15.0,
      },
    },
    schedule: {
      orderDate: '2026-08-26',
      firstTrialDate: '2026-09-04',
      secondFittingDate: '2026-09-12',
      finalDeliveryDate: '2026-09-20',
    },
    financials: {
      currency: 'USD',
      symbol: '$',
      totalAmount: 1850.0,
      depositPaid: 1000.0,
      balanceDue: 850.0,
      paymentMethod: 'Bank Transfer / Visa Debit (Ref: TXN-GH-99812)',
      depositReference: 'DEP-2026-SAV-089',
    },
    policies: {
      alterationWindowDays: 14,
      depositNonRefundablePercent: 50,
      cancellationCutoffDays: 3,
      bodyVarianceDisclaimer:
        'Custom bespoke garments are drafted and cut to the specific anatomical measurements recorded and verified above. The atelier is not liable for structural fit discrepancies resulting from client weight gain or loss exceeding ±2.5 kg post-cutting approval.',
      alterationTerms:
        'Complimentary post-delivery alterations are provided within 14 calendar days of handover for minor contouring. Substantial restyling or remakes requested after initial basted trial sign-off will incur additional material & bench labor fees.',
      unclaimedGarmentPolicy:
        'Completed garments held in storage beyond 60 calendar days post notification may incur demurrage fees of $25/month or be archived under workshop lien.',
    },
  },
  {
    id: 'ord-2026-042-kaftan',
    orderNumber: 'ORD-2026-0042',
    shopId: 'a0000000-0000-0000-0000-000000000001',
    shopName: 'Savile Row Atelier & Bespoke Clothiers',
    shopAddress: '14 Osu Badu Street, Airport West, Accra, Ghana',
    shopPhone: '+233 24 555 8920',
    shopEmail: 'concierge@savilerow-accra.com',
    customer: {
      id: 'cust-4412-adebayo',
      fullName: 'Chief Babatunde Adebayo',
      phone: '+234 80 345 6789',
      email: 'babatunde.adebayo@lagosgroup.ng',
      address: 'Victoria Island, Lagos, Nigeria',
      gender: 'Male',
      clientSince: '2025-01-10',
    },
    garment: {
      type: 'Luxury Senator Kaftan & Hand-Embroidered Trousers',
      category: 'Traditional & Ceremonial Couture',
      fabric: {
        name: 'Dormeuil Imperial Cashmere & Super 140s Wool',
        code: 'DM-KAFT-EM7',
        mill: 'Dormeuil, Paris',
        color: 'Emerald Green with Antique Gold Threadwork',
        composition: '70% Wool, 30% Cashmere',
        yardage: '4.20 Metres',
      },
      stylingSpecs: {
        lapel: 'Band Collar with Concealed Placket & 18K Gold Plated Press Studs',
        vents: 'High Side Slits with Reinforced Bar Tacks (12" height)',
        buttons: 'Concealed Snap Closures with Antique Brass Cuff Fasteners',
        pockets: 'Single Breast Welt Pocket with Inlaid Gold Embroidery',
        lining: 'Breathable Unlined Tropical Weave with Bound Silk Seams',
        monogram: 'CHIEF B. A. (Collar Inner Stand)',
        cuffStyle: 'Turned French Cuff with Custom Monogram Gold Cufflink Slits',
        trouserCut: 'Drawstring Elastic Waist with Clean Front Tailored Crease',
        specialInstructions: 'Ensure generous drape across chest and biceps for ceremonial mobility.',
      },
    },
    measurements: {
      unit: 'inch',
      recordedDate: '2026-08-24',
      takenBy: 'Senior Artisan Emmanuel Darko',
      values: {
        neck: 17.5,
        chest: 46.0,
        stomach_waist: 42.0,
        trouser_waist: 40.0,
        hip_seat: 45.0,
        shoulder_width: 20.0,
        sleeve_length: 26.0,
        bicep: 16.5,
        wrist: 8.0,
        front_jacket_length: 38.0,
        back_length: 39.0,
        crotch_depth: 12.5,
        trouser_outseam: 43.0,
        trouser_inseam: 31.0,
        thigh: 27.0,
        knee: 19.5,
        trouser_bottom_width: 16.0,
      },
    },
    schedule: {
      orderDate: '2026-08-25',
      firstTrialDate: '2026-09-02',
      finalDeliveryDate: '2026-09-15',
    },
    financials: {
      currency: 'USD',
      symbol: '$',
      totalAmount: 1200.0,
      depositPaid: 700.0,
      balanceDue: 500.0,
      paymentMethod: 'Flutterwave / Direct Debit',
      depositReference: 'DEP-2026-SAV-042',
    },
    policies: {
      alterationWindowDays: 14,
      depositNonRefundablePercent: 50,
      cancellationCutoffDays: 3,
      bodyVarianceDisclaimer:
        'All ceremonial pieces are custom crafted. Fit modifications requested beyond the recorded measurements will be assessed per atelier hourly schedule.',
      alterationTerms:
        'Includes 2 rounds of precision fitting trials and 14 days complimentary post-handover adjustments.',
      unclaimedGarmentPolicy: 'Garments stored beyond 60 days will be cataloged into archive storage.',
    },
  },
];

export const CONTRACT_AUDIT_SQL = `-- ==============================================================================
-- DIGITAL CONTRACT SIGN-OFF & IMMUTABLE AUDIT LOG SCHEMA
-- Tracks customer in-person touch signatures, remote WhatsApp magic link approvals,
-- SHA-256 cryptographic verification hashes, IP addresses, and static JSON snapshots.
-- ==============================================================================

-- 1. Create table for immutable contract sign-off logs
CREATE TABLE IF NOT EXISTS public.order_contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
    
    -- Contract Execution Metadata
    approval_method TEXT NOT NULL CHECK (approval_method IN ('in_person_signature', 'whatsapp_magic_link', 'email_token', 'sms_otp')),
    signer_name TEXT NOT NULL,
    signer_role TEXT NOT NULL DEFAULT 'customer' CHECK (signer_role IN ('customer', 'authorized_representative', 'guardian')),
    signer_ip INET,
    signer_user_agent TEXT,
    approval_token TEXT UNIQUE,
    
    -- Cryptographic Integrity & Visual Proof
    signature_data_uri TEXT, -- Base64 vector/raster stroke canvas proof (if in-person)
    contract_hash TEXT NOT NULL, -- SHA-256 digest of the static snapshot
    is_verified BOOLEAN NOT NULL DEFAULT true,
    
    -- Immutable Static JSON Snapshot (Garment specs, measurements, financials, policies at time of signing)
    contract_snapshot JSONB NOT NULL,
    
    signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure fast lookup by order, shop, and approval token
CREATE INDEX IF NOT EXISTS idx_order_contracts_order_id ON public.order_contracts(order_id);
CREATE INDEX IF NOT EXISTS idx_order_contracts_shop_id ON public.order_contracts(shop_id);
CREATE INDEX IF NOT EXISTS idx_order_contracts_token ON public.order_contracts(approval_token) WHERE approval_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_order_contracts_hash ON public.order_contracts(contract_hash);

-- 2. Enable Row-Level Security
ALTER TABLE public.order_contracts ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Shop workers can read contract records for their own shop
DROP POLICY IF EXISTS "Shop workers can view order contracts" ON public.order_contracts;
CREATE POLICY "Shop workers can view order contracts"
ON public.order_contracts
FOR SELECT
TO authenticated
USING (shop_id = public.get_current_user_shop_id());

-- RLS Policy: Shop workers can insert contract records
DROP POLICY IF EXISTS "Shop workers can create order contracts" ON public.order_contracts;
CREATE POLICY "Shop workers can create order contracts"
ON public.order_contracts
FOR INSERT
TO authenticated
WITH CHECK (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master', 'tailor')
);

-- RLS Policy: Contracts are IMMUTABLE. Prevent updates and deletes!
DROP POLICY IF EXISTS "Order contracts cannot be modified" ON public.order_contracts;
CREATE POLICY "Order contracts cannot be modified"
ON public.order_contracts
FOR UPDATE
TO authenticated
USING (false);

-- 3. Automatic Trigger: Set digital_contract_signed = true on parent order upon contract logging
CREATE OR REPLACE FUNCTION public.trg_fn_on_order_contract_signed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.orders
    SET 
        digital_contract_signed = true,
        updated_at = NOW()
    WHERE id = NEW.order_id;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_order_contract_signed ON public.order_contracts;
CREATE TRIGGER trg_order_contract_signed
AFTER INSERT ON public.order_contracts
FOR EACH ROW
EXECUTE FUNCTION public.trg_fn_on_order_contract_signed();
`;
