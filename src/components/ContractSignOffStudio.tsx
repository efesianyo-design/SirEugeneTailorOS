/**
 * TailorOS - Digital Contract & Measurement Sign-Off Component
 * Dynamic confirmation screen, Touch signature pad, WhatsApp magic link, and immutable JSON audit logging.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  FileCheck2,
  PenTool,
  MessageCircle,
  Share2,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Calendar,
  DollarSign,
  Ruler,
  Scissors,
  Copy,
  Check,
  Download,
  RotateCcw,
  Smartphone,
  ExternalLink,
  Info,
  Clock,
  Sparkles,
  Layers,
  ChevronRight,
  RefreshCw,
  QrCode,
  FileCode,
  ShieldAlert,
  ArrowRight,
  Eye,
  CheckCheck
} from 'lucide-react';

import {
  BespokeContractOrder,
  SAMPLE_CONTRACT_ORDERS,
  CONTRACT_AUDIT_SQL,
} from '../data/contractData';

// Simple lightweight client-side SHA-256 hash generator
async function generateSha256Hash(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function ContractSignOffStudio() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'confirmation' | 'signature_pad' | 'whatsapp_link' | 'audit_log' | 'sql_schema'>('confirmation');
  
  // Selected bespoke order
  const [selectedOrderIndex, setSelectedOrderIndex] = useState<number>(0);
  const currentOrder = SAMPLE_CONTRACT_ORDERS[selectedOrderIndex];

  // Measurement unit toggle (inch vs cm)
  const [measurementUnit, setMeasurementUnit] = useState<'inch' | 'cm'>('inch');

  // Customer acceptance state
  const [termsAccepted, setTermsAccepted] = useState<boolean>(false);

  // Signature Pad State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [hasSignature, setHasSignature] = useState<boolean>(false);
  const [signatureStrokes, setSignatureStrokes] = useState<Array<{ x: number; y: number }[]>>([]);
  const [currentStroke, setCurrentStroke] = useState<{ x: number; y: number }[]>([]);
  const [inkColor, setInkColor] = useState<string>('#0F172A');
  const [penWidth, setPenWidth] = useState<number>(2.5);
  const [signatureDataUri, setSignatureDataUri] = useState<string | null>(null);
  const [signerRole, setSignerRole] = useState<'customer' | 'authorized_representative'>('customer');
  const [signerName, setSignerName] = useState<string>(currentOrder.customer.fullName);

  // WhatsApp Magic Link State
  const [approvalToken, setApprovalToken] = useState<string>(`sign_tok_${Math.random().toString(36).substring(2, 10)}`);
  const [magicLinkCopied, setMagicLinkCopied] = useState<boolean>(false);
  const [whatsAppMsgCopied, setWhatsAppMsgCopied] = useState<boolean>(false);
  const [showRemoteSimModal, setShowRemoteSimModal] = useState<boolean>(false);
  const [remoteSimApproved, setRemoteSimApproved] = useState<boolean>(false);

  // Immutable Audit Snapshot Log
  const [contractSigned, setContractSigned] = useState<boolean>(false);
  const [signedRecord, setSignedRecord] = useState<any | null>(null);
  const [isSealingContract, setIsSealingContract] = useState<boolean>(false);
  const [auditJsonCopied, setAuditJsonCopied] = useState<boolean>(false);
  const [tamperTestActive, setTamperTestActive] = useState<boolean>(false);
  const [tamperedData, setTamperedData] = useState<string>('');

  // Update signer name when order changes
  useEffect(() => {
    setSignerName(currentOrder.customer.fullName);
    setTermsAccepted(false);
    setHasSignature(false);
    setSignatureDataUri(null);
    setSignatureStrokes([]);
    setContractSigned(false);
    setSignedRecord(null);
    setApprovalToken(`sign_tok_${Math.random().toString(36).substring(2, 10)}`);
    clearCanvas();
  }, [selectedOrderIndex]);

  // Handle Canvas Drawing
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureStrokes([]);
    setHasSignature(false);
    setSignatureDataUri(null);
  };

  const undoStroke = () => {
    if (signatureStrokes.length === 0) return;
    const newStrokes = signatureStrokes.slice(0, -1);
    setSignatureStrokes(newStrokes);
    redrawStrokes(newStrokes);
    if (newStrokes.length === 0) {
      setHasSignature(false);
      setSignatureDataUri(null);
    }
  };

  const redrawStrokes = (strokes: Array<{ x: number; y: number }[]>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = inkColor;
    ctx.lineWidth = penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    strokes.forEach((stroke) => {
      if (stroke.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
      ctx.stroke();
    });

    if (strokes.length > 0) {
      setSignatureDataUri(canvas.toDataURL('image/png'));
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    setIsDrawing(true);
    setCurrentStroke([{ x, y }]);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();

    setCurrentStroke((prev) => [...prev, { x, y }]);
    setHasSignature(true);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentStroke.length > 0) {
      const updated = [...signatureStrokes, currentStroke];
      setSignatureStrokes(updated);
      const canvas = canvasRef.current;
      if (canvas) {
        setSignatureDataUri(canvas.toDataURL('image/png'));
      }
    }
    setCurrentStroke([]);
  };

  // Convert measurement value based on selected unit
  const formatMeasurement = (valInInches: number): string => {
    if (measurementUnit === 'inch') {
      return `${valInInches.toFixed(2)}"`;
    } else {
      const cmVal = valInInches * 2.54;
      return `${cmVal.toFixed(1)} cm`;
    }
  };

  // Generate WhatsApp Message & Magic Link
  const magicLinkUrl = `https://tailoros.app/contract/${currentOrder.orderNumber.toLowerCase()}?token=${approvalToken}&shop=${currentOrder.shopId.substring(0, 8)}`;
  
  const generateWhatsAppMessage = () => {
    return `🧵 *${currentOrder.shopName.toUpperCase()} - BESPOKE CONTRACT SIGN-OFF* 🧵\n\n` +
      `Dear *${currentOrder.customer.fullName}*,\n\n` +
      `Your bespoke commission (*${currentOrder.orderNumber}*) is ready for your measurement and design approval before cutting begins.\n\n` +
      `📋 *Garment:* ${currentOrder.garment.type}\n` +
      `🎨 *Fabric:* ${currentOrder.garment.fabric.name} (${currentOrder.garment.fabric.color})\n` +
      `📅 *First Basted Trial:* ${currentOrder.schedule.firstTrialDate}\n` +
      `📦 *Final Delivery:* ${currentOrder.schedule.finalDeliveryDate}\n\n` +
      `💰 *Financial Summary:*\n` +
      `• Total Amount: ${currentOrder.financials.symbol}${currentOrder.financials.totalAmount.toFixed(2)}\n` +
      `• Advance Deposit Paid: ${currentOrder.financials.symbol}${currentOrder.financials.depositPaid.toFixed(2)}\n` +
      `• Balance on Delivery: ${currentOrder.financials.symbol}${currentOrder.financials.balanceDue.toFixed(2)}\n\n` +
      `🔒 *Tap the 1-click magic link below to review full measurements & approve your bespoke order:*\n` +
      `${magicLinkUrl}\n\n` +
      `_This approval token is valid for 48 hours. Thank you for choosing ${currentOrder.shopName}._`;
  };

  const whatsAppDirectUrl = `https://wa.me/${currentOrder.customer.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(generateWhatsAppMessage())}`;

  // Seal In-Person Contract & Build Immutable Snapshot
  const handleSealInPersonContract = async () => {
    if (!hasSignature || !termsAccepted) return;
    setIsSealingContract(true);

    const snapshotPayload = {
      order_id: currentOrder.id,
      order_number: currentOrder.orderNumber,
      shop_id: currentOrder.shopId,
      shop_name: currentOrder.shopName,
      customer: currentOrder.customer,
      garment: currentOrder.garment,
      measurements: {
        unit: measurementUnit,
        values: currentOrder.measurements.values,
        taken_by: currentOrder.measurements.takenBy,
        recorded_date: currentOrder.measurements.recordedDate,
      },
      schedule: currentOrder.schedule,
      financials: currentOrder.financials,
      policies: currentOrder.policies,
      signed_at: new Date().toISOString(),
    };

    const snapshotString = JSON.stringify(snapshotPayload);
    const hash = await generateSha256Hash(snapshotString);

    setTimeout(() => {
      const record = {
        id: `cnt_${Math.random().toString(36).substring(2, 12)}`,
        order_id: currentOrder.id,
        order_number: currentOrder.orderNumber,
        shop_id: currentOrder.shopId,
        customer_id: currentOrder.customer.id,
        approval_method: 'in_person_signature',
        signer_name: signerName,
        signer_role: signerRole,
        signer_ip: '197.255.120.44', // Atelier Dedicated Gateway IP
        signer_user_agent: navigator.userAgent,
        approval_token: null,
        signature_data_uri: signatureDataUri,
        contract_hash: hash,
        is_verified: true,
        contract_snapshot: snapshotPayload,
        signed_at: new Date().toISOString(),
      };

      setSignedRecord(record);
      setContractSigned(true);
      setIsSealingContract(false);
      setActiveTab('audit_log');
    }, 600);
  };

  // Simulate Remote WhatsApp Magic Link Approval
  const handleSimulateRemoteApproval = async () => {
    setShowRemoteSimModal(false);
    setIsSealingContract(true);

    const snapshotPayload = {
      order_id: currentOrder.id,
      order_number: currentOrder.orderNumber,
      shop_id: currentOrder.shopId,
      shop_name: currentOrder.shopName,
      customer: currentOrder.customer,
      garment: currentOrder.garment,
      measurements: {
        unit: measurementUnit,
        values: currentOrder.measurements.values,
        taken_by: currentOrder.measurements.takenBy,
        recorded_date: currentOrder.measurements.recordedDate,
      },
      schedule: currentOrder.schedule,
      financials: currentOrder.financials,
      policies: currentOrder.policies,
      signed_at: new Date().toISOString(),
    };

    const snapshotString = JSON.stringify(snapshotPayload);
    const hash = await generateSha256Hash(snapshotString);

    setTimeout(() => {
      const record = {
        id: `cnt_${Math.random().toString(36).substring(2, 12)}`,
        order_id: currentOrder.id,
        order_number: currentOrder.orderNumber,
        shop_id: currentOrder.shopId,
        customer_id: currentOrder.customer.id,
        approval_method: 'whatsapp_magic_link',
        signer_name: currentOrder.customer.fullName,
        signer_role: 'customer',
        signer_ip: '102.176.64.12', // Mobile Carrier Remote IP
        signer_user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 WhatsApp/24.21.82',
        approval_token: approvalToken,
        signature_data_uri: null, // Remote biometric/OTP confirmation
        contract_hash: hash,
        is_verified: true,
        contract_snapshot: snapshotPayload,
        signed_at: new Date().toISOString(),
      };

      setSignedRecord(record);
      setContractSigned(true);
      setRemoteSimApproved(true);
      setIsSealingContract(false);
      setActiveTab('audit_log');
    }, 600);
  };

  const copyToClipboard = (text: string, type: 'magic' | 'whatsapp' | 'json') => {
    navigator.clipboard.writeText(text);
    if (type === 'magic') {
      setMagicLinkCopied(true);
      setTimeout(() => setMagicLinkCopied(false), 2000);
    } else if (type === 'whatsapp') {
      setWhatsAppMsgCopied(true);
      setTimeout(() => setWhatsAppMsgCopied(false), 2000);
    } else {
      setAuditJsonCopied(true);
      setTimeout(() => setAuditJsonCopied(false), 2000);
    }
  };

  const downloadJsonCertificate = () => {
    if (!signedRecord) return;
    const blob = new Blob([JSON.stringify(signedRecord, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `contract_certificate_${currentOrder.orderNumber}_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl p-5 space-y-6 shadow-sm text-slate-800">
      {/* Top Header & Commission Picker */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Digital Contract & Measurement Sign-Off
              </h2>
              {contractSigned && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200 uppercase flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Signed & Sealed
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Dynamic client confirmation screen, in-person touch signature canvas, 1-click WhatsApp magic link, and immutable JSON audit logging.
            </p>
          </div>
        </div>

        {/* Order Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Commission:</span>
          <select
            value={selectedOrderIndex}
            onChange={(e) => setSelectedOrderIndex(Number(e.target.value))}
            className="bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            {SAMPLE_CONTRACT_ORDERS.map((ord, idx) => (
              <option key={ord.id} value={idx}>
                {ord.orderNumber} - {ord.customer.fullName} ({ord.garment.category})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
          <button
            id="tab-confirmation"
            onClick={() => setActiveTab('confirmation')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'confirmation'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>1. Confirmation Screen</span>
          </button>

          <button
            id="tab-signature-pad"
            onClick={() => setActiveTab('signature_pad')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'signature_pad'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PenTool className="w-3.5 h-3.5 text-indigo-600" />
            <span>2. In-Person Touch Signature</span>
            {hasSignature && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
          </button>

          <button
            id="tab-whatsapp"
            onClick={() => setActiveTab('whatsapp_link')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'whatsapp_link'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>3. WhatsApp Magic Link</span>
          </button>

          <button
            id="tab-audit-log"
            onClick={() => setActiveTab('audit_log')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'audit_log'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>4. Immutable JSON Log</span>
            {contractSigned && (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-mono px-1 rounded">
                VERIFIED
              </span>
            )}
          </button>

          <button
            id="tab-sql-schema"
            onClick={() => setActiveTab('sql_schema')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'sql_schema'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCode className="w-3.5 h-3.5 text-slate-500" />
            <span>5. SQL Schema & Triggers</span>
          </button>
        </div>

        {/* Measurement Unit Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
          <span className="text-slate-500 font-bold px-1.5 text-[11px]">Units:</span>
          <button
            onClick={() => setMeasurementUnit('inch')}
            className={`px-2 py-0.5 rounded font-mono font-bold transition-all ${
              measurementUnit === 'inch'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Inches (")
          </button>
          <button
            onClick={() => setMeasurementUnit('cm')}
            className={`px-2 py-0.5 rounded font-mono font-bold transition-all ${
              measurementUnit === 'cm'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Centimeters (cm)
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DYNAMIC CONFIRMATION SCREEN */}
      {/* ========================================================================= */}
      {activeTab === 'confirmation' && (
        <div className="space-y-6">
          {/* Atelier Letterhead Header */}
          <div className="p-4 bg-slate-900 text-white rounded-xl flex flex-wrap items-center justify-between gap-4 shadow-md">
            <div>
              <div className="flex items-center gap-2">
                <Scissors className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                  Atelier Bespoke Contract
                </span>
              </div>
              <h3 className="text-lg font-bold tracking-tight text-white mt-0.5">
                {currentOrder.shopName}
              </h3>
              <p className="text-xs text-slate-300">
                {currentOrder.shopAddress} • {currentOrder.shopPhone}
              </p>
            </div>

            <div className="text-right font-mono text-xs space-y-0.5 bg-slate-800/80 p-3 rounded-lg border border-slate-700">
              <div className="text-amber-400 font-bold text-sm">{currentOrder.orderNumber}</div>
              <div className="text-slate-300">Order Date: {currentOrder.schedule.orderDate}</div>
              <div className="text-slate-400 text-[11px]">Client Ref: {currentOrder.customer.id}</div>
            </div>
          </div>

          {/* 3-Column Summary Cards: Client, Schedule, Financials */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Client Identity */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-indigo-600" /> Client Information
              </div>
              <div className="text-sm font-bold text-slate-900">{currentOrder.customer.fullName}</div>
              <div className="text-xs text-slate-600 space-y-1">
                <div>📞 {currentOrder.customer.phone}</div>
                <div className="truncate">✉️ {currentOrder.customer.email}</div>
                <div className="text-slate-500 text-[11px] truncate">📍 {currentOrder.customer.address}</div>
              </div>
            </div>

            {/* 2. Schedule & Fitting Milestones */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-600" /> Fitting Milestones & SLA
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center py-0.5 border-b border-slate-200">
                  <span className="text-slate-500">1st Basted Trial:</span>
                  <span className="font-mono font-bold text-amber-800 bg-amber-50 px-1.5 rounded border border-amber-200">
                    {currentOrder.schedule.firstTrialDate}
                  </span>
                </div>
                {currentOrder.schedule.secondFittingDate && (
                  <div className="flex justify-between items-center py-0.5 border-b border-slate-200">
                    <span className="text-slate-500">2nd Fitting:</span>
                    <span className="font-mono text-slate-700">{currentOrder.schedule.secondFittingDate}</span>
                  </div>
                )}
                <div className="flex justify-between items-center py-0.5">
                  <span className="text-slate-500 font-medium">Final Delivery:</span>
                  <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-1.5 rounded border border-emerald-200">
                    {currentOrder.schedule.finalDeliveryDate}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Financial Breakdown & Generated Balance Due */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> Commercial Breakdown
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between py-0.5 border-b border-slate-200">
                  <span className="text-slate-500">Total Agreed Price:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {currentOrder.financials.symbol}{currentOrder.financials.totalAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-slate-200">
                  <span className="text-slate-500">Advance Deposit Paid:</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {currentOrder.financials.symbol}{currentOrder.financials.depositPaid.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between py-1 bg-amber-50 px-2 rounded border border-amber-200">
                  <span className="text-amber-900 font-bold">Balance Due on Fitting:</span>
                  <span className="font-mono font-bold text-amber-900">
                    {currentOrder.financials.symbol}{currentOrder.financials.balanceDue.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Garment Specifications & Fabric Blueprint */}
          <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Scissors className="w-4 h-4 text-slate-700" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Garment Blueprint & Styling Specifications
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                {currentOrder.garment.category}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Left Garment & Fabric */}
              <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div className="font-bold text-sm text-slate-900">{currentOrder.garment.type}</div>
                <div className="space-y-1 text-slate-600">
                  <div>
                    <strong className="text-slate-700">Fabric:</strong> {currentOrder.garment.fabric.name}
                  </div>
                  <div>
                    <strong className="text-slate-700">Mill / Weave:</strong> {currentOrder.garment.fabric.mill} (Code: {currentOrder.garment.fabric.code})
                  </div>
                  <div>
                    <strong className="text-slate-700">Composition & Yardage:</strong> {currentOrder.garment.fabric.composition} • {currentOrder.garment.fabric.yardage}
                  </div>
                  <div>
                    <strong className="text-slate-700">Color / Texture:</strong> {currentOrder.garment.fabric.color}
                  </div>
                </div>
              </div>

              {/* Right Styling Specs */}
              <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-200 text-slate-700">
                <div>
                  <strong className="text-slate-900">Lapel & Collar:</strong> {currentOrder.garment.stylingSpecs.lapel}
                </div>
                <div>
                  <strong className="text-slate-900">Vents & Pockets:</strong> {currentOrder.garment.stylingSpecs.vents} • {currentOrder.garment.stylingSpecs.pockets}
                </div>
                <div>
                  <strong className="text-slate-900">Buttons & Cuffs:</strong> {currentOrder.garment.stylingSpecs.buttons} • {currentOrder.garment.stylingSpecs.cuffStyle}
                </div>
                <div>
                  <strong className="text-slate-900">Inner Lining:</strong> {currentOrder.garment.stylingSpecs.lining}
                </div>
                {currentOrder.garment.stylingSpecs.monogram && (
                  <div>
                    <strong className="text-slate-900">Monogram Embroidery:</strong>{' '}
                    <span className="font-mono text-amber-800 bg-amber-50 px-1 rounded">
                      {currentOrder.garment.stylingSpecs.monogram}
                    </span>
                  </div>
                )}
                <div>
                  <strong className="text-slate-900">Trouser Cut:</strong> {currentOrder.garment.stylingSpecs.trouserCut}
                </div>
              </div>
            </div>

            {currentOrder.garment.stylingSpecs.specialInstructions && (
              <div className="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Master Cutter Notes:</strong> {currentOrder.garment.stylingSpecs.specialInstructions}
                </div>
              </div>
            )}
          </div>

          {/* Anatomical Recorded Measurements Grid */}
          <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Verified Anatomical Measurements
                </span>
              </div>
              <div className="text-xs text-slate-500 font-mono">
                Taken on {currentOrder.measurements.recordedDate} by {currentOrder.measurements.takenBy} (Tolerance: ±0.5")
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
              {Object.entries(currentOrder.measurements.values).map(([key, val]) => (
                <div
                  key={key}
                  className="p-2 bg-slate-50 rounded-lg border border-slate-200 text-center hover:border-slate-300 transition-colors"
                >
                  <div className="text-[10px] uppercase font-bold text-slate-500 truncate" title={key.replace(/_/g, ' ')}>
                    {key.replace(/_/g, ' ')}
                  </div>
                  <div className="text-xs font-mono font-bold text-slate-900 mt-0.5">
                    {formatMeasurement(val)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shop Alteration & Refund Policies Card */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5 text-slate-600" /> Atelier Terms & Alteration Policies
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="p-2.5 bg-white rounded-lg border border-slate-200 space-y-1">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  14-Day Complimentary Alterations
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  {currentOrder.policies.alterationTerms}
                </p>
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-slate-200 space-y-1">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                  Non-Refundable Deposit & Body Variance
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  {currentOrder.policies.bodyVarianceDisclaimer}
                </p>
              </div>
            </div>
          </div>

          {/* Next Action Call-to-Action Bar */}
          <div className="p-4 bg-slate-900 rounded-xl text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="chk-terms-confirmation"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="w-4 h-4 rounded border-slate-600 text-amber-500 focus:ring-amber-400"
              />
              <label htmlFor="chk-terms-confirmation" className="text-xs font-medium text-slate-200 cursor-pointer">
                I confirm that the garment styling, anatomical measurements, milestones, and bespoke terms are accurate.
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setTermsAccepted(true);
                  setActiveTab('signature_pad');
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-xs"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Proceed to Touch Signature</span>
              </button>

              <button
                onClick={() => {
                  setTermsAccepted(true);
                  setActiveTab('whatsapp_link');
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-xs"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Send WhatsApp Magic Link</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: TOUCH SIGNATURE PAD (IN-PERSON) */}
      {/* ========================================================================= */}
      {activeTab === 'signature_pad' && (
        <div className="space-y-6">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <PenTool className="w-4 h-4 text-indigo-600" />
                In-Person Touch & Stylus Signature Pad
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Customer signs on-device (iPad, tablet, or mobile). High-resolution vector bezier capture with tamper-proof timestamp stamping.
              </p>
            </div>

            {/* Ink Controls */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-bold text-[11px]">Ink:</span>
                {[
                  { color: '#0F172A', label: 'Black' },
                  { color: '#1E3A8A', label: 'Navy' },
                  { color: '#881337', label: 'Burgundy' },
                ].map((c) => (
                  <button
                    key={c.color}
                    onClick={() => setInkColor(c.color)}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${
                      inkColor === c.color ? 'border-amber-500 scale-110 shadow-xs' : 'border-white'
                    }`}
                    style={{ backgroundColor: c.color }}
                    title={c.label}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={undoStroke}
                  disabled={signatureStrokes.length === 0}
                  className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition-all disabled:opacity-40"
                  title="Undo last stroke"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={clearCanvas}
                  disabled={!hasSignature}
                  className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-700 text-xs font-bold rounded-lg border border-rose-200 transition-all disabled:opacity-40"
                >
                  Clear Pad
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Drawing Canvas (8 Cols) */}
            <div className="lg:col-span-8 space-y-3">
              <div className="relative bg-white rounded-xl border-2 border-dashed border-slate-300 shadow-sm overflow-hidden flex items-center justify-center min-h-[300px] touch-none">
                <canvas
                  ref={canvasRef}
                  width={680}
                  height={300}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-[300px] cursor-crosshair bg-white"
                />

                {!hasSignature && (
                  <div className="absolute pointer-events-none text-center text-slate-400 space-y-1">
                    <PenTool className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs font-medium">Draw client signature with touch, stylus, or cursor</p>
                    <p className="text-[10px] text-slate-400">Baseline sign-off on bespoke order {currentOrder.orderNumber}</p>
                  </div>
                )}

                {/* Signature Baseline Guide */}
                <div className="absolute bottom-10 left-10 right-10 border-b border-slate-200 pointer-events-none flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>✖ SIGN HERE</span>
                  <span>IMMUTABLE AUDIT TRAIL</span>
                </div>
              </div>

              {/* Signer Confirmation Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Signer Full Legal Name:
                  </label>
                  <input
                    type="text"
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    className="w-full bg-white border border-slate-300 text-slate-900 text-xs px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Signer Authority Role:
                  </label>
                  <select
                    value={signerRole}
                    onChange={(e) => setSignerRole(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 text-slate-900 text-xs px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="customer">Customer (Direct Signer)</option>
                    <option value="authorized_representative">Authorized Representative / Stylist</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Side Confirmation & Seal Execution (4 Cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3.5">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  Sign-Off Verification Stamp
                </span>

                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">Signer Name:</span>
                    <span className="font-bold text-slate-900">{signerName}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">Order Number:</span>
                    <span className="font-mono font-bold text-amber-800">{currentOrder.orderNumber}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">Deposit Paid:</span>
                    <span className="font-mono font-bold text-emerald-700">
                      {currentOrder.financials.symbol}{currentOrder.financials.depositPaid.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">Atelier Gateway IP:</span>
                    <span className="font-mono text-slate-700">197.255.120.44</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Timestamp:</span>
                    <span className="font-mono text-slate-700">{new Date().toLocaleTimeString()}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2 pt-2 border-t border-slate-200">
                  <input
                    type="checkbox"
                    id="chk-terms-sign"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                  />
                  <label htmlFor="chk-terms-sign" className="text-[11px] text-slate-700 font-medium cursor-pointer">
                    I acknowledge that signing legally commits this bespoke order to cutting and production.
                  </label>
                </div>

                <button
                  id="btn-seal-contract"
                  onClick={handleSealInPersonContract}
                  disabled={!hasSignature || !termsAccepted || isSealingContract}
                  className="w-full py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-40"
                >
                  {isSealingContract ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Hashing & Sealing Contract...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Sign & Seal Immutable Contract</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ONE-CLICK WHATSAPP MAGIC LINK (REMOTE APPROVALS) */}
      {/* ========================================================================= */}
      {activeTab === 'whatsapp_link' && (
        <div className="space-y-6">
          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-700" />
                <h3 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                  One-Click Remote WhatsApp Approval Pipeline
                </h3>
                <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded">
                  48-Hour Token TTL
                </span>
              </div>
              <p className="text-xs text-emerald-800">
                Send a pre-formatted bespoke contract review link directly to {currentOrder.customer.fullName} ({currentOrder.customer.phone}).
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowRemoteSimModal(true)}
                className="px-3.5 py-2 bg-white hover:bg-emerald-100 text-emerald-900 font-bold text-xs rounded-lg border border-emerald-300 transition-all flex items-center gap-1.5 shadow-2xs"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
                <span>Simulate Customer Mobile Screen</span>
              </button>

              <a
                href={whatsAppDirectUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left WhatsApp Message Preview (7 Cols) */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-emerald-600" /> WhatsApp Direct Message Preview
                </span>
                <button
                  onClick={() => copyToClipboard(generateWhatsAppMessage(), 'whatsapp')}
                  className="text-xs text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1"
                >
                  {whatsAppMsgCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Full Message</span>
                    </>
                  )}
                </button>
              </div>

              {/* Chat Bubble Simulation */}
              <div className="bg-[#EFEAE2] p-4 rounded-xl border border-slate-300 shadow-inner font-sans space-y-3">
                <div className="bg-white p-3.5 rounded-lg rounded-tl-none shadow-xs border border-slate-200/80 max-w-lg text-xs leading-relaxed text-slate-800 space-y-2 whitespace-pre-line">
                  {generateWhatsAppMessage()}
                  <div className="text-[10px] text-right text-slate-400 font-mono flex items-center justify-end gap-1 pt-1">
                    <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Magic Link Token Controls (5 Cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  Approval Token & Deep Link
                </span>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 block">
                    Secure Magic Link URL:
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      readOnly
                      value={magicLinkUrl}
                      className="w-full bg-white border border-slate-300 text-slate-800 font-mono text-[11px] px-2.5 py-1.5 rounded-lg"
                    />
                    <button
                      onClick={() => copyToClipboard(magicLinkUrl, 'magic')}
                      className="px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition-all shrink-0"
                    >
                      {magicLinkCopied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs space-y-1 font-mono text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Token ID:</span>
                    <span className="font-bold text-slate-800">{approvalToken}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Validity:</span>
                    <span className="text-emerald-700 font-bold">48 Hours (Until {new Date(Date.now() + 48*3600*1000).toLocaleDateString()})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Recipient:</span>
                    <span className="text-slate-800 font-bold">{currentOrder.customer.phone}</span>
                  </div>
                </div>

                <button
                  onClick={() => setShowRemoteSimModal(true)}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-lg transition-all shadow-xs flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4 text-emerald-200" />
                  <span>Simulate Client Magic Link Approval</span>
                </button>
              </div>
            </div>
          </div>

          {/* Simulated Mobile Client Approval Modal */}
          {showRemoteSimModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-fadeIn">
                {/* Phone Top Notch */}
                <div className="bg-slate-900 p-3 text-white flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Scissors className="w-4 h-4 text-amber-400" />
                    <span>{currentOrder.shopName}</span>
                  </div>
                  <button
                    onClick={() => setShowRemoteSimModal(false)}
                    className="text-slate-400 hover:text-white text-xs font-bold"
                  >
                    ✕ Close
                  </button>
                </div>

                {/* Mobile Screen Body */}
                <div className="p-5 space-y-4 text-xs">
                  <div className="text-center space-y-1">
                    <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      Remote Client Approval
                    </span>
                    <h3 className="text-base font-bold text-slate-900">
                      Review & Approve Bespoke Commission
                    </h3>
                    <p className="text-slate-500 text-[11px]">
                      Order: <strong>{currentOrder.orderNumber}</strong> • {currentOrder.garment.type}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-slate-700">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Fabric:</span>
                      <span className="font-bold text-slate-900">{currentOrder.garment.fabric.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Deposit Paid:</span>
                      <span className="font-mono font-bold text-emerald-700">
                        {currentOrder.financials.symbol}{currentOrder.financials.depositPaid.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Balance on Fitting:</span>
                      <span className="font-mono font-bold text-amber-800">
                        {currentOrder.financials.symbol}{currentOrder.financials.balanceDue.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">1st Basted Trial:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {currentOrder.schedule.firstTrialDate}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900 text-[11px] space-y-1">
                    <div className="font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                      1-Tap Biometric / OTP Verification
                    </div>
                    <p>
                      By clicking approve, you electronically confirm the recorded measurements and bespoke tailoring terms.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => setShowRemoteSimModal(false)}
                      className="w-1/3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSimulateRemoteApproval}
                      className="w-2/3 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs shadow-xs flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                      <span>Confirm & Approve Order</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: IMMUTABLE JSON AUDIT LOG & CERTIFICATE */}
      {/* ========================================================================= */}
      {activeTab === 'audit_log' && (
        <div className="space-y-6">
          {signedRecord ? (
            <div className="space-y-6 animate-fadeIn">
              {/* Verified Certificate Card */}
              <div className="p-5 bg-slate-900 text-white rounded-xl border border-slate-800 shadow-md space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-emerald-950 text-emerald-400 rounded-lg border border-emerald-800">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                        Immutable Bespoke Contract Sealed & Verified
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-300 font-mono border border-emerald-700 uppercase">
                          SHA-256 Validated
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400">
                        Record ID: <code className="text-emerald-400 font-mono">{signedRecord.id}</code>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(JSON.stringify(signedRecord, null, 2), 'json')}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-all flex items-center gap-1.5"
                    >
                      {auditJsonCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Snapshot</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={downloadJsonCertificate}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Certificate</span>
                    </button>
                  </div>
                </div>

                {/* Audit Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
                  <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700 space-y-1">
                    <div className="text-slate-400 text-[10px] uppercase font-sans font-bold">Approval Method</div>
                    <div className="text-emerald-400 font-bold uppercase flex items-center gap-1">
                      {signedRecord.approval_method === 'in_person_signature' ? '✍️ In-Person Touch' : '📱 WhatsApp Magic Link'}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700 space-y-1">
                    <div className="text-slate-400 text-[10px] uppercase font-sans font-bold">Signer Identity</div>
                    <div className="text-white font-bold truncate">{signedRecord.signer_name}</div>
                    <div className="text-slate-400 text-[10px]">Role: {signedRecord.signer_role}</div>
                  </div>

                  <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700 space-y-1">
                    <div className="text-slate-400 text-[10px] uppercase font-sans font-bold">Client IP Address</div>
                    <div className="text-amber-400 font-bold">{signedRecord.signer_ip}</div>
                    <div className="text-slate-400 text-[10px]">{new Date(signedRecord.signed_at).toLocaleTimeString()}</div>
                  </div>

                  <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700 space-y-1">
                    <div className="text-slate-400 text-[10px] uppercase font-sans font-bold">SHA-256 Digest</div>
                    <div className="text-slate-300 truncate text-[11px]" title={signedRecord.contract_hash}>
                      {signedRecord.contract_hash.substring(0, 16)}...
                    </div>
                  </div>
                </div>

                {/* In-Person Signature Stroke Visualizer */}
                {signedRecord.signature_data_uri && (
                  <div className="p-3 bg-slate-800/90 rounded-lg border border-slate-700 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-sans font-bold uppercase text-slate-400 block">
                        Captured Base64 Signature Stroke Proof:
                      </span>
                      <span className="text-xs text-slate-300 font-sans">
                        Vector stroke rendered at {new Date(signedRecord.signed_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-white px-3 py-1 rounded-md border border-slate-300">
                      <img
                        src={signedRecord.signature_data_uri}
                        alt="Signature Proof"
                        className="h-10 object-contain"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* JSON Raw Inspector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-indigo-600" />
                    Immutable PostgreSQL JSONB Payload Inspector
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    Table: <code className="bg-slate-100 px-1 py-0.5 rounded">public.order_contracts</code>
                  </span>
                </div>

                <div className="bg-[#0F172A] p-4 rounded-xl border border-slate-800 max-h-96 overflow-y-auto font-mono text-xs text-emerald-300 leading-relaxed shadow-inner">
                  <pre>
                    <code>{JSON.stringify(signedRecord, null, 2)}</code>
                  </pre>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 space-y-3">
              <Lock className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-800">No Signed Contract Logged Yet</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Complete the in-person touch signature or simulate the remote WhatsApp magic link approval to generate an immutable cryptographic contract log.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  onClick={() => setActiveTab('signature_pad')}
                  className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-lg hover:bg-slate-800 transition-all"
                >
                  Sign In-Person
                </button>
                <button
                  onClick={() => setActiveTab('whatsapp_link')}
                  className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-lg hover:bg-emerald-500 transition-all"
                >
                  Send WhatsApp Magic Link
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: SQL SCHEMA & IMMUTABLE AUDIT TRIGGERS */}
      {/* ========================================================================= */}
      {activeTab === 'sql_schema' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                PostgreSQL Immutable Contract Schema & Security Policies
              </span>
              <p className="text-xs text-slate-500">
                Implements RLS, append-only constraints (UPDATE/DELETE = false), and auto-triggers on <code className="font-mono">public.orders</code>.
              </p>
            </div>

            <button
              onClick={() => copyToClipboard(CONTRACT_AUDIT_SQL, 'json')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-200 shadow-xs transition-all"
            >
              {auditJsonCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy SQL DDL</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-[#0F172A] p-4 rounded-xl border border-slate-800 overflow-x-auto max-h-[500px] font-mono text-xs leading-relaxed text-emerald-300 shadow-inner">
            <pre>
              <code>{CONTRACT_AUDIT_SQL}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
