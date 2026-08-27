/**
 * TailorOS - Media Handling & Biometric Privacy Studio
 * Private Storage Bucket ('customer-fitting-vault'), Presigned Edge Function (15 min), and Client-Side Face Blur
 * Theme: Professional Polish
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Sliders,
  Upload,
  Clock,
  Key,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Download,
  Terminal,
  Sparkles,
  Camera,
  RefreshCw,
  UserCheck,
  UserX,
  FileCode,
  Layers,
  ArrowRight,
  Database
} from 'lucide-react';

import {
  STORAGE_BUCKET_SQL,
  EDGE_FUNCTION_PRESIGN_CODE,
  MOBILE_CLIENT_FACE_BLUR_CODE,
} from '../data/mediaVaultCode';

// Pre-packaged high-contrast tailor fitting demo presets (SVG & Canvas generated)
const FITTING_PRESETS = [
  {
    id: 'bespoke-suit',
    name: 'Bespoke 2-Piece Suit Fitting',
    category: 'Suits & Blazers',
    client: 'Kwame Mensah (ORD-2026-088)',
    headX: 0.5,
    headY: 0.16,
    headRadius: 0.12,
    suitColor: '#1E293B',
    accentColor: '#D97706',
  },
  {
    id: 'senator-kaftan',
    name: 'Senator Kaftan Fitting',
    category: 'Traditional Attire',
    client: 'Chief Adebayo (ORD-2026-042)',
    headX: 0.5,
    headY: 0.17,
    headRadius: 0.13,
    suitColor: '#0F766E',
    accentColor: '#F59E0B',
  },
  {
    id: 'agbada-royale',
    name: 'Agbada Royale Fitting',
    category: 'Ceremonial',
    client: 'Hon. Osei Tutu (ORD-2026-019)',
    headX: 0.5,
    headY: 0.15,
    headRadius: 0.14,
    suitColor: '#4338CA',
    accentColor: '#E11D48',
  },
];

export function MediaVaultStudio() {
  const [activeTab, setActiveTab] = useState<'privacy_canvas' | 'edge_function_lab' | 'code_specs'>('privacy_canvas');
  const [codeSubTab, setCodeSubTab] = useState<'sql' | 'edge_function' | 'mobile_blur'>('sql');

  // Canvas & Face Blur Controls
  const [selectedPreset, setSelectedPreset] = useState(FITTING_PRESETS[0]);
  const [isFaceBlurEnabled, setIsFaceBlurEnabled] = useState(true);
  const [blurStyle, setBlurStyle] = useState<'gaussian' | 'pixelate' | 'silhouette'>('gaussian');
  const [blurIntensity, setBlurIntensity] = useState(26);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [uploadedStoragePath, setUploadedStoragePath] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Edge Function Presign Lab State
  const [callerRole, setCallerRole] = useState<'owner' | 'master_tailor' | 'cutter' | 'unauthorized'>('master_tailor');
  const [presignAction, setPresignAction] = useState<'upload' | 'download'>('upload');
  const [presignResult, setPresignResult] = useState<any>(null);
  const [isExecutingPresign, setIsExecutingPresign] = useState(false);
  const [expiryCountdown, setExpiryCountdown] = useState(900); // 15 mins = 900s

  // Copy state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Redraw Fitting Photo with Biometric Privacy on Canvas
  useEffect(() => {
    renderFittingCanvas();
  }, [selectedPreset, isFaceBlurEnabled, blurStyle, blurIntensity]);

  const renderFittingCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 440;
    const height = 480;
    canvas.width = width;
    canvas.height = height;

    // 1. Draw Tailor Workshop Studio Backdrop
    const bgGradient = ctx.createLinearGradient(0, 0, width, height);
    bgGradient.addColorStop(0, '#F8FAFC');
    bgGradient.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Atelier grid & measuring lines
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    for (let y = 40; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // 2. Draw Fitting Mannequin / Client Body & Garment
    const centerX = width * selectedPreset.headX;
    const headCenterY = height * selectedPreset.headY;
    const headR = width * selectedPreset.headRadius;

    // Body / Torso & Garment Silhouette
    ctx.fillStyle = selectedPreset.suitColor;
    ctx.beginPath();
    ctx.moveTo(centerX - 65, headCenterY + headR + 10);
    ctx.lineTo(centerX + 65, headCenterY + headR + 10);
    ctx.lineTo(centerX + 90, height - 30);
    ctx.lineTo(centerX - 90, height - 30);
    ctx.closePath();
    ctx.fill();

    // Garment Lapels & Stitch lines
    ctx.strokeStyle = selectedPreset.accentColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 35, headCenterY + headR + 10);
    ctx.lineTo(centerX, headCenterY + headR + 90);
    ctx.lineTo(centerX + 35, headCenterY + headR + 10);
    ctx.stroke();

    // Measurement Tape overlay
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, headCenterY + headR + 65, 45, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();

    // 3. Draw Client Head & Biometric Face (Pre-obfuscation)
    // Head shape
    ctx.fillStyle = '#D97706'; // Skin tone
    ctx.beginPath();
    ctx.ellipse(centerX, headCenterY, headR * 0.75, headR, 0, 0, Math.PI * 2);
    ctx.fill();

    // Facial features (Eyes, Brow, Smile)
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.arc(centerX - 12, headCenterY - 6, 3, 0, Math.PI * 2);
    ctx.arc(centerX + 12, headCenterY - 6, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, headCenterY + 12, 10, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();

    // 4. CLIENT-SIDE BIOMETRIC PRIVACY FILTER
    if (isFaceBlurEnabled) {
      const faceBoxX = centerX - headR * 0.9;
      const faceBoxY = headCenterY - headR * 1.1;
      const faceBoxW = headR * 1.8;
      const faceBoxH = headR * 2.2;

      ctx.save();
      // Clip to circular face safety zone
      ctx.beginPath();
      ctx.ellipse(centerX, headCenterY, headR * 0.9, headR * 1.15, 0, 0, Math.PI * 2);
      ctx.clip();

      if (blurStyle === 'gaussian') {
        // Multi-pass box blur simulation
        ctx.fillStyle = 'rgba(217, 119, 6, 0.4)';
        ctx.fillRect(faceBoxX, faceBoxY, faceBoxW, faceBoxH);

        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = `rgba(15, 23, 42, ${0.15 + (blurIntensity / 100) * 0.35})`;
          ctx.beginPath();
          ctx.ellipse(centerX, headCenterY, headR * 0.85, headR * 1.05, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Privacy shield watermark
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🛡️ BIOMETRIC SHIELD', centerX, headCenterY + 4);
      } else if (blurStyle === 'pixelate') {
        // Mosaic Pixelation
        const pixelSize = 14;
        for (let px = faceBoxX; px < faceBoxX + faceBoxW; px += pixelSize) {
          for (let py = faceBoxY; py < faceBoxY + faceBoxH; py += pixelSize) {
            const tone = (px + py) % 2 === 0 ? '#B45309' : '#78350F';
            ctx.fillStyle = tone;
            ctx.fillRect(px, py, pixelSize - 1, pixelSize - 1);
          }
        }
      } else {
        // Complete Silhouette
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.ellipse(centerX, headCenterY, headR * 0.85, headR * 1.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Privacy boundary indicator ring
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.ellipse(centerX, headCenterY, headR * 0.95, headR * 1.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  // Simulate Uploading to Private Bucket
  const handleSimulateSecureUpload = () => {
    setIsUploading(true);
    setUploadComplete(false);

    const now = Date.now();
    const cleanFilename = `fitting_${now}_${isFaceBlurEnabled ? 'privacy_shielded' : 'raw'}.jpg`;
    const targetPath = `a0000000-0000-0000-0000-000000000001/c8888888-0000-0000-0000-000000000001/ORD-2026-088/${cleanFilename}`;

    setTimeout(() => {
      setIsUploading(false);
      setUploadComplete(true);
      setUploadedStoragePath(targetPath);
    }, 1200);
  };

  // Execute Presigned URL Edge Function Simulation
  const handleExecutePresignSimulation = () => {
    setIsExecutingPresign(true);
    setPresignResult(null);

    setTimeout(() => {
      setIsExecutingPresign(false);

      if (callerRole === 'unauthorized') {
        setPresignResult({
          status: 403,
          success: false,
          error: 'Forbidden: You are not an active team member of this tailor atelier.',
          headers: { 'Content-Type': 'application/json' },
        });
        return;
      }

      const shopId = 'a0000000-0000-0000-0000-000000000001';
      const customerId = 'c8888888-0000-0000-0000-000000000001';
      const orderId = 'ORD-2026-088';
      const filename = 'fitting_suit_front_drape.jpg';
      const storagePath = `${shopId}/${customerId}/${orderId}/${filename}`;
      const expiresAt = new Date(Date.now() + 900 * 1000).toISOString();
      const mockToken = 'eyJhY3Rpb24iOiJ1cGxvYWQiLCJleHAiOjE3NzE5MjM0MDB9.5kL9qZ_hmac_sig_vault';

      setPresignResult({
        status: 200,
        success: true,
        action: presignAction,
        bucket: 'customer-fitting-vault',
        storagePath,
        signedUrl: `https://xyzproject.supabase.co/storage/v1/object/upload/sign/customer-fitting-vault/${storagePath}?token=${mockToken}`,
        expiresInSeconds: 900,
        expiresAt,
        requestedBy: {
          userId: 'u4444444-0000-0000-0000-000000000001',
          role: callerRole,
          shopId,
        },
      });
    }, 450);
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl p-5 space-y-6 shadow-sm text-slate-800">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Private Media Vault & Client Biometric Privacy Service
              <span className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-mono font-bold border border-amber-200 uppercase">
                15-Min Presigned TTL
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Private Supabase Storage bucket (`customer-fitting-vault`), authorized Edge Function presigning, and client-side canvas face obfuscation.
            </p>
          </div>
        </div>

        {/* Top View Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
          <button
            id="tab-privacy-canvas"
            onClick={() => setActiveTab('privacy_canvas')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'privacy_canvas'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Client Face-Blur Studio
          </button>
          <button
            id="tab-edge-lab"
            onClick={() => setActiveTab('edge_function_lab')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'edge_function_lab'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Presigned Edge Function Lab
          </button>
          <button
            id="tab-code-specs"
            onClick={() => setActiveTab('code_specs')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'code_specs'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Code & Policy Specs
          </button>
        </div>
      </div>

      {/* VIEW 1: CLIENT-SIDE FACE-BLUR & FITTING VAULT STUDIO */}
      {activeTab === 'privacy_canvas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Canvas Preview (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-emerald-600" />
                Mobile Device In-Memory Canvas (Zero Network Leakage)
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                  isFaceBlurEnabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {isFaceBlurEnabled ? 'Biometrics Obfuscated' : 'Raw Face Visible'}
              </span>
            </div>

            {/* Main Interactive Canvas */}
            <div className="relative bg-slate-900 rounded-xl overflow-hidden border border-slate-200 shadow-md flex items-center justify-center p-2 min-h-[420px]">
              <canvas
                ref={canvasRef}
                className="rounded-lg shadow-sm max-w-full h-auto object-contain"
              />

              {/* Real-time Badge Overlay */}
              <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-xs text-white px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isFaceBlurEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                  }`}
                />
                <span>{selectedPreset.client}</span>
              </div>

              {/* Bucket Target Indicator */}
              <div className="absolute bottom-4 right-4 bg-slate-900/85 backdrop-blur-xs text-slate-300 px-3 py-1.5 rounded-lg border border-slate-700 text-[10px] font-mono flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-amber-400" />
                <span>bucket: customer-fitting-vault (Private)</span>
              </div>
            </div>

            {/* Presets Selection */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-600 block">
                Select Fitting Session Sample:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {FITTING_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setSelectedPreset(preset)}
                    className={`p-2.5 rounded-lg text-left border text-xs transition-all ${
                      selectedPreset.id === preset.id
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-bold truncate">{preset.name}</div>
                    <div className="text-[10px] opacity-75">{preset.category}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Privacy Controls & Secure Upload Simulation (5 Cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Biometric Privacy Toggle Card */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Biometric Privacy Shield
                  </span>
                </div>
                {/* Switch */}
                <button
                  id="btn-toggle-face-blur"
                  onClick={() => setIsFaceBlurEnabled(!isFaceBlurEnabled)}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                    isFaceBlurEnabled
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  {isFaceBlurEnabled ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{isFaceBlurEnabled ? 'Face Blur: ACTIVE' : 'Face Blur: OFF'}</span>
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                When enabled, client facial features are blurred in local device RAM using HTML5 / Skia Canvas <strong>before</strong> the media is compressed or sent across the network.
              </p>

              {/* Obfuscation Styles */}
              {isFaceBlurEnabled && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Obfuscation Algorithm:
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 text-xs font-medium">
                      <button
                        onClick={() => setBlurStyle('gaussian')}
                        className={`p-2 rounded-lg border text-center transition-all ${
                          blurStyle === 'gaussian'
                            ? 'bg-white border-emerald-600 text-emerald-800 font-bold shadow-2xs'
                            : 'bg-slate-100 border-slate-200 text-slate-600'
                        }`}
                      >
                        Gaussian
                      </button>
                      <button
                        onClick={() => setBlurStyle('pixelate')}
                        className={`p-2 rounded-lg border text-center transition-all ${
                          blurStyle === 'pixelate'
                            ? 'bg-white border-emerald-600 text-emerald-800 font-bold shadow-2xs'
                            : 'bg-slate-100 border-slate-200 text-slate-600'
                        }`}
                      >
                        8-bit Mosaic
                      </button>
                      <button
                        onClick={() => setBlurStyle('silhouette')}
                        className={`p-2 rounded-lg border text-center transition-all ${
                          blurStyle === 'silhouette'
                            ? 'bg-white border-emerald-600 text-emerald-800 font-bold shadow-2xs'
                            : 'bg-slate-100 border-slate-200 text-slate-600'
                        }`}
                      >
                        Silhouette
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1">
                      <span>Blur Filter Density:</span>
                      <span className="font-mono text-emerald-700">{blurIntensity}px</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="50"
                      value={blurIntensity}
                      onChange={(e) => setBlurIntensity(Number(e.target.value))}
                      className="w-full accent-emerald-600"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Direct Upload Execution Card */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-indigo-600" />
                  Presigned Upload Pipeline
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-medium">
                  HTTP PUT -&gt; Supabase
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-200/80">
                  <span className="text-slate-500">Destination Bucket:</span>
                  <span className="font-mono font-bold text-slate-800">customer-fitting-vault</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/80">
                  <span className="text-slate-500">Bucket Access:</span>
                  <span className="font-mono font-bold text-rose-700 bg-rose-50 px-1.5 rounded">
                    private (0 public reads)
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Presign TTL:</span>
                  <span className="font-mono font-bold text-emerald-700">15 minutes (900s)</span>
                </div>
              </div>

              <button
                id="btn-simulate-upload"
                onClick={handleSimulateSecureUpload}
                disabled={isUploading}
                className="w-full py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-all shadow-xs flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Requesting 15-min Presign & Uploading...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Upload Obfuscated Media to Vault</span>
                  </>
                )}
              </button>

              {uploadComplete && (
                <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-xs space-y-1 animate-fadeIn">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Securely Stored in Private Vault</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 font-mono break-all pt-1">
                    Path: {uploadedStoragePath}
                  </p>
                  <p className="text-[10px] text-slate-500 pt-0.5">
                    Protected by shop RLS policies. Only authorized shop staff can generate download tokens.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: SERVERLESS PRESIGNED EDGE FUNCTION LAB */}
      {activeTab === 'edge_function_lab' && (
        <div className="space-y-6">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-indigo-600" />
                Edge Function Authorization & Presigned URL Simulator
              </h3>
              <p className="text-xs text-slate-500">
                Endpoint: <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-800">/functions/v1/fitting-vault-presign</code>
              </p>
            </div>

            <button
              id="btn-exec-presign"
              onClick={handleExecutePresignSimulation}
              disabled={isExecutingPresign}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-xs transition-all"
            >
              {isExecutingPresign ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>Invoke Presign Edge Function</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Configuration Controls (4 Cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                  Request Parameters:
                </span>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Caller Authentication State:
                  </label>
                  <select
                    value={callerRole}
                    onChange={(e) => setCallerRole(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs px-2.5 py-2 rounded-lg font-mono"
                  >
                    <option value="master_tailor">Master Tailor (Authorized)</option>
                    <option value="cutter">Cutter / Staff (Authorized)</option>
                    <option value="owner">Atelier Owner (Authorized)</option>
                    <option value="unauthorized">External Client / Unauthorized (403 Forbidden)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Presigned Action:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setPresignAction('upload')}
                      className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                        presignAction === 'upload'
                          ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      createSignedUploadUrl
                    </button>
                    <button
                      onClick={() => setPresignAction('download')}
                      className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                        presignAction === 'download'
                          ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      createSignedUrl (Read)
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-[11px] text-amber-900 space-y-1">
                  <div className="font-bold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> 15-Minute Expiry Enforcement
                  </div>
                  <p>
                    Presigned tokens expire exactly 900 seconds post-issuance. Stale download tokens cannot be cached or leaked publicly.
                  </p>
                </div>
              </div>
            </div>

            {/* Edge Function Output & Token JSON Inspector (8 Cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-[#0F172A] p-4 rounded-xl border border-slate-800 text-slate-300 space-y-3 font-mono text-xs shadow-inner">
                <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
                  <span className="flex items-center gap-2 font-bold text-slate-200 text-[11px]">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" /> HTTP Response Payload
                  </span>
                  {presignResult && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                        presignResult.status === 200
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-950 text-rose-400 border border-rose-800'
                      }`}
                    >
                      HTTP {presignResult.status} {presignResult.status === 200 ? 'OK' : 'FORBIDDEN'}
                    </span>
                  )}
                </div>

                {presignResult ? (
                  <pre className="text-emerald-300 overflow-x-auto max-h-72 leading-relaxed">
                    <code>{JSON.stringify(presignResult, null, 2)}</code>
                  </pre>
                ) : (
                  <div className="py-12 text-center text-slate-500 space-y-1 font-sans">
                    <Terminal className="w-6 h-6 text-slate-600 mx-auto mb-1" />
                    <p className="text-xs">Click "Invoke Presign Edge Function" to test token minting.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: FULL CODE & POLICY SPECIFICATIONS */}
      {activeTab === 'code_specs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Module Component:
              </span>
              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
                <button
                  onClick={() => setCodeSubTab('sql')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    codeSubTab === 'sql'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  1. Storage Bucket & RLS SQL
                </button>
                <button
                  onClick={() => setCodeSubTab('edge_function')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    codeSubTab === 'edge_function'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  2. Presigned Edge Function (Deno)
                </button>
                <button
                  onClick={() => setCodeSubTab('mobile_blur')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    codeSubTab === 'mobile_blur'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  3. Client Face-Blur Hook
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const code =
                    codeSubTab === 'sql'
                      ? STORAGE_BUCKET_SQL
                      : codeSubTab === 'edge_function'
                      ? EDGE_FUNCTION_PRESIGN_CODE
                      : MOBILE_CLIENT_FACE_BLUR_CODE;
                  copyToClipboard(code, `vault-${codeSubTab}`);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-200 shadow-xs transition-all"
              >
                {copiedKey === `vault-${codeSubTab}` ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  const code =
                    codeSubTab === 'sql'
                      ? STORAGE_BUCKET_SQL
                      : codeSubTab === 'edge_function'
                      ? EDGE_FUNCTION_PRESIGN_CODE
                      : MOBILE_CLIENT_FACE_BLUR_CODE;
                  const filename =
                    codeSubTab === 'sql'
                      ? 'storage_bucket_policies.sql'
                      : codeSubTab === 'edge_function'
                      ? 'fitting_vault_presign.ts'
                      : 'client_face_blur_service.ts';
                  downloadFile(code, filename);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#0F172A] hover:bg-slate-800 text-white rounded-lg shadow-xs transition-all"
              >
                <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Download File</span>
              </button>
            </div>
          </div>

          <div className="bg-[#0F172A] p-4 rounded-xl border border-slate-800 overflow-x-auto max-h-[520px] font-mono text-xs leading-relaxed text-emerald-200 shadow-inner">
            <pre>
              <code>
                {codeSubTab === 'sql' && STORAGE_BUCKET_SQL}
                {codeSubTab === 'edge_function' && EDGE_FUNCTION_PRESIGN_CODE}
                {codeSubTab === 'mobile_blur' && MOBILE_CLIENT_FACE_BLUR_CODE}
              </code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
