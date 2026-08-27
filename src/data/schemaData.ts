export interface ColumnMeta {
  name: string;
  type: string;
  isPrimary?: boolean;
  isForeign?: boolean;
  foreignTarget?: string;
  isNullable?: boolean;
  defaultValue?: string;
  description: string;
  constraints?: string[];
  isGenerated?: boolean;
}

export interface IndexMeta {
  name: string;
  columns: string[];
  type?: string;
  predicate?: string;
  description: string;
}

export interface PolicyMeta {
  name: string;
  command: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'ALL';
  roles: string;
  using?: string;
  withCheck?: string;
  description: string;
}

export interface EntityMeta {
  id: string;
  tableName: string;
  displayName: string;
  category: 'core' | 'catalog' | 'crm' | 'production' | 'inventory';
  description: string;
  columns: ColumnMeta[];
  indexes: IndexMeta[];
  policies: PolicyMeta[];
  triggers: string[];
  bespokeNotes?: string;
}

export interface EnumMeta {
  name: string;
  values: string[];
  description: string;
}

export const ENUMS_DATA: EnumMeta[] = [
  {
    name: 'public.user_role',
    values: ['owner', 'manager', 'cutting_master', 'tailor', 'delivery'],
    description: 'Hierarchical roles for workshop team members controlling operational authority.'
  },
  {
    name: 'public.measurement_unit',
    values: ['inch', 'cm'],
    description: 'Unit of measurement used for anatomical tailoring metric calculations.'
  },
  {
    name: 'public.order_status',
    values: ['consultation', 'cutting', 'fitting', 'assembly', 'finishing', 'ready', 'delivered'],
    description: 'Sequential lifecycle stages of custom garment craftmanship.'
  },
  {
    name: 'public.inventory_category',
    values: ['fabric', 'trim', 'lining'],
    description: 'Classification of atelier materials and atelier stock assets.'
  }
];

export const ENTITIES_DATA: EntityMeta[] = [
  {
    id: 'shops',
    tableName: 'shops',
    displayName: '1. Shops',
    category: 'core',
    description: 'Multi-tenant root container representing a bespoke fashion house, atelier, or tailor boutique.',
    bespokeNotes: 'Root tenant container. Every other table is scoped to shop_id to maintain strict data segregation across competing fashion brands.',
    columns: [
      { name: 'id', type: 'UUID', isPrimary: true, defaultValue: 'gen_random_uuid()', description: 'Unique identifier for the tailoring establishment.' },
      { name: 'name', type: 'TEXT', isNullable: false, description: 'Brand or atelier business name (e.g. Savile Row Bespoke Accra).' },
      { name: 'currency', type: 'VARCHAR(10)', defaultValue: "'USD'", isNullable: false, description: 'Shop operational currency (e.g., GHS, NGN, USD, GBP, EUR).' },
      { name: 'timezone', type: 'TEXT', defaultValue: "'UTC'", isNullable: false, description: 'Local timezone for fitting appointment scheduling.' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Record creation timestamp.' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Last modification timestamp.' }
    ],
    indexes: [],
    policies: [
      { name: 'Users can view their own shop', command: 'SELECT', roles: 'authenticated', using: 'id = public.get_current_user_shop_id()', description: 'Users can only view metadata for their affiliated fashion studio.' },
      { name: 'Owners and managers can update their shop', command: 'UPDATE', roles: 'authenticated', using: "id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager')", withCheck: "id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager')", description: 'Restricts configuration edits to shop owners and managers.' },
      { name: 'Authenticated users can create a shop', command: 'INSERT', roles: 'authenticated', withCheck: 'true', description: 'Allows newly registered tailors/owners to provision their shop during onboarding.' }
    ],
    triggers: ['trg_shops_updated_at (BEFORE UPDATE)']
  },
  {
    id: 'profiles',
    tableName: 'profiles',
    displayName: '2. Profiles',
    category: 'core',
    description: 'Staff, artisans, and team members connected to Supabase auth.users and mapped to a shop.',
    bespokeNotes: 'Links Supabase Auth with atelier roles (Cutting Master, Tailor, Delivery, Manager, Owner). Uses Security Definer helper functions to avoid recursive RLS.',
    columns: [
      { name: 'id', type: 'UUID', isPrimary: true, isForeign: true, foreignTarget: 'auth.users(id)', description: 'Direct foreign key reference to Supabase Auth UID.' },
      { name: 'shop_id', type: 'UUID', isForeign: true, foreignTarget: 'public.shops(id)', isNullable: true, description: 'Affiliated atelier. Nullable only prior to shop onboarding.' },
      { name: 'role', type: 'public.user_role', defaultValue: "'tailor'", isNullable: false, description: 'Staff role permissions in the atelier.' },
      { name: 'full_name', type: 'TEXT', isNullable: false, description: 'Tailor / artisan full display name.' },
      { name: 'phone', type: 'TEXT', isNullable: true, description: 'Direct contact phone for internal dispatch.' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Profile created timestamp.' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Profile last updated timestamp.' }
    ],
    indexes: [
      { name: 'idx_profiles_shop_id', columns: ['shop_id'], description: 'Accelerates team lookups and RLS authorization filters.' },
      { name: 'idx_profiles_role', columns: ['role'], description: 'Fast filtering of staff by craftsmanship role.' }
    ],
    policies: [
      { name: 'Users can view profiles in their shop', command: 'SELECT', roles: 'authenticated', using: 'id = auth.uid() OR shop_id = public.get_current_user_shop_id()', description: 'Allows staff to see peer profiles in the same workshop.' },
      { name: 'Users can update own profile', command: 'UPDATE', roles: 'authenticated', using: 'id = auth.uid()', withCheck: 'id = auth.uid() AND (shop_id = (SELECT p.shop_id FROM public.profiles p WHERE p.id = auth.uid()) OR role = owner)', description: 'Prevents non-owners from self-escalating roles or switching shops.' },
      { name: 'Owners and managers can add team profiles', command: 'INSERT', roles: 'authenticated', withCheck: "id = auth.uid() OR (shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager'))", description: 'Allows self-registration or management team invitation.' },
      { name: 'Owners can remove staff profiles', command: 'DELETE', roles: 'authenticated', using: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() = 'owner' AND id <> auth.uid()", description: 'Permits shop owners to revoke staff access, preventing self-deletion.' }
    ],
    triggers: ['trg_profiles_updated_at (BEFORE UPDATE)']
  },
  {
    id: 'garment_templates',
    tableName: 'garment_templates',
    displayName: '3. Garment Templates',
    category: 'catalog',
    description: 'Reusable style blueprints with base pricing, estimated labor hours, and required measurement schemas stored as JSONB.',
    bespokeNotes: 'Empowers bespoke shops to define distinct African & Western garment types (e.g. Agbada, Kaftan, 3-Piece Tuxedo) with specific required anatomical measurement keys.',
    columns: [
      { name: 'id', type: 'UUID', isPrimary: true, defaultValue: 'gen_random_uuid()', description: 'Template identifier.' },
      { name: 'shop_id', type: 'UUID', isForeign: true, foreignTarget: 'public.shops(id)', isNullable: false, description: 'Owning atelier.' },
      { name: 'name', type: 'TEXT', isNullable: false, description: 'Garment style name (e.g. Imperial Agbada, Senator Kaftan, Peak Lapel Tuxedo).' },
      { name: 'category', type: 'TEXT', isNullable: false, description: 'Style category (Traditional, Suits, Dresses, Corporate, Bridal).' },
      { name: 'default_price', type: 'NUMERIC(12, 2)', defaultValue: '0.00', isNullable: false, constraints: ['CHECK (default_price >= 0)'], description: 'Base baseline crafting fee.' },
      { name: 'default_hours', type: 'NUMERIC(6, 2)', defaultValue: '0.00', isNullable: false, constraints: ['CHECK (default_hours >= 0)'], description: 'Estimated standard artisan stitching time in hours.' },
      { name: 'required_measurement_keys', type: 'JSONB', defaultValue: "'[]'::jsonb", isNullable: false, description: 'Array of required measurement keys e.g. ["chest", "waist", "sleeve_length", "shoulder", "neck"].' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Timestamp created.' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Timestamp updated.' }
    ],
    indexes: [
      { name: 'idx_garment_templates_shop_id', columns: ['shop_id'], description: 'Foreign key index for tenant isolation.' },
      { name: 'idx_garment_templates_category', columns: ['shop_id', 'category'], description: 'Compound index for catalog category browsing.' }
    ],
    policies: [
      { name: 'Shop staff can view garment templates', command: 'SELECT', roles: 'authenticated', using: 'shop_id = public.get_current_user_shop_id()', description: 'All shop team members can browse pattern templates.' },
      { name: 'Shop staff can create garment templates', command: 'INSERT', roles: 'authenticated', withCheck: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')", description: 'Owners, managers, and cutting masters can author garment blueprints.' },
      { name: 'Shop staff can update garment templates', command: 'UPDATE', roles: 'authenticated', using: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')", description: 'Pattern masters and managers can tweak sizing schema & base rates.' },
      { name: 'Owners can delete garment templates', command: 'DELETE', roles: 'authenticated', using: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager')", description: 'Restricts deletion of catalog templates to owners & managers.' }
    ],
    triggers: ['trg_garment_templates_updated_at (BEFORE UPDATE)']
  },
  {
    id: 'customers',
    tableName: 'customers',
    displayName: '4. Customers',
    category: 'crm',
    description: 'Client relationship directory storing contact details, notes, gender, and privacy consent.',
    bespokeNotes: 'Includes explicit consent_given flag for privacy and GDPR/NDPR compliance on body measurement data retention.',
    columns: [
      { name: 'id', type: 'UUID', isPrimary: true, defaultValue: 'gen_random_uuid()', description: 'Customer identifier.' },
      { name: 'shop_id', type: 'UUID', isForeign: true, foreignTarget: 'public.shops(id)', isNullable: false, description: 'Shop where client is registered.' },
      { name: 'full_name', type: 'TEXT', isNullable: false, description: 'Customer full legal or preferred name.' },
      { name: 'phone', type: 'TEXT', isNullable: false, description: 'Primary mobile number for fitting SMS notifications.' },
      { name: 'email', type: 'TEXT', isNullable: true, description: 'Email address for digital invoices and contracts.' },
      { name: 'gender', type: 'TEXT', isNullable: true, description: 'Gender for styling fit & sizing considerations.' },
      { name: 'address', type: 'TEXT', isNullable: true, description: 'Delivery/fitting location.' },
      { name: 'notes', type: 'TEXT', isNullable: true, description: 'Client styling preferences, posture notes, fabric allergies.' },
      { name: 'consent_given', type: 'BOOLEAN', defaultValue: 'false', isNullable: false, description: 'Client digital consent for body measurement storage.' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Customer registration timestamp.' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Last profile update timestamp.' }
    ],
    indexes: [
      { name: 'idx_customers_shop_id', columns: ['shop_id'], description: 'Multi-tenant scoping.' },
      { name: 'idx_customers_phone', columns: ['shop_id', 'phone'], description: 'Instant phone number lookup when customer calls.' },
      { name: 'idx_customers_full_name', columns: ['shop_id', 'full_name text_pattern_ops'], description: 'Fast prefix search on customer names.' }
    ],
    policies: [
      { name: 'Shop staff can view shop customers', command: 'SELECT', roles: 'authenticated', using: 'shop_id = public.get_current_user_shop_id()', description: 'Shop team can search and access client records.' },
      { name: 'Shop staff can insert shop customers', command: 'INSERT', roles: 'authenticated', withCheck: 'shop_id = public.get_current_user_shop_id()', description: 'Staff can onboard new clients.' },
      { name: 'Shop staff can update shop customers', command: 'UPDATE', roles: 'authenticated', using: 'shop_id = public.get_current_user_shop_id()', withCheck: 'shop_id = public.get_current_user_shop_id()', description: 'Staff can maintain customer contact info and notes.' },
      { name: 'Managers and owners can delete customers', command: 'DELETE', roles: 'authenticated', using: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager')", description: 'Prevents unauthorized erasure of client CRM records.' }
    ],
    triggers: ['trg_customers_updated_at (BEFORE UPDATE)']
  },
  {
    id: 'customer_measurements',
    tableName: 'customer_measurements',
    displayName: '5. Customer Measurements',
    category: 'crm',
    description: 'Detailed anatomical measurement entries stored as JSONB with unit specification and optional template mapping.',
    bespokeNotes: 'Uses flexible JSONB key-value mapping (e.g. {"chest": 38.5, "waist": 32, "shoulder": 18}) with strict measurement unit (inch/cm) enum.',
    columns: [
      { name: 'id', type: 'UUID', isPrimary: true, defaultValue: 'gen_random_uuid()', description: 'Measurement record identifier.' },
      { name: 'customer_id', type: 'UUID', isForeign: true, foreignTarget: 'public.customers(id)', isNullable: false, description: 'Customer to whom measurements belong.' },
      { name: 'shop_id', type: 'UUID', isForeign: true, foreignTarget: 'public.shops(id)', isNullable: false, description: 'Shop owning the measurement record.' },
      { name: 'garment_template_id', type: 'UUID', isForeign: true, foreignTarget: 'public.garment_templates(id)', isNullable: true, description: 'Optional link to specific template blueprint.' },
      { name: 'measurement_values', type: 'JSONB', defaultValue: "'{}'::jsonb", isNullable: false, description: 'Key-value measurements (e.g., {"chest": 42.5, "waist": 34, "crotch_depth": 11.5}).' },
      { name: 'unit', type: 'public.measurement_unit', defaultValue: "'inch'", isNullable: false, description: 'Unit system used for measurements (inch or cm).' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Measurement capture timestamp.' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Measurement update timestamp.' }
    ],
    indexes: [
      { name: 'idx_customer_measurements_customer_id', columns: ['customer_id'], description: 'Quick history retrieval for a customer during fitting.' },
      { name: 'idx_customer_measurements_shop_id', columns: ['shop_id'], description: 'Multi-tenant isolation.' },
      { name: 'idx_customer_measurements_template_id', columns: ['garment_template_id'], description: 'Template association index.' }
    ],
    policies: [
      { name: 'Shop staff can view customer measurements', command: 'SELECT', roles: 'authenticated', using: 'shop_id = public.get_current_user_shop_id()', description: 'Allows cutting masters and tailors to read client measurements.' },
      { name: 'Shop staff can insert customer measurements', command: 'INSERT', roles: 'authenticated', withCheck: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master', 'tailor')", description: 'Artisans and managers can log fresh body measurements.' },
      { name: 'Shop staff can update customer measurements', command: 'UPDATE', roles: 'authenticated', using: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master', 'tailor')", withCheck: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master', 'tailor')", description: 'Staff can update measurements after fitting sessions.' },
      { name: 'Managers and owners can delete measurements', command: 'DELETE', roles: 'authenticated', using: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager')", description: 'Restricts measurement purging to management.' }
    ],
    triggers: ['trg_customer_measurements_updated_at (BEFORE UPDATE)']
  },
  {
    id: 'orders',
    tableName: 'orders',
    displayName: '6. Orders',
    category: 'production',
    description: 'Bespoke tailoring commissions tracking order number, financials, lifecycle stage, trial date, delivery date, and digital contract signing.',
    bespokeNotes: 'Features generated balance_due column, composite unique constraint on (shop_id, order_number), and check constraint ensuring deposit <= total.',
    columns: [
      { name: 'id', type: 'UUID', isPrimary: true, defaultValue: 'gen_random_uuid()', description: 'Order identifier.' },
      { name: 'shop_id', type: 'UUID', isForeign: true, foreignTarget: 'public.shops(id)', isNullable: false, description: 'Shop fulfilling the commission.' },
      { name: 'customer_id', type: 'UUID', isForeign: true, foreignTarget: 'public.customers(id)', isNullable: false, description: 'Client commissioning the garment.' },
      { name: 'order_number', type: 'TEXT', isNullable: false, description: 'Shop-scoped order code (e.g., ORD-2026-0089).' },
      { name: 'total_amount', type: 'NUMERIC(12, 2)', defaultValue: '0.00', isNullable: false, constraints: ['CHECK (total_amount >= 0)'], description: 'Total agreed price.' },
      { name: 'deposit_paid', type: 'NUMERIC(12, 2)', defaultValue: '0.00', isNullable: false, constraints: ['CHECK (deposit_paid >= 0)', 'CHECK (deposit_paid <= total_amount)'], description: 'Initial deposit paid by client.' },
      { name: 'balance_due', type: 'NUMERIC(12, 2)', isGenerated: true, description: 'Computed as (total_amount - deposit_paid) STORED automatically.' },
      { name: 'status', type: 'public.order_status', defaultValue: "'consultation'", isNullable: false, description: 'Current production status (consultation -> cutting -> fitting -> assembly -> finishing -> ready -> delivered).' },
      { name: 'trial_date', type: 'DATE', isNullable: true, description: 'Scheduled first fitting / basted trial date.' },
      { name: 'delivery_date', type: 'DATE', isNullable: true, description: 'Promised final garment handover date.' },
      { name: 'digital_contract_signed', type: 'BOOLEAN', defaultValue: 'false', isNullable: false, description: 'Bespoke terms & measurement agreement signed.' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Commission logged timestamp.' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Status updated timestamp.' }
    ],
    indexes: [
      { name: 'idx_orders_shop_id', columns: ['shop_id'], description: 'Shop tenant scoping.' },
      { name: 'idx_orders_customer_id', columns: ['customer_id'], description: 'Client order history.' },
      { name: 'idx_orders_status', columns: ['shop_id', 'status'], description: 'Kanban board and production filtering.' },
      { name: 'idx_orders_delivery_date', columns: ['shop_id', 'delivery_date'], description: 'Delivery pipeline & deadline reminders.' },
      { name: 'idx_orders_created_at', columns: ['shop_id', 'created_at DESC'], description: 'Chronological order feed.' }
    ],
    policies: [
      { name: 'Shop staff can view orders', command: 'SELECT', roles: 'authenticated', using: 'shop_id = public.get_current_user_shop_id()', description: 'All authenticated staff can monitor workshop orders.' },
      { name: 'Shop staff can insert orders', command: 'INSERT', roles: 'authenticated', withCheck: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')", description: 'Cutting masters, managers, and owners can log bespoke orders.' },
      { name: 'Shop staff can update orders', command: 'UPDATE', roles: 'authenticated', using: 'shop_id = public.get_current_user_shop_id()', withCheck: 'shop_id = public.get_current_user_shop_id()', description: 'Staff can transition workflow statuses and log fitting dates.' },
      { name: 'Owners and managers can delete orders', command: 'DELETE', roles: 'authenticated', using: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager')", description: 'Restricts deletion of financial order records.' }
    ],
    triggers: ['trg_orders_updated_at (BEFORE UPDATE)']
  },
  {
    id: 'inventory_items',
    tableName: 'inventory_items',
    displayName: '7. Inventory Items',
    category: 'inventory',
    description: 'Atelier raw materials tracking fabrics (cashmere, brocade, wool), trims (horn buttons, zippers), and linings.',
    bespokeNotes: 'Features reorder_level notifications and classification into fabric, trim, or lining.',
    columns: [
      { name: 'id', type: 'UUID', isPrimary: true, defaultValue: 'gen_random_uuid()', description: 'Inventory item ID.' },
      { name: 'shop_id', type: 'UUID', isForeign: true, foreignTarget: 'public.shops(id)', isNullable: false, description: 'Owning shop.' },
      { name: 'name', type: 'TEXT', isNullable: false, description: 'Item description (e.g. Scabal Super 150s Midnight Navy, YKK Brass Zipper).' },
      { name: 'category', type: 'public.inventory_category', isNullable: false, description: 'Material category (fabric, trim, lining).' },
      { name: 'quantity_in_stock', type: 'NUMERIC(10, 2)', defaultValue: '0.00', isNullable: false, constraints: ['CHECK (quantity_in_stock >= 0)'], description: 'Current available quantity.' },
      { name: 'unit', type: 'TEXT', isNullable: false, description: 'Unit of measure (yards, meters, pieces, rolls, spools).' },
      { name: 'reorder_level', type: 'NUMERIC(10, 2)', defaultValue: '0.00', isNullable: false, constraints: ['CHECK (reorder_level >= 0)'], description: 'Minimum safety threshold trigger.' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Item logged timestamp.' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Stock updated timestamp.' }
    ],
    indexes: [
      { name: 'idx_inventory_items_shop_id', columns: ['shop_id'], description: 'Shop tenant scoping.' },
      { name: 'idx_inventory_items_category', columns: ['shop_id', 'category'], description: 'Stock category filtering.' },
      { name: 'idx_inventory_items_reorder', columns: ['shop_id'], predicate: 'WHERE quantity_in_stock <= reorder_level', description: 'Partial index for low-stock alert dashboards.' }
    ],
    policies: [
      { name: 'Shop staff can view inventory', command: 'SELECT', roles: 'authenticated', using: 'shop_id = public.get_current_user_shop_id()', description: 'Staff can check material availability.' },
      { name: 'Shop staff can insert inventory', command: 'INSERT', roles: 'authenticated', withCheck: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')", description: 'Authorized staff can log incoming fabric batches.' },
      { name: 'Shop staff can update inventory', command: 'UPDATE', roles: 'authenticated', using: 'shop_id = public.get_current_user_shop_id()', withCheck: 'shop_id = public.get_current_user_shop_id()', description: 'Allows stock adjustments and restock updates.' },
      { name: 'Owners and managers can delete inventory items', command: 'DELETE', roles: 'authenticated', using: "shop_id = public.get_current_user_shop_id() AND public.get_current_user_role() IN ('owner', 'manager')", description: 'Restricts catalogue deletion to management.' }
    ],
    triggers: ['trg_inventory_items_updated_at (BEFORE UPDATE)']
  },
  {
    id: 'order_bom',
    tableName: 'order_bom',
    displayName: '8. Order BOM (Bill of Materials)',
    category: 'production',
    description: 'Specific raw materials and trim allocated to an individual order with unit consumption and cost.',
    bespokeNotes: 'Directly linked to orders. Security Definer lookup verifies parent order belongs to user shop.',
    columns: [
      { name: 'id', type: 'UUID', isPrimary: true, defaultValue: 'gen_random_uuid()', description: 'BOM item ID.' },
      { name: 'order_id', type: 'UUID', isForeign: true, foreignTarget: 'public.orders(id)', isNullable: false, description: 'Parent bespoke order.' },
      { name: 'inventory_item_id', type: 'UUID', isForeign: true, foreignTarget: 'public.inventory_items(id)', isNullable: true, description: 'Optional link to atelier inventory item.' },
      { name: 'material_name', type: 'TEXT', isNullable: false, description: 'Name of raw material or trim piece.' },
      { name: 'quantity_required', type: 'NUMERIC(10, 2)', isNullable: false, constraints: ['CHECK (quantity_required > 0)'], description: 'Required quantity for cutting & assembly.' },
      { name: 'unit', type: 'TEXT', isNullable: false, description: 'Material unit (e.g. yards, meters, buttons).' },
      { name: 'cost', type: 'NUMERIC(12, 2)', defaultValue: '0.00', isNullable: false, constraints: ['CHECK (cost >= 0)'], description: 'Material cost allocated to this bespoke piece.' },
      { name: 'created_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Timestamp created.' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', defaultValue: 'NOW()', isNullable: false, description: 'Timestamp updated.' }
    ],
    indexes: [
      { name: 'idx_order_bom_order_id', columns: ['order_id'], description: 'Fast retrieval of all materials for a job ticket.' },
      { name: 'idx_order_bom_inventory_item', columns: ['inventory_item_id'], description: 'Inventory usage tracing.' }
    ],
    policies: [
      { name: 'Shop staff can view order BOM', command: 'SELECT', roles: 'authenticated', using: 'EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_bom.order_id AND o.shop_id = public.get_current_user_shop_id())', description: 'Verifies the user belongs to the shop that owns the order.' },
      { name: 'Shop staff can insert order BOM', command: 'INSERT', roles: 'authenticated', withCheck: "EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_bom.order_id AND o.shop_id = public.get_current_user_shop_id()) AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master', 'tailor')", description: 'Artisans can allocate cutting yardage to job cards.' },
      { name: 'Shop staff can update order BOM', command: 'UPDATE', roles: 'authenticated', using: 'EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_bom.order_id AND o.shop_id = public.get_current_user_shop_id())', withCheck: 'EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_bom.order_id AND o.shop_id = public.get_current_user_shop_id())', description: 'Allows material quantity tweaks during cutting adjustments.' },
      { name: 'Shop staff can delete order BOM', command: 'DELETE', roles: 'authenticated', using: "EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_bom.order_id AND o.shop_id = public.get_current_user_shop_id()) AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')", description: 'Management and master cutters can delete allocated BOM items.' }
    ],
    triggers: ['trg_order_bom_updated_at (BEFORE UPDATE)']
  }
];

export interface RelationshipEdge {
  fromTable: string;
  fromColumn: string;
  toTable: string;
  toColumn: string;
  type: '1:N' | 'N:1' | '1:1';
  onDelete: 'CASCADE' | 'RESTRICT' | 'SET NULL';
  description: string;
}

export const RELATIONSHIPS: RelationshipEdge[] = [
  { fromTable: 'profiles', fromColumn: 'shop_id', toTable: 'shops', toColumn: 'id', type: 'N:1', onDelete: 'CASCADE', description: 'A shop employs multiple artisans & staff members.' },
  { fromTable: 'profiles', fromColumn: 'id', toTable: 'auth.users', toColumn: 'id', type: '1:1', onDelete: 'CASCADE', description: 'Each profile maps directly to a Supabase auth user.' },
  { fromTable: 'garment_templates', fromColumn: 'shop_id', toTable: 'shops', toColumn: 'id', type: 'N:1', onDelete: 'CASCADE', description: 'A shop curates a library of custom garment templates.' },
  { fromTable: 'customers', fromColumn: 'shop_id', toTable: 'shops', toColumn: 'id', type: 'N:1', onDelete: 'CASCADE', description: 'A customer directory belongs exclusively to a shop.' },
  { fromTable: 'customer_measurements', fromColumn: 'customer_id', toTable: 'customers', toColumn: 'id', type: 'N:1', onDelete: 'CASCADE', description: 'A customer possesses multiple measurement records over time.' },
  { fromTable: 'customer_measurements', fromColumn: 'shop_id', toTable: 'shops', toColumn: 'id', type: 'N:1', onDelete: 'CASCADE', description: 'Measurements are isolated to the tenant shop.' },
  { fromTable: 'customer_measurements', fromColumn: 'garment_template_id', toTable: 'garment_templates', toColumn: 'id', type: 'N:1', onDelete: 'SET NULL', description: 'Measurements can optionally be keyed to a garment style.' },
  { fromTable: 'orders', fromColumn: 'shop_id', toTable: 'shops', toColumn: 'id', type: 'N:1', onDelete: 'CASCADE', description: 'An order is processed by a specific atelier.' },
  { fromTable: 'orders', fromColumn: 'customer_id', toTable: 'customers', toColumn: 'id', type: 'N:1', onDelete: 'RESTRICT', description: 'An order belongs to a customer (deletion restricted if active orders exist).' },
  { fromTable: 'order_bom', fromColumn: 'order_id', toTable: 'orders', toColumn: 'id', type: 'N:1', onDelete: 'CASCADE', description: 'Each order has a bill of materials specifying fabrics and trims.' },
  { fromTable: 'order_bom', fromColumn: 'inventory_item_id', toTable: 'inventory_items', toColumn: 'id', type: 'N:1', onDelete: 'SET NULL', description: 'BOM item can link to an atelier stock inventory item.' },
  { fromTable: 'inventory_items', fromColumn: 'shop_id', toTable: 'shops', toColumn: 'id', type: 'N:1', onDelete: 'CASCADE', description: 'Inventory stock is tracked per shop.' }
];
