/**
 * TailorOS Phone Authentication & 4-Digit OTP Verification Flow
 * Supports International Country Picker, WhatsApp OTP delivery, and Auto-Fill testing
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Phone,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  RefreshCw,
  Search,
  Scissors
} from 'lucide-react';
import { COUNTRIES, CountryItem } from '../../data/countryCodes';

interface PhoneAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode: 'signup' | 'login';
  registeredPhones: string[];
  onAuthSuccess: (phoneWithCode: string, isNewAccount: boolean) => void;
}

export function PhoneAuthModal({
  isOpen,
  onClose,
  initialMode,
  registeredPhones,
  onAuthSuccess
}: PhoneAuthModalProps) {
  // Step: 'phone_input' | 'otp_verify'
  const [step, setStep] = useState<'phone_input' | 'otp_verify'>('phone_input');
  const [mode, setMode] = useState<'signup' | 'login'>(initialMode);

  // Country Selection
  const [selectedCountry, setSelectedCountry] = useState<CountryItem>(COUNTRIES[0]); // Default Ghana +233
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  // Phone Input State
  const [rawPhone, setRawPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // OTP State (4 digits)
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('7429');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(45);
  const [isResending, setIsResending] = useState(false);

  // Ref for OTP inputs
  const otpInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  useEffect(() => {
    setMode(initialMode);
    setStep('phone_input');
    setRawPhone('');
    setPhoneError(null);
    setOtpDigits(['', '', '', '']);
  }, [initialMode, isOpen]);

  // Countdown timer for OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'otp_verify' && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((c) => c - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  if (!isOpen) return null;

  const fullPhone = `${selectedCountry.dialCode} ${rawPhone.trim()}`;
  const isRegistered = registeredPhones.some(
    (p) => p.replace(/\s+/g, '') === fullPhone.replace(/\s+/g, '') ||
           p.includes(rawPhone.replace(/\s+/g, ''))
  );

  const filteredCountries = COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.dialCode.includes(countrySearch)
  );

  // ---------------------------------------------------------------------------
  // Step 1: Phone Submission
  // ---------------------------------------------------------------------------
  const handleSendOtp = () => {
    const cleanNumber = rawPhone.replace(/\D/g, '');
    if (cleanNumber.length < 6) {
      setPhoneError('Please enter a valid mobile telephone number.');
      return;
    }
    setPhoneError(null);

    // Generate a fresh 4-digit code
    const randomCode = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(randomCode);
    setOtpDigits(['', '', '', '']);
    setCountdown(45);
    setStep('otp_verify');

    // Auto-focus first digit on next tick
    setTimeout(() => {
      otpInputRefs[0].current?.focus();
    }, 100);
  };

  // ---------------------------------------------------------------------------
  // Step 2: OTP Entry Handlers
  // ---------------------------------------------------------------------------
  const handleOtpChange = (index: number, val: string) => {
    const char = val.slice(-1); // take the last typed char
    if (!/^\d*$/.test(char)) return;

    const nextDigits = [...otpDigits];
    nextDigits[index] = char;
    setOtpDigits(nextDigits);
    setOtpError(null);

    if (char && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }

    // Auto submit if 4 digits are complete
    if (char && index === 3 && nextDigits.every((d) => d !== '')) {
      verifyOtp(nextDigits.join(''));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  const handleAutoFillOtp = () => {
    const digits = generatedOtp.split('');
    setOtpDigits(digits);
    setOtpError(null);
    setTimeout(() => {
      verifyOtp(generatedOtp);
    }, 300);
  };

  const verifyOtp = (enteredCode: string) => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      // For demo & realistic testing, allow matching generated OTP or 1234 / 7429
      if (enteredCode === generatedOtp || enteredCode === '1234' || enteredCode === '7429') {
        const isNewUser = mode === 'signup' && !isRegistered;
        onAuthSuccess(fullPhone, isNewUser);
      } else {
        setOtpError(`Invalid verification code. Use ${generatedOtp} for quick test.`);
      }
    }, 500);
  };

  const handleResendOtp = () => {
    setIsResending(true);
    const newCode = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(newCode);
    setCountdown(45);
    setTimeout(() => {
      setIsResending(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl text-slate-900 overflow-hidden flex flex-col animate-scaleUp border border-slate-200">
        
        {/* Top Header */}
        <div className="bg-[#0B1120] px-5 py-4 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">
                {step === 'phone_input'
                  ? mode === 'signup'
                    ? 'Create TailorOS Account'
                    : 'Log In to TailorOS'
                  : 'Enter 4-Digit Verification OTP'}
              </h3>
              <p className="text-[10px] text-amber-300 font-mono">
                {step === 'phone_input' ? 'Secure Mobile Authentication' : `Code sent to ${fullPhone}`}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* ----------------------------------------------------------------- */}
          {/* STEP 1: PHONE NUMBER INPUT */}
          {/* ----------------------------------------------------------------- */}
          {step === 'phone_input' && (
            <div className="space-y-4">
              {/* Mode Switcher Tabs */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    mode === 'signup'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  New Atelier (Sign Up)
                </button>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Existing Atelier (Log In)
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mobile Telephone / WhatsApp Number
                </label>
                
                <div className="flex gap-2 relative">
                  {/* Country Selector Dropdown Trigger */}
                  <button
                    type="button"
                    onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                    className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors shrink-0 text-xs font-bold"
                  >
                    <span className="text-base leading-none">{selectedCountry.flag}</span>
                    <span className="font-mono text-slate-800">{selectedCountry.dialCode}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>

                  {/* Phone Input */}
                  <input
                    type="tel"
                    value={rawPhone}
                    onChange={(e) => {
                      setRawPhone(e.target.value);
                      if (phoneError) setPhoneError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendOtp();
                    }}
                    placeholder={selectedCountry.placeholder}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 font-mono text-sm font-semibold text-slate-900"
                    autoFocus
                  />
                </div>

                {/* Country Search Dropdown */}
                {isCountryDropdownOpen && (
                  <div className="absolute left-6 right-6 mt-1 z-20 bg-white border border-slate-300 rounded-2xl shadow-xl p-2 max-h-56 overflow-y-auto animate-fadeIn">
                    <div className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-100 rounded-lg mb-2 text-xs">
                      <Search className="w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        placeholder="Search country or code..."
                        className="bg-transparent w-full focus:outline-none text-xs"
                      />
                    </div>
                    {filteredCountries.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => {
                          setSelectedCountry(country);
                          setIsCountryDropdownOpen(false);
                          setCountrySearch('');
                        }}
                        className="w-full flex items-center justify-between p-2 hover:bg-amber-50 rounded-lg text-xs transition-colors text-left"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{country.flag}</span>
                          <span className="font-semibold text-slate-800">{country.name}</span>
                        </div>
                        <span className="font-mono text-slate-500 font-bold">{country.dialCode}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Status Hint */}
              {rawPhone.trim().length >= 6 && (
                <div
                  className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                    isRegistered
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {isRegistered
                      ? 'Mobile number registered. Logging you in via OTP.'
                      : 'New number detected. Will proceed to shop creation after OTP.'}
                  </span>
                </div>
              )}

              {phoneError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{phoneError}</span>
                </div>
              )}

              {/* Fast Demo Autofill Helper */}
              <div className="pt-1">
                <span className="text-[10px] text-slate-400 block mb-1 font-semibold uppercase tracking-wider">
                  Test Quick-Fill
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCountry(COUNTRIES[0]);
                      setRawPhone('24 555 1000');
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-mono font-medium border border-slate-200"
                  >
                    Ghana Demo (+233 24 555 1000)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCountry(COUNTRIES[1]);
                      setRawPhone('803 999 8888');
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-mono font-medium border border-slate-200"
                  >
                    Nigeria (+234 803 999 8888)
                  </button>
                </div>
              </div>

              {/* Submit Phone Button */}
              <button
                type="button"
                onClick={handleSendOtp}
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.98]"
              >
                <span>Continue & Request OTP</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ----------------------------------------------------------------- */}
          {/* STEP 2: 4-DIGIT OTP VERIFICATION */}
          {/* ----------------------------------------------------------------- */}
          {step === 'otp_verify' && (
            <div className="space-y-5">
              <div className="text-center">
                <p className="text-xs text-slate-600">
                  Please enter the 4-digit code sent to
                </p>
                <p className="text-sm font-mono font-bold text-slate-900 mt-0.5">
                  {fullPhone}
                </p>
              </div>

              {/* 4 Digit Input Boxes */}
              <div className="flex justify-center gap-3">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={otpInputRefs[idx]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className={`w-14 h-14 text-center text-2xl font-black font-mono rounded-2xl border-2 transition-all ${
                      digit
                        ? 'border-amber-500 bg-amber-50/50 text-slate-950 shadow-sm'
                        : 'border-slate-300 bg-slate-50 text-slate-900 focus:border-amber-400 focus:bg-white'
                    }`}
                  />
                ))}
              </div>

              {/* Quick Auto-Fill Test Chip */}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-center">
                <span className="text-[11px] text-amber-900 block font-medium">
                  Simulated WhatsApp SMS Code
                </span>
                <button
                  type="button"
                  onClick={handleAutoFillOtp}
                  className="mt-1.5 px-3 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs rounded-xl shadow-xs inline-flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Click to auto-fill: [ {generatedOtp.split('').join(' ')} ]</span>
                </button>
              </div>

              {otpError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{otpError}</span>
                </div>
              )}

              {/* Resend & WhatsApp Option */}
              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                <button
                  type="button"
                  onClick={() => setStep('phone_input')}
                  className="flex items-center gap-1 hover:text-slate-800 font-semibold"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Number</span>
                </button>

                {countdown > 0 ? (
                  <span className="font-mono text-[11px]">Resend in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isResending}
                    className="font-bold text-amber-600 hover:text-amber-700 underline"
                  >
                    Resend Code
                  </button>
                )}
              </div>

              {/* Manual Verify Button */}
              <button
                type="button"
                onClick={() => verifyOtp(otpDigits.join(''))}
                disabled={isSubmitting || otpDigits.some((d) => !d)}
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-amber-300 font-black rounded-2xl shadow-lg flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying Code...</span>
                  </>
                ) : (
                  <>
                    <span>Verify & Access Atelier</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
