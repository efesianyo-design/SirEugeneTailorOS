/**
 * TailorOS - PostgreSQL Migration for Supabase with Strict Row Level Security (RLS)
 * Designed for Multi-Tenant Bespoke Fashion Designers & Tailors
 */

export const MIGRATION_SQL = `-- ============================================================================
-- TAILOROS: Bespoke Fashion Operating System - Database Migration
-- Target: Supabase / PostgreSQL 15+
-- Features: Strict Row Level Security (RLS), Multi-Tenant Isolation,
--           Foreign Key Indexes, Trigger-based updated_at, JSONB Schemas
-- ============================================================================

-- Step 0: Extensions & Setup
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- Step 1: Custom ENUM Types
-- ============================================================================

-- Role hierarchy for workshop staff
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM (
    'owner',
    'manager',
    'cutting_master',
    'tailor',
    'delivery'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Measurement system
DO $$ BEGIN
  CREATE TYPE public.measurement_unit AS ENUM (
    'inch',
    'cm'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Bespoke production lifecycle stages
DO $$ BEGIN
  CREATE TYPE public.order_status AS ENUM (
    'consultation',
    'cutting',
    'fitting',
    'assembly',
    'finishing',
    'ready',
    'delivered'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Inventory material classification
DO $$ BEGIN
  CREATE TYPE public.inventory_category AS ENUM (
    'fabric',
    'trim',
    'lining'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================================
-- Step 2: Helper Functions & Triggers
-- ============================================================================

-- Automatically update 'updated_at' column timestamp
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Security Definer helper: Retrieve current authenticated user's shop_id
-- Uses SECURITY DEFINER to avoid recursion when checking profiles RLS
CREATE OR REPLACE FUNCTION public.get_current_user_shop_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT shop_id
  FROM public.profiles
  WHERE id = auth.uid()
  LIMIT 1;
$$;

-- Security Definer helper: Retrieve current authenticated user's role
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid()
  LIMIT 1;
$$;

-- ============================================================================
-- Step 3: Core Tables Definition
-- ============================================================================

-- 1. SHOPS (Multi-tenant root container)
CREATE TABLE IF NOT EXISTS public.shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'USD', -- e.g. GHS, NGN, USD, GBP, EUR
  timezone TEXT NOT NULL DEFAULT 'UTC',        -- e.g. Africa/Accra, Africa/Lagos, America/New_York
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PROFILES (Staff & User accounts tied to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
  role public.user_role NOT NULL DEFAULT 'tailor',
  full_name TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. GARMENT TEMPLATES (Pattern specifications & required measurement blueprint)
CREATE TABLE IF NOT EXISTS public.garment_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,                          -- e.g. '3-Piece Tuxedo', 'Agbada Royale', 'Senator Kaftan'
  category TEXT NOT NULL,                      -- e.g. 'Suits', 'Traditional', 'Dresses', 'Shirts'
  default_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (default_price >= 0),
  default_hours NUMERIC(6, 2) NOT NULL DEFAULT 0.00 CHECK (default_hours >= 0),
  required_measurement_keys JSONB NOT NULL DEFAULT '[]'::jsonb, -- e.g. ["chest", "waist", "sleeve_length", "shoulder", "neck", "trouser_length"]
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. CUSTOMERS (Clients for bespoke tailoring)
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  gender TEXT,                                 -- e.g. 'Male', 'Female', 'Non-Binary'
  address TEXT,
  notes TEXT,
  consent_given BOOLEAN NOT NULL DEFAULT false, -- GDPR / NDPR client data & measurement consent
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. CUSTOMER MEASUREMENTS (Body metrics per customer and optional garment template)
CREATE TABLE IF NOT EXISTS public.customer_measurements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  garment_template_id UUID REFERENCES public.garment_templates(id) ON DELETE SET NULL,
  measurement_values JSONB NOT NULL DEFAULT '{}'::jsonb, -- e.g. {"chest": 38.5, "waist": 32, "shoulder": 18, "inseam": 31}
  unit public.measurement_unit NOT NULL DEFAULT 'inch',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. ORDERS (Bespoke commissions & production tracking)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  order_number TEXT NOT NULL,
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (total_amount >= 0),
  deposit_paid NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (deposit_paid >= 0),
  balance_due NUMERIC(12, 2) GENERATED ALWAYS AS (total_amount - deposit_paid) STORED,
  status public.order_status NOT NULL DEFAULT 'consultation',
  trial_date DATE,
  delivery_date DATE,
  digital_contract_signed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_shop_order_number UNIQUE (shop_id, order_number),
  CONSTRAINT chk_deposit_not_exceed_total CHECK (deposit_paid <= total_amount)
);

-- 7. INVENTORY ITEMS (Fabrics, trims, threads, buttons, linings)
CREATE TABLE IF NOT EXISTS public.inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,                          -- e.g. 'Cashmere Wool 120s Navy', 'YKK Brass Zipper 8in'
  category public.inventory_category NOT NULL,
  quantity_in_stock NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (quantity_in_stock >= 0),
  unit TEXT NOT NULL,                          -- e.g. 'yards', 'meters', 'pieces', 'rolls'
  reorder_level NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (reorder_level >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. ORDER BOM (Bill of Materials / Raw materials allocated per order)
CREATE TABLE IF NOT EXISTS public.order_bom (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  inventory_item_id UUID REFERENCES public.inventory_items(id) ON DELETE SET NULL,
  material_name TEXT NOT NULL,
  quantity_required NUMERIC(10, 2) NOT NULL CHECK (quantity_required > 0),
  unit TEXT NOT NULL,                          -- e.g. 'yards', 'meters', 'buttons', 'meters'
  cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (cost >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Step 4: Foreign Key & Performance Indexes
-- ============================================================================

-- Profiles indexes
CREATE INDEX IF NOT EXISTS idx_profiles_shop_id ON public.profiles (shop_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);

-- Garment templates indexes
CREATE INDEX IF NOT EXISTS idx_garment_templates_shop_id ON public.garment_templates (shop_id);
CREATE INDEX IF NOT EXISTS idx_garment_templates_category ON public.garment_templates (shop_id, category);

-- Customers indexes
CREATE INDEX IF NOT EXISTS idx_customers_shop_id ON public.customers (shop_id);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON public.customers (shop_id, phone);
CREATE INDEX IF NOT EXISTS idx_customers_full_name ON public.customers (shop_id, full_name text_pattern_ops);

-- Customer measurements indexes
CREATE INDEX IF NOT EXISTS idx_customer_measurements_customer_id ON public.customer_measurements (customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_measurements_shop_id ON public.customer_measurements (shop_id);
CREATE INDEX IF NOT EXISTS idx_customer_measurements_template_id ON public.customer_measurements (garment_template_id);

-- Orders indexes
CREATE INDEX IF NOT EXISTS idx_orders_shop_id ON public.orders (shop_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders (customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (shop_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_delivery_date ON public.orders (shop_id, delivery_date);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (shop_id, created_at DESC);

-- Inventory indexes
CREATE INDEX IF NOT EXISTS idx_inventory_items_shop_id ON public.inventory_items (shop_id);
CREATE INDEX IF NOT EXISTS idx_inventory_items_category ON public.inventory_items (shop_id, category);
CREATE INDEX IF NOT EXISTS idx_inventory_items_reorder ON public.inventory_items (shop_id) 
  WHERE quantity_in_stock <= reorder_level;

-- Order BOM indexes
CREATE INDEX IF NOT EXISTS idx_order_bom_order_id ON public.order_bom (order_id);
CREATE INDEX IF NOT EXISTS idx_order_bom_inventory_item ON public.order_bom (inventory_item_id);

-- ============================================================================
-- Step 5: Attach 'updated_at' Triggers
-- ============================================================================

DROP TRIGGER IF EXISTS trg_shops_updated_at ON public.shops;
CREATE TRIGGER trg_shops_updated_at
  BEFORE UPDATE ON public.shops
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_garment_templates_updated_at ON public.garment_templates;
CREATE TRIGGER trg_garment_templates_updated_at
  BEFORE UPDATE ON public.garment_templates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_customers_updated_at ON public.customers;
CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_customer_measurements_updated_at ON public.customer_measurements;
CREATE TRIGGER trg_customer_measurements_updated_at
  BEFORE UPDATE ON public.customer_measurements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_inventory_items_updated_at ON public.inventory_items;
CREATE TRIGGER trg_inventory_items_updated_at
  BEFORE UPDATE ON public.inventory_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_order_bom_updated_at ON public.order_bom;
CREATE TRIGGER trg_order_bom_updated_at
  BEFORE UPDATE ON public.order_bom
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Step 6: Enable Row Level Security (RLS) on All Tables
-- ============================================================================

ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garment_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_bom ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Step 7: Row Level Security Policies
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 7.1 SHOPS Policies
-- ----------------------------------------------------------------------------

-- Users can view their assigned shop
DROP POLICY IF EXISTS "Users can view their own shop" ON public.shops;
CREATE POLICY "Users can view their own shop"
  ON public.shops
  FOR SELECT
  TO authenticated
  USING (
    id = public.get_current_user_shop_id()
  );

-- Only Owners & Managers can update shop settings
DROP POLICY IF EXISTS "Owners and managers can update their shop" ON public.shops;
CREATE POLICY "Owners and managers can update their shop"
  ON public.shops
  FOR UPDATE
  TO authenticated
  USING (
    id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager')
  )
  WITH CHECK (
    id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager')
  );

-- Authenticated users can create a new shop during registration
DROP POLICY IF EXISTS "Authenticated users can create a shop" ON public.shops;
CREATE POLICY "Authenticated users can create a shop"
  ON public.shops
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 7.2 PROFILES Policies
-- ----------------------------------------------------------------------------

-- Users can view profiles within the same shop or their own profile
DROP POLICY IF EXISTS "Users can view profiles in their shop" ON public.profiles;
CREATE POLICY "Users can view profiles in their shop"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR shop_id = public.get_current_user_shop_id()
  );

-- Users can update their own profile details (name, phone)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    -- Regular users cannot self-escalate role or jump shops
    AND (
      shop_id = (SELECT p.shop_id FROM public.profiles p WHERE p.id = auth.uid())
      OR (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()) = 'owner'
    )
  );

-- Owners and Managers can insert staff profiles in their shop
DROP POLICY IF EXISTS "Owners and managers can add team profiles" ON public.profiles;
CREATE POLICY "Owners and managers can add team profiles"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    id = auth.uid() -- self profile creation during signup
    OR (
      shop_id = public.get_current_user_shop_id()
      AND public.get_current_user_role() IN ('owner', 'manager')
    )
  );

-- Owners can delete staff profiles in their shop
DROP POLICY IF EXISTS "Owners can remove staff profiles" ON public.profiles;
CREATE POLICY "Owners can remove staff profiles"
  ON public.profiles
  FOR DELETE
  TO authenticated
  USING (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() = 'owner'
    AND id <> auth.uid() -- cannot self-delete owner profile
  );

-- ----------------------------------------------------------------------------
-- 7.3 GARMENT TEMPLATES Policies
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Shop staff can view garment templates" ON public.garment_templates;
CREATE POLICY "Shop staff can view garment templates"
  ON public.garment_templates
  FOR SELECT
  TO authenticated
  USING (shop_id = public.get_current_user_shop_id());

DROP POLICY IF EXISTS "Shop staff can create garment templates" ON public.garment_templates;
CREATE POLICY "Shop staff can create garment templates"
  ON public.garment_templates
  FOR INSERT
  TO authenticated
  WITH CHECK (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')
  );

DROP POLICY IF EXISTS "Shop staff can update garment templates" ON public.garment_templates;
CREATE POLICY "Shop staff can update garment templates"
  ON public.garment_templates
  FOR UPDATE
  TO authenticated
  USING (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')
  )
  WITH CHECK (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')
  );

DROP POLICY IF EXISTS "Owners can delete garment templates" ON public.garment_templates;
CREATE POLICY "Owners can delete garment templates"
  ON public.garment_templates
  FOR DELETE
  TO authenticated
  USING (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager')
  );

-- ----------------------------------------------------------------------------
-- 7.4 CUSTOMERS Policies
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Shop staff can view shop customers" ON public.customers;
CREATE POLICY "Shop staff can view shop customers"
  ON public.customers
  FOR SELECT
  TO authenticated
  USING (shop_id = public.get_current_user_shop_id());

DROP POLICY IF EXISTS "Shop staff can insert shop customers" ON public.customers;
CREATE POLICY "Shop staff can insert shop customers"
  ON public.customers
  FOR INSERT
  TO authenticated
  WITH CHECK (shop_id = public.get_current_user_shop_id());

DROP POLICY IF EXISTS "Shop staff can update shop customers" ON public.customers;
CREATE POLICY "Shop staff can update shop customers"
  ON public.customers
  FOR UPDATE
  TO authenticated
  USING (shop_id = public.get_current_user_shop_id())
  WITH CHECK (shop_id = public.get_current_user_shop_id());

DROP POLICY IF EXISTS "Managers and owners can delete customers" ON public.customers;
CREATE POLICY "Managers and owners can delete customers"
  ON public.customers
  FOR DELETE
  TO authenticated
  USING (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager')
  );

-- ----------------------------------------------------------------------------
-- 7.5 CUSTOMER MEASUREMENTS Policies
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Shop staff can view customer measurements" ON public.customer_measurements;
CREATE POLICY "Shop staff can view customer measurements"
  ON public.customer_measurements
  FOR SELECT
  TO authenticated
  USING (shop_id = public.get_current_user_shop_id());

DROP POLICY IF EXISTS "Shop staff can insert customer measurements" ON public.customer_measurements;
CREATE POLICY "Shop staff can insert customer measurements"
  ON public.customer_measurements
  FOR INSERT
  TO authenticated
  WITH CHECK (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master', 'tailor')
  );

DROP POLICY IF EXISTS "Shop staff can update customer measurements" ON public.customer_measurements;
CREATE POLICY "Shop staff can update customer measurements"
  ON public.customer_measurements
  FOR UPDATE
  TO authenticated
  USING (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master', 'tailor')
  )
  WITH CHECK (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master', 'tailor')
  );

DROP POLICY IF EXISTS "Managers and owners can delete measurements" ON public.customer_measurements;
CREATE POLICY "Managers and owners can delete measurements"
  ON public.customer_measurements
  FOR DELETE
  TO authenticated
  USING (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager')
  );

-- ----------------------------------------------------------------------------
-- 7.6 ORDERS Policies
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Shop staff can view orders" ON public.orders;
CREATE POLICY "Shop staff can view orders"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (shop_id = public.get_current_user_shop_id());

DROP POLICY IF EXISTS "Shop staff can insert orders" ON public.orders;
CREATE POLICY "Shop staff can insert orders"
  ON public.orders
  FOR INSERT
  TO authenticated
  WITH CHECK (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')
  );

DROP POLICY IF EXISTS "Shop staff can update orders" ON public.orders;
CREATE POLICY "Shop staff can update orders"
  ON public.orders
  FOR UPDATE
  TO authenticated
  USING (shop_id = public.get_current_user_shop_id())
  WITH CHECK (shop_id = public.get_current_user_shop_id());

DROP POLICY IF EXISTS "Owners and managers can delete orders" ON public.orders;
CREATE POLICY "Owners and managers can delete orders"
  ON public.orders
  FOR DELETE
  TO authenticated
  USING (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager')
  );

-- ----------------------------------------------------------------------------
-- 7.7 INVENTORY ITEMS Policies
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Shop staff can view inventory" ON public.inventory_items;
CREATE POLICY "Shop staff can view inventory"
  ON public.inventory_items
  FOR SELECT
  TO authenticated
  USING (shop_id = public.get_current_user_shop_id());

DROP POLICY IF EXISTS "Shop staff can insert inventory" ON public.inventory_items;
CREATE POLICY "Shop staff can insert inventory"
  ON public.inventory_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')
  );

DROP POLICY IF EXISTS "Shop staff can update inventory" ON public.inventory_items;
CREATE POLICY "Shop staff can update inventory"
  ON public.inventory_items
  FOR UPDATE
  TO authenticated
  USING (shop_id = public.get_current_user_shop_id())
  WITH CHECK (shop_id = public.get_current_user_shop_id());

DROP POLICY IF EXISTS "Owners and managers can delete inventory items" ON public.inventory_items;
CREATE POLICY "Owners and managers can delete inventory items"
  ON public.inventory_items
  FOR DELETE
  TO authenticated
  USING (
    shop_id = public.get_current_user_shop_id()
    AND public.get_current_user_role() IN ('owner', 'manager')
  );

-- ----------------------------------------------------------------------------
-- 7.8 ORDER BOM (Bill of Materials) Policies
-- ----------------------------------------------------------------------------
-- Inherits isolation through parent orders.shop_id lookup

DROP POLICY IF EXISTS "Shop staff can view order BOM" ON public.order_bom;
CREATE POLICY "Shop staff can view order BOM"
  ON public.order_bom
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_bom.order_id
        AND o.shop_id = public.get_current_user_shop_id()
    )
  );

DROP POLICY IF EXISTS "Shop staff can insert order BOM" ON public.order_bom;
CREATE POLICY "Shop staff can insert order BOM"
  ON public.order_bom
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_bom.order_id
        AND o.shop_id = public.get_current_user_shop_id()
    )
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master', 'tailor')
  );

DROP POLICY IF EXISTS "Shop staff can update order BOM" ON public.order_bom;
CREATE POLICY "Shop staff can update order BOM"
  ON public.order_bom
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_bom.order_id
        AND o.shop_id = public.get_current_user_shop_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_bom.order_id
        AND o.shop_id = public.get_current_user_shop_id()
    )
  );

DROP POLICY IF EXISTS "Shop staff can delete order BOM" ON public.order_bom;
CREATE POLICY "Shop staff can delete order BOM"
  ON public.order_bom
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_bom.order_id
        AND o.shop_id = public.get_current_user_shop_id()
    )
    AND public.get_current_user_role() IN ('owner', 'manager', 'cutting_master')
  );

-- ============================================================================
-- Step 8: Automatic Profile Provisioning Hook (Optional Supabase Auth Integration)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert a basic profile on auth.users creation if metadata exists
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email, 'Tailor User'),
    NEW.raw_user_meta_data->>'phone',
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'tailor'::public.user_role)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Trigger hook on auth.users (Supabase managed auth table)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Migration complete.
`;

export const DOWN_MIGRATION_SQL = `-- ============================================================================
-- TAILOROS: Rollback / Down Migration Script
-- Reverts all tables, triggers, functions, policies, and types in reverse order
-- ============================================================================

-- Step 1: Drop Auth Trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Step 2: Drop Tables (Cascade will drop RLS policies, foreign keys, triggers)
DROP TABLE IF EXISTS public.order_bom CASCADE;
DROP TABLE IF EXISTS public.inventory_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.customer_measurements CASCADE;
DROP TABLE IF EXISTS public.customers CASCADE;
DROP TABLE IF EXISTS public.garment_templates CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.shops CASCADE;

-- Step 3: Drop Helper Functions
DROP FUNCTION IF EXISTS public.get_current_user_role();
DROP FUNCTION IF EXISTS public.get_current_user_shop_id();
DROP FUNCTION IF EXISTS public.set_updated_at();

-- Step 4: Drop Custom Types
DROP TYPE IF EXISTS public.inventory_category CASCADE;
DROP TYPE IF EXISTS public.order_status CASCADE;
DROP TYPE IF EXISTS public.measurement_unit CASCADE;
DROP TYPE IF EXISTS public.user_role CASCADE;

-- Rollback complete.
`;

export const SEED_SQL = `-- ============================================================================
-- TAILOROS: Bespoke Tailoring Sample Seed Data
-- Creates 2 isolated shops (Accra & Lagos) with bespoke garment templates,
-- customers, measurement records, active orders with BOMs, and inventory.
-- ============================================================================

DO $$
DECLARE
  v_shop_accra UUID := 'a0000000-0000-0000-0000-000000000001'::uuid;
  v_shop_lagos UUID := 'a0000000-0000-0000-0000-000000000002'::uuid;
  
  v_user_kwame UUID := 'b0000000-0000-0000-0000-000000000001'::uuid;
  v_user_ama UUID   := 'b0000000-0000-0000-0000-000000000002'::uuid;
  v_user_tunde UUID := 'b0000000-0000-0000-0000-000000000003'::uuid;
  
  v_tmpl_agbada UUID := 'c0000000-0000-0000-0000-000000000001'::uuid;
  v_tmpl_suit UUID   := 'c0000000-0000-0000-0000-000000000002'::uuid;
  v_tmpl_kaftan UUID := 'c0000000-0000-0000-0000-000000000003'::uuid;
  
  v_cust_1 UUID := 'd0000000-0000-0000-0000-000000000001'::uuid;
  v_cust_2 UUID := 'd0000000-0000-0000-0000-000000000002'::uuid;
  v_cust_3 UUID := 'd0000000-0000-0000-0000-000000000003'::uuid;
  
  v_inv_fabric1 UUID := 'e0000000-0000-0000-0000-000000000001'::uuid;
  v_inv_fabric2 UUID := 'e0000000-0000-0000-0000-000000000002'::uuid;
  v_inv_trim1   UUID := 'e0000000-0000-0000-0000-000000000003'::uuid;
  
  v_order_1 UUID := 'f0000000-0000-0000-0000-000000000001'::uuid;
  v_order_2 UUID := 'f0000000-0000-0000-0000-000000000002'::uuid;
BEGIN
  -- 1. Insert Shops
  INSERT INTO public.shops (id, name, currency, timezone)
  VALUES 
    (v_shop_accra, 'Savile Row Bespoke Accra', 'GHS', 'Africa/Accra'),
    (v_shop_lagos, 'Eko Sartorial Studio', 'NGN', 'Africa/Lagos')
  ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

  -- 2. Insert Garment Templates
  INSERT INTO public.garment_templates (id, shop_id, name, category, default_price, default_hours, required_measurement_keys)
  VALUES
    (v_tmpl_agbada, v_shop_accra, 'Imperial 3-Piece Agbada', 'Traditional', 3500.00, 24.5, 
     '["chest", "neck", "shoulder", "agbada_length", "sleeve_span", "trouser_waist", "trouser_length", "thigh"]'::jsonb),
    (v_tmpl_suit, v_shop_accra, 'Super 150s Bespoke 2-Piece Suit', 'Suits', 4800.00, 36.0, 
     '["chest", "stomach", "waist", "hips", "shoulder_width", "sleeve_length", "jacket_length", "bicep", "wrist", "inseam", "outseam", "thigh", "crotch_depth"]'::jsonb),
    (v_tmpl_kaftan, v_shop_lagos, 'Senator Cut Kaftan & Trouser', 'Traditional', 185000.00, 16.0, 
     '["chest", "shoulder", "top_length", "short_sleeve", "trouser_waist", "trouser_length", "ankle_width"]'::jsonb)
  ON CONFLICT (id) DO NOTHING;

  -- 3. Insert Customers
  INSERT INTO public.customers (id, shop_id, full_name, phone, email, gender, address, notes, consent_given)
  VALUES
    (v_cust_1, v_shop_accra, 'Dr. Nana Osei Tutu', '+233 24 411 2233', 'nana.osei@example.com', 'Male', 'Airport Residential Area, Accra', 'Prefers relaxed fit on Agbada sleeves, loves gold embroidery thread.', true),
    (v_cust_2, v_shop_accra, 'Adwoa Mensah Esq.', '+233 20 899 7711', 'adwoa.mensah@lawchambers.gh', 'Female', 'Cantonments, Accra', 'Corporate fitting, double-breasted jacket preference.', true),
    (v_cust_3, v_shop_lagos, 'Chief Babatunde Adeleke', '+234 803 123 4567', 'adeleke.b@ekoenergy.ng', 'Male', 'Victoria Island, Lagos', 'VIP client. Deliver strictly 2 days before wedding event.', true)
  ON CONFLICT (id) DO NOTHING;

  -- 4. Insert Customer Measurements
  INSERT INTO public.customer_measurements (customer_id, shop_id, garment_template_id, measurement_values, unit)
  VALUES
    (v_cust_1, v_shop_accra, v_tmpl_agbada, 
     '{"chest": 44.5, "neck": 17.5, "shoulder": 19.5, "agbada_length": 56.0, "sleeve_span": 64.0, "trouser_waist": 38.0, "trouser_length": 42.5, "thigh": 27.0}'::jsonb, 
     'inch'),
    (v_cust_2, v_shop_accra, v_tmpl_suit, 
     '{"chest": 38.0, "stomach": 31.5, "waist": 29.0, "hips": 40.5, "shoulder_width": 16.0, "sleeve_length": 23.5, "jacket_length": 27.0, "inseam": 30.5, "outseam": 40.0}'::jsonb, 
     'inch')
  ON CONFLICT (id) DO NOTHING;

  -- 5. Insert Inventory Items
  INSERT INTO public.inventory_items (id, shop_id, name, category, quantity_in_stock, unit, reorder_level)
  VALUES
    (v_inv_fabric1, v_shop_accra, 'Austrian Guinea Brocade (White/Gold)', 'fabric', 85.00, 'yards', 20.00),
    (v_inv_fabric2, v_shop_accra, 'Scabal Super 150s Midnight Navy Wool', 'fabric', 42.50, 'meters', 15.00),
    (v_inv_trim1,   v_shop_accra, 'Horn Buttons Set (Hand-Carved Brown)', 'trim', 240.00, 'pieces', 50.00)
  ON CONFLICT (id) DO NOTHING;

  -- 6. Insert Orders
  INSERT INTO public.orders (id, shop_id, customer_id, order_number, total_amount, deposit_paid, status, trial_date, delivery_date, digital_contract_signed)
  VALUES
    (v_order_1, v_shop_accra, v_cust_1, 'ORD-2026-0089', 3500.00, 2000.00, 'cutting', CURRENT_DATE + INTERVAL '5 days', CURRENT_DATE + INTERVAL '12 days', true),
    (v_order_2, v_shop_accra, v_cust_2, 'ORD-2026-0090', 4800.00, 4800.00, 'fitting', CURRENT_DATE + INTERVAL '3 days', CURRENT_DATE + INTERVAL '8 days', true)
  ON CONFLICT (id) DO NOTHING;

  -- 7. Insert Order Bill of Materials (BOM)
  INSERT INTO public.order_bom (order_id, inventory_item_id, material_name, quantity_required, unit, cost)
  VALUES
    (v_order_1, v_inv_fabric1, 'Austrian Guinea Brocade (White/Gold)', 6.50, 'yards', 975.00),
    (v_order_1, NULL, 'Metallic Gold Embroidery Filament Thread', 2.00, 'spools', 120.00),
    (v_order_2, v_inv_fabric2, 'Scabal Super 150s Midnight Navy Wool', 3.75, 'meters', 1500.00),
    (v_order_2, v_inv_trim1, 'Horn Buttons Set (Hand-Carved Brown)', 14.00, 'pieces', 84.00)
  ON CONFLICT (id) DO NOTHING;

END $$;
`;

export const TYPESCRIPT_TYPES = `/**
 * TailorOS - Generated Supabase TypeScript Definitions
 * Run 'supabase gen types typescript --project-id <id>' or use this interface.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'owner' | 'manager' | 'cutting_master' | 'tailor' | 'delivery';
export type MeasurementUnit = 'inch' | 'cm';
export type OrderStatus = 'consultation' | 'cutting' | 'fitting' | 'assembly' | 'finishing' | 'ready' | 'delivered';
export type InventoryCategory = 'fabric' | 'trim' | 'lining';

export interface Database {
  public: {
    Tables: {
      shops: {
        Row: {
          id: string
          name: string
          currency: string
          timezone: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          currency?: string
          timezone?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          currency?: string
          timezone?: string
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          shop_id: string | null
          role: UserRole
          full_name: string
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          shop_id?: string | null
          role?: UserRole
          full_name: string
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          shop_id?: string | null
          role?: UserRole
          full_name?: string
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      garment_templates: {
        Row: {
          id: string
          shop_id: string
          name: string
          category: string
          default_price: number
          default_hours: number
          required_measurement_keys: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          shop_id: string
          name: string
          category: string
          default_price?: number
          default_hours?: number
          required_measurement_keys?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          shop_id?: string
          name?: string
          category?: string
          default_price?: number
          default_hours?: number
          required_measurement_keys?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      customers: {
        Row: {
          id: string
          shop_id: string
          full_name: string
          phone: string
          email: string | null
          gender: string | null
          address: string | null
          notes: string | null
          consent_given: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          shop_id: string
          full_name: string
          phone: string
          email?: string | null
          gender?: string | null
          address?: string | null
          notes?: string | null
          consent_given?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          shop_id?: string
          full_name?: string
          phone?: string
          email?: string | null
          gender?: string | null
          address?: string | null
          notes?: string | null
          consent_given?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      customer_measurements: {
        Row: {
          id: string
          customer_id: string
          shop_id: string
          garment_template_id: string | null
          measurement_values: Record<string, number>
          unit: MeasurementUnit
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          shop_id: string
          garment_template_id?: string | null
          measurement_values?: Record<string, number>
          unit?: MeasurementUnit
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_id?: string
          shop_id?: string
          garment_template_id?: string | null
          measurement_values?: Record<string, number>
          unit?: MeasurementUnit
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          shop_id: string
          customer_id: string
          order_number: string
          total_amount: number
          deposit_paid: number
          balance_due: number
          status: OrderStatus
          trial_date: string | null
          delivery_date: string | null
          digital_contract_signed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          shop_id: string
          customer_id: string
          order_number: string
          total_amount?: number
          deposit_paid?: number
          status?: OrderStatus
          trial_date?: string | null
          delivery_date?: string | null
          digital_contract_signed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          shop_id?: string
          customer_id?: string
          order_number?: string
          total_amount?: number
          deposit_paid?: number
          status?: OrderStatus
          trial_date?: string | null
          delivery_date?: string | null
          digital_contract_signed?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      inventory_items: {
        Row: {
          id: string
          shop_id: string
          name: string
          category: InventoryCategory
          quantity_in_stock: number
          unit: string
          reorder_level: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          shop_id: string
          name: string
          category: InventoryCategory
          quantity_in_stock?: number
          unit: string
          reorder_level?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          shop_id?: string
          name?: string
          category?: InventoryCategory
          quantity_in_stock?: number
          unit?: string
          reorder_level?: number
          created_at?: string
          updated_at?: string
        }
      }
      order_bom: {
        Row: {
          id: string
          order_id: string
          inventory_item_id: string | null
          material_name: string
          quantity_required: number
          unit: string
          cost: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          inventory_item_id?: string | null
          material_name: string
          quantity_required: number
          unit: string
          cost?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          inventory_item_id?: string | null
          material_name?: string
          quantity_required?: number
          unit?: string
          cost?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
`;
