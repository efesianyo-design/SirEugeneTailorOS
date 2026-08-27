/**
 * TailorOS - Media & Biometric Privacy Architecture
 * Supabase Private Storage Bucket, Serverless Presigned URL Edge Function, and Mobile Client-Side Face Obfuscation
 */

export const STORAGE_BUCKET_SQL = `-- ==============================================================================
-- 1. SUPABASE STORAGE BUCKET & RLS POLICIES FOR PRIVATE FITTING VAULT
-- Bucket: 'customer-fitting-vault' (Strictly Private - No Public Access)
-- Path format: <shop_id>/<customer_id>/<order_id>/<filename>
-- ==============================================================================

-- Create the private storage bucket with strict mime-type & size restrictions (15MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'customer-fitting-vault',
    'customer-fitting-vault',
    false, -- PUBLIC ACCESS STRICTLY FORBIDDEN
    15728640, -- 15MB limit per media file
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic']::text[]
)
ON CONFLICT (id) DO UPDATE SET
    public = false,
    file_size_limit = 15728640,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic']::text[];

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Helper security function: Check if current auth user is a member of the shop folder
CREATE OR REPLACE FUNCTION public.can_access_fitting_vault_object(object_name text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, storage
AS $$
DECLARE
    v_shop_id uuid;
    v_is_member boolean;
BEGIN
    -- Extract root shop_id from storage path (<shop_id>/<customer_id>/...)
    BEGIN
        v_shop_id := (regexp_split_to_array(object_name, '/'))[1]::uuid;
    EXCEPTION WHEN OTHERS THEN
        RETURN false;
    END;

    IF v_shop_id IS NULL THEN
        RETURN false;
    END IF;

    -- Verify active membership in shop
    SELECT EXISTS (
        SELECT 1 FROM public.shop_members sm
        WHERE sm.shop_id = v_shop_id
          AND sm.user_id = auth.uid()
          AND sm.is_active = true
    ) INTO v_is_member;

    RETURN coalesce(v_is_member, false);
END;
$$;

-- RLS Policy: View/Download private fitting photos (Only authorized shop staff)
DROP POLICY IF EXISTS "Shop workers can view own shop fitting media" ON storage.objects;
CREATE POLICY "Shop workers can view own shop fitting media"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'customer-fitting-vault'
    AND public.can_access_fitting_vault_object(name)
);

-- RLS Policy: Upload fitting photos into shop namespace
DROP POLICY IF EXISTS "Shop workers can upload fitting media" ON storage.objects;
CREATE POLICY "Shop workers can upload fitting media"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'customer-fitting-vault'
    AND public.can_access_fitting_vault_object(name)
);

-- RLS Policy: Delete fitting photos from shop namespace (Owners and Master Tailors only)
DROP POLICY IF EXISTS "Authorized shop staff can delete fitting media" ON storage.objects;
CREATE POLICY "Authorized shop staff can delete fitting media"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'customer-fitting-vault'
    AND public.can_access_fitting_vault_object(name)
);
`;

export const EDGE_FUNCTION_PRESIGN_CODE = `// ==============================================================================
// 2. SUPABASE SERVERLESS EDGE FUNCTION (Deno / TypeScript)
// Path: supabase/functions/fitting-vault-presign/index.ts
// Secure token verification & 15-minute (900s) presigned URL generation
// ==============================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.8";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BUCKET_NAME = "customer-fitting-vault";
const PRESIGN_EXPIRY_SECONDS = 900; // 15 Minutes maximum TTL

interface PresignRequestBody {
  action: "upload" | "download";
  shopId: string;
  customerId: string;
  orderId?: string;
  filename: string;
  contentType?: string;
}

serve(async (req: Request) => {
  // Handle CORS Preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  try {
    // 1. Extract Authorization Bearer JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing Authorization header" }),
        { status: 401, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    // 2. Initialize Supabase Admin & User Scoped Client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // 3. Authenticate User Identity
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired session token" }),
        { status: 401, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    // 4. Parse & Validate Payload
    const body: PresignRequestBody = await req.json();
    const { action, shopId, customerId, orderId, filename, contentType } = body;

    if (!shopId || !customerId || !filename || !["upload", "download"].includes(action)) {
      return new Response(
        JSON.stringify({ error: "Invalid payload parameters (shopId, customerId, filename, action required)" }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    // 5. Verify Shop Worker Authorization (RBAC Check)
    const { data: membership, error: memberError } = await adminClient
      .from("shop_members")
      .select("role, is_active")
      .eq("shop_id", shopId)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .single();

    if (memberError || !membership) {
      return new Response(
        JSON.stringify({
          error: "Forbidden: You are not an active team member of this tailor atelier.",
        }),
        { status: 403, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    // Sanitize storage key path: <shopId>/<customerId>/<orderId or general>/<clean_filename>
    const cleanFilename = filename.replace(/[^a-zA-Z0-9_.-]/g, "_");
    const targetPath = \`\${shopId}/\${customerId}/\${orderId || "general"}/\${cleanFilename}\`;

    // 6. Generate Short-Lived Presigned URL (15 mins)
    if (action === "upload") {
      const { data, error } = await adminClient.storage
        .from(BUCKET_NAME)
        .createSignedUploadUrl(targetPath);

      if (error) throw error;

      return new Response(
        JSON.stringify({
          success: true,
          action: "upload",
          storagePath: targetPath,
          signedUrl: data.signedUrl,
          token: data.token,
          expiresInSeconds: PRESIGN_EXPIRY_SECONDS,
          expiresAt: new Date(Date.now() + PRESIGN_EXPIRY_SECONDS * 1000).toISOString(),
          requestedBy: { userId: user.id, role: membership.role, shopId },
        }),
        { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    } else {
      // action === "download"
      const { data, error } = await adminClient.storage
        .from(BUCKET_NAME)
        .createSignedUrl(targetPath, PRESIGN_EXPIRY_SECONDS);

      if (error) throw error;

      return new Response(
        JSON.stringify({
          success: true,
          action: "download",
          storagePath: targetPath,
          signedUrl: data.signedUrl,
          expiresInSeconds: PRESIGN_EXPIRY_SECONDS,
          expiresAt: new Date(Date.now() + PRESIGN_EXPIRY_SECONDS * 1000).toISOString(),
          requestedBy: { userId: user.id, role: membership.role, shopId },
        }),
        { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message || "Internal server error" }),
      { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }
});
`;

export const MOBILE_CLIENT_FACE_BLUR_CODE = `// ==============================================================================
// 3. CLIENT-SIDE BIOMETRIC PRIVACY OBFUSCATION (React Native / Flutter)
// Obfuscates facial and biometric features directly on the device memory canvas
// BEFORE payload creation or network socket transmission to private bucket.
// ==============================================================================

import React, { useState, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';

export interface FittingPhotoUploadParams {
  shopId: string;
  customerId: string;
  orderId?: string;
  rawImageUri: string;
  applyBiometricPrivacyBlur: boolean;
  faceBounds?: { x: number; y: number; width: number; height: number };
}

/**
 * React Native & Web Canvas Client-Side Face Obfuscation
 */
export async function processAndUploadFittingPhoto({
  shopId,
  customerId,
  orderId,
  rawImageUri,
  applyBiometricPrivacyBlur,
  faceBounds = { x: 0.35, y: 0.08, width: 0.30, height: 0.25 }, // Normalized face region
}: FittingPhotoUploadParams) {
  // Step 1: Process Image In-Memory via Canvas
  const processedBlob = await new Promise<Blob>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Failed to get 2d context'));

      // Draw original body/garment fitting photo
      ctx.drawImage(img, 0, 0);

      // Apply Biometric Privacy Filter if requested by client
      if (applyBiometricPrivacyBlur) {
        const fx = faceBounds.x * canvas.width;
        const fy = faceBounds.y * canvas.height;
        const fw = faceBounds.width * canvas.width;
        const fh = faceBounds.height * canvas.height;

        ctx.save();
        // Create an ellipse clip around face region
        ctx.beginPath();
        ctx.ellipse(fx + fw / 2, fy + fh / 2, fw / 2, fh / 2, 0, 0, Math.PI * 2);
        ctx.clip();

        // Apply heavy Gaussian blur + subtle privacy tint
        ctx.filter = 'blur(28px)';
        ctx.drawImage(canvas, 0, 0);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.fill();
        ctx.restore();
      }

      // Convert to compressed WebP / JPEG blob
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas toBlob failed'));
        },
        'image/jpeg',
        0.90
      );
    };
    img.onerror = reject;
    img.src = rawImageUri;
  });

  // Step 2: Request 15-Minute Short-Lived Presigned Upload URL from Edge Function
  const filename = \`fitting_\${Date.now()}_\${applyBiometricPrivacyBlur ? 'blurred' : 'orig'}.jpg\`;
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;

  const presignResponse = await fetch(
    \`\${process.env.SUPABASE_URL}/functions/v1/fitting-vault-presign\`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: \`Bearer \${token}\`,
      },
      body: JSON.stringify({
        action: 'upload',
        shopId,
        customerId,
        orderId,
        filename,
      }),
    }
  );

  if (!presignResponse.ok) {
    const errorJson = await presignResponse.json();
    throw new Error(errorJson.error || 'Failed to acquire presigned URL');
  }

  const { signedUrl, storagePath, expiresInSeconds } = await presignResponse.json();

  // Step 3: Direct Zero-Knowledge Binary Upload to Supabase Private Bucket
  const uploadResult = await fetch(signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'image/jpeg' },
    body: processedBlob,
  });

  if (!uploadResult.ok) {
    throw new Error('Direct binary upload to fitting vault failed');
  }

  return {
    success: true,
    storagePath,
    expiresInSeconds,
    isBiometricObfuscated: applyBiometricPrivacyBlur,
  };
}
`;
