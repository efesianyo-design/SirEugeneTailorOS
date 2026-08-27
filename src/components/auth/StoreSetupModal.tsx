/**
 * TailorOS Store Setup & Tenant Creation Flow
 * "Add Your Shop (Step 1 of 2)"
 */

import React, { useState } from 'react';
import {
  Store,
  Scissors,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  MapPin,
  Phone,
  MessageSquare,
  Mail,
  DollarSign,
  Layers,
  Crown,
  AlertCircle
} from 'lucide-react';
import { TenantStore } from '../../types/authTenantTypes';

interface StoreSetupModalProps {
  isOpen: boolean;
  prefilledPhone: string;
  onCompleteSetup: (newStore: TenantStore) => void;
}

export function StoreSetupModal({
  isOpen,
  prefilledPhone,
  onCompleteSetup
}: StoreSetupModalProps) {
  // Form State
  const [shopName, setShopName] = useState('');
  const [shopCode, setShopCode] = useState('');
  const [shopType, setShopType] = useState<'Workshop' | 'Boutique' | 'Both'>('Both');
  const [stitchingFor, setStitchingFor] = useState<'Gents' | 'Ladies' | 'Both'>('Both');
  const [contactNumber, setContactNumber] = useState(prefilledPhone || '+233 24 555 1000');
  const [sameAsContact, setSameAsContact] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState(prefilledPhone || '+233 24 555 1000');
  const [emailAddress, setEmailAddress] = useState('');
  const [physicalAddress, setPhysicalAddress] = useState('');
  const [operatingCurrency, setOperatingCurrency] = useState<'GHS' | 'USD' | 'NGN' | 'KES' | 'GBP' | 'EUR'>('GHS');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  // Auto generate shop code when typing shop name if empty
  const handleNameChange = (val: string) => {
    setShopName(val);
    if (!shopCode || shopCode.startsWith('SHOP-')) {
      const words = val.trim().split(/\s+/).filter(Boolean);
      let initials = words.map((w) => w[0]).join('').toUpperCase();
      if (initials.length < 2) initials = val.slice(0, 3).toUpperCase();
      if (initials) {
        setShopCode(`${initials}-HQ`);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) {
      setErrorMessage('Please enter your atelier or brand name.');
      return;
    }
    if (!physicalAddress.trim()) {
      setErrorMessage('Please enter your shop or workshop address.');
      return;
    }

    const createdStore: TenantStore = {
      id: `store-${Date.now()}`,
      name: shopName.trim(),
      code: shopCode.trim() || 'ATELIER-01',
      shopType,
      stitchingFor,
      phone: contactNumber.trim(),
      whatsapp: sameAsContact ? contactNumber.trim() : whatsappNumber.trim(),
      email: emailAddress.trim() || 'contact@tailoros.app',
      address: physicalAddress.trim(),
      currency: operatingCurrency,
      isPrimary: true,
      ownerId: `user-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      ordersCount: 0,
      activeStaffCount: 1,
      subscriptionPlan: 'Pro Atelier',
      subscriptionStatus: 'active'
    };

    onCompleteSetup(createdStore);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl text-slate-900 overflow-hidden flex flex-col my-auto border border-slate-200 animate-scaleUp">
        
        {/* Header */}
        <div className="bg-[#0B1120] p-5 text-white border-b border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-black text-white">Add Your Shop</h2>
                  <span className="text-[10px] bg-amber-400/20 text-amber-300 font-mono font-bold px-2 py-0.5 rounded-full border border-amber-400/30">
                    Step 1 of 2
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Set up your primary bespoke atelier tenant & preferences
                </p>
              </div>
            </div>
            <Crown className="w-5 h-5 text-amber-400 fill-amber-400" />
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Row 1: Shop Name & Code */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">
                Shop / Brand Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. SirEugeneStitches"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-400 focus:outline-none font-semibold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Shop Code
              </label>
              <input
                type="text"
                value={shopCode}
                onChange={(e) => setShopCode(e.target.value.toUpperCase())}
                placeholder="e.g. SES-HQ"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-400 focus:outline-none font-mono font-bold text-slate-900"
              />
            </div>
          </div>

          {/* Row 2: Shop Type & Stitching For */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Shop Type</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
                {(['Workshop', 'Boutique', 'Both'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setShopType(t)}
                    className={`py-1.5 rounded-lg font-bold text-[11px] transition-all ${
                      shopType === t
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Stitching For</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
                {(['Gents', 'Ladies', 'Both'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStitchingFor(s)}
                    className={`py-1.5 rounded-lg font-bold text-[11px] transition-all ${
                      stitchingFor === s
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Contact Number & WhatsApp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-500" />
                Contact Telephone
              </label>
              <input
                type="tel"
                required
                value={contactNumber}
                onChange={(e) => {
                  setContactNumber(e.target.value);
                  if (sameAsContact) setWhatsappNumber(e.target.value);
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 font-semibold"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-slate-700 flex items-center gap-1">
                  <MessageSquare className="w-3 h-3 text-emerald-600" />
                  WhatsApp Number
                </label>
                <label className="flex items-center gap-1 text-[10px] text-slate-500 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameAsContact}
                    onChange={(e) => {
                      setSameAsContact(e.target.checked);
                      if (e.target.checked) setWhatsappNumber(contactNumber);
                    }}
                    className="rounded text-amber-500 focus:ring-amber-400"
                  />
                  <span>Same</span>
                </label>
              </div>
              <input
                type="tel"
                disabled={sameAsContact}
                value={sameAsContact ? contactNumber : whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900 disabled:opacity-70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 font-semibold"
              />
            </div>
          </div>

          {/* Row 4: Email & Operating Currency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-500" />
                Email Address
              </label>
              <input
                type="email"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                placeholder="atelier@sireugenestitches.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-400 focus:outline-none text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-amber-600" />
                Operating Billing Currency
              </label>
              <select
                value={operatingCurrency}
                onChange={(e) => setOperatingCurrency(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 text-slate-900"
              >
                <option value="GHS">GHS - Ghanaian Cedi (₵)</option>
                <option value="NGN">NGN - Nigerian Naira (₦)</option>
                <option value="USD">USD - US Dollar ($)</option>
                <option value="KES">KES - Kenyan Shilling (KSh)</option>
                <option value="GBP">GBP - British Pound (£)</option>
                <option value="EUR">EUR - Euro (€)</option>
              </select>
            </div>
          </div>

          {/* Row 5: Physical Address */}
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-rose-500" />
              Physical Address / Studio Location <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={physicalAddress}
              onChange={(e) => setPhysicalAddress(e.target.value)}
              placeholder="e.g. Airport Residential Area / Nkonya Enclave, Accra"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-amber-400 focus:outline-none font-semibold text-slate-900"
            />
          </div>

          {/* Value proposition pill */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-2.5 text-slate-800">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="text-[11px] leading-tight">
              <span className="font-bold">Tenant Isolation Guaranteed:</span> Your bespoke measurements, customer contacts, and orders remain strictly private to your brand.
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black rounded-2xl shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.98]"
            >
              <span>Create Atelier & Launch TailorOS</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
