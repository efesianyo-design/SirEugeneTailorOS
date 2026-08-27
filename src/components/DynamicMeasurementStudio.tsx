/**
 * TailorOS - Dynamic Garment & Measurement Module
 * Workshop-hardened dark-mode measuring terminal with oversized dials,
 * custom garment template builder, dynamic field assignment, and instant fraction/cm conversions.
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Ruler,
  Scissors,
  Sparkles,
  Plus,
  Trash2,
  Edit3,
  Check,
  RotateCcw,
  Smartphone,
  Copy,
  Download,
  Share2,
  Printer,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Sliders,
  Maximize2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Layers,
  ArrowRight,
  Crown,
  Shirt,
  Briefcase,
  Flame,
  Compass,
  User,
  Search,
  Filter,
  Volume2,
  VolumeX,
  RefreshCw,
  Hash,
  Eye,
  Settings2,
  Mic,
  MicOff,
  Radio,
  CheckCheck,
  Wand2
} from 'lucide-react';

import {
  GarmentTemplate,
  MeasurementFieldDef,
  CustomerMeasurementSession,
  MASTER_MEASUREMENT_FIELDS,
  DEFAULT_GARMENT_TEMPLATES,
  INITIAL_MEASUREMENT_SESSIONS,
  formatFractionalInches,
  inchesToCm,
  cmToInches,
  formatDisplayMeasurement,
} from '../data/garmentMeasurementData';

import {
  VoiceToMeasurementModal,
  VoiceExtractionResult
} from './VoiceToMeasurementModal';

export function DynamicMeasurementStudio() {
  // Navigation Tabs: 'workshop_terminal' (Measure taking) | 'template_builder' (Create/edit garment templates) | 'client_sessions' (Saved measurement records)
  const [activeTab, setActiveTab] = useState<'workshop_terminal' | 'template_builder' | 'client_sessions'>('workshop_terminal');

  // Master Templates state (allows user-created custom templates)
  const [templates, setTemplates] = useState<GarmentTemplate[]>(DEFAULT_GARMENT_TEMPLATES);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tmpl_kaba_slit');

  // Master Fields state (allows adding new global fields)
  const [masterFields, setMasterFields] = useState<MeasurementFieldDef[]>(MASTER_MEASUREMENT_FIELDS);

  // Global Unit Toggle: 'inch' (with fractions) vs 'cm' (decimal)
  const [globalUnit, setGlobalUnit] = useState<'inch' | 'cm'>('inch');

  // Active Customer Measurement Session
  const [currentSession, setCurrentSession] = useState<CustomerMeasurementSession>(INITIAL_MEASUREMENT_SESSIONS[1]); // Default to Efua Kaba

  // Active Selected Field Index in the measuring workflow
  const [activeFieldIndex, setActiveFieldIndex] = useState<number>(0);

  // Keypad / Dial Input Buffer
  const [inputBuffer, setInputBuffer] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [flashFeedback, setFlashFeedback] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hands-free Voice-to-Measurement State
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);
  const [voicePopulatedKeys, setVoicePopulatedKeys] = useState<Set<string>>(new Set());
  const [voiceFieldMeta, setVoiceFieldMeta] = useState<Record<string, { spokenText: string; confidence: number; matchedReason: string }>>({});
  const [lastVoiceResult, setLastVoiceResult] = useState<VoiceExtractionResult | null>(null);
  const [showVoiceVerificationBanner, setShowVoiceVerificationBanner] = useState<boolean>(false);

  // Instant One-Off Custom Field Modal/Prompt State
  const [showAddOneOffModal, setShowAddOneOffModal] = useState<boolean>(false);
  const [newOneOffLabel, setNewOneOffLabel] = useState<string>('');
  const [newOneOffCategory, setNewOneOffCategory] = useState<'upper_body' | 'lower_body' | 'traditional' | 'specialized'>('traditional');
  const [newOneOffRegion, setNewOneOffRegion] = useState<MeasurementFieldDef['bodyRegion']>('chest_bust');
  const [newOneOffGuide, setNewOneOffGuide] = useState<string>('');

  // Template Builder State
  const [editingTemplate, setEditingTemplate] = useState<GarmentTemplate | null>(null);
  const [showTemplateModal, setShowTemplateModal] = useState<boolean>(false);
  const [templateSearchQuery, setTemplateSearchQuery] = useState<string>('');
  const [templateCategoryFilter, setTemplateCategoryFilter] = useState<string>('all');


  // Current Active Garment Template
  const activeTemplate = useMemo(() => {
    return templates.find((t) => t.id === selectedTemplateId) || templates[0];
  }, [templates, selectedTemplateId]);

  // Active Measurement Fields for the currently selected template + any session one-offs
  const activeFieldsList = useMemo(() => {
    const list: MeasurementFieldDef[] = [];
    const fieldMap = new Map<string, MeasurementFieldDef>();
    masterFields.forEach((f) => fieldMap.set(f.id, f));

    // Template configured fields in order
    activeTemplate.fieldIds.forEach((id) => {
      const field = fieldMap.get(id);
      if (field) list.push(field);
    });

    // Session-specific one-off custom fields
    if (currentSession.customFields && currentSession.customFields.length > 0) {
      currentSession.customFields.forEach((cf) => {
        list.push(cf);
      });
    }

    return list;
  }, [activeTemplate, masterFields, currentSession.customFields]);

  // Current active field being measured
  const currentActiveField = activeFieldsList[activeFieldIndex] || activeFieldsList[0];

  // Current active field value in standard inches
  const currentFieldValueInches = currentSession.values[currentActiveField?.key] ?? null;

  // Sync Input Buffer when active field changes
  useEffect(() => {
    if (!currentActiveField) return;
    const existingVal = currentSession.values[currentActiveField.key];
    if (existingVal !== undefined && existingVal !== null) {
      if (globalUnit === 'inch') {
        setInputBuffer(existingVal.toString());
      } else {
        setInputBuffer(inchesToCm(existingVal).toString());
      }
    } else {
      setInputBuffer('');
    }
  }, [activeFieldIndex, currentActiveField, globalUnit, currentSession.values]);

  // Show quick toast notification
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Play subtle feedback beep/click
  const triggerFeedback = () => {
    setFlashFeedback(true);
    setTimeout(() => setFlashFeedback(false), 150);

    if (soundEnabled && typeof window !== 'undefined' && 'AudioContext' in window) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(580, audioCtx.currentTime); // Soft workshop chime
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.08);
      } catch (e) {
        // AudioContext silent fallback
      }
    }
  };

  // Set measurement value for a specific field
  const setMeasurementValue = (fieldKey: string, valInInches: number) => {
    setCurrentSession((prev) => ({
      ...prev,
      values: {
        ...prev.values,
        [fieldKey]: Number(valInInches.toFixed(3)),
      },
    }));
  };

  // Numpad button tap handler
  const handleKeypadPress = (key: string) => {
    triggerFeedback();

    if (key === 'CLEAR') {
      setInputBuffer('');
      if (currentActiveField) {
        const updated = { ...currentSession.values };
        delete updated[currentActiveField.key];
        setCurrentSession((prev) => ({ ...prev, values: updated }));
      }
      return;
    }

    if (key === 'BACKSPACE') {
      setInputBuffer((prev) => prev.slice(0, -1));
      return;
    }

    if (key === '.') {
      if (inputBuffer.includes('.')) return;
      setInputBuffer((prev) => (prev === '' ? '0.' : prev + '.'));
      return;
    }

    // Number keys 0-9
    const newBuf = inputBuffer + key;
    setInputBuffer(newBuf);

    // Auto-commit numerical value in inches
    const num = parseFloat(newBuf);
    if (!isNaN(num) && currentActiveField) {
      const inInches = globalUnit === 'cm' ? cmToInches(num) : num;
      setMeasurementValue(currentActiveField.key, inInches);
    }
  };

  // Quick Fraction Modifier Add/Subtract (e.g. +1/2", +1/4", -1/4", +1")
  const handleFractionModifier = (deltaInInches: number) => {
    triggerFeedback();
    if (!currentActiveField) return;

    let currentVal = currentSession.values[currentActiveField.key] || 0;
    let nextVal = Math.max(0, currentVal + deltaInInches);
    nextVal = Number(nextVal.toFixed(3));

    setMeasurementValue(currentActiveField.key, nextVal);
    if (globalUnit === 'inch') {
      setInputBuffer(nextVal.toString());
    } else {
      setInputBuffer(inchesToCm(nextVal).toString());
    }
  };

  // Quick Direct Fraction Setter (e.g. snap to 34 + 1/2 = 34.5)
  const handleDirectFractionSet = (fractionValue: number) => {
    triggerFeedback();
    if (!currentActiveField) return;

    let currentVal = currentSession.values[currentActiveField.key] || 0;
    const whole = Math.floor(currentVal);
    const newVal = Number((whole + fractionValue).toFixed(3));

    setMeasurementValue(currentActiveField.key, newVal);
    if (globalUnit === 'inch') {
      setInputBuffer(newVal.toString());
    } else {
      setInputBuffer(inchesToCm(newVal).toString());
    }
  };

  // Advance to next or previous field
  const handleNextField = () => {
    triggerFeedback();
    if (activeFieldIndex < activeFieldsList.length - 1) {
      setActiveFieldIndex(activeFieldIndex + 1);
    } else {
      triggerToast('All template measurements complete!');
    }
  };

  const handlePrevField = () => {
    triggerFeedback();
    if (activeFieldIndex > 0) {
      setActiveFieldIndex(activeFieldIndex - 1);
    }
  };

  // Change Garment Template for the active session
  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    setActiveFieldIndex(0);
    const tmpl = templates.find((t) => t.id === templateId);
    if (tmpl) {
      setCurrentSession((prev) => ({
        ...prev,
        templateId: tmpl.id,
        templateName: tmpl.name,
      }));
      triggerToast(`Switched to ${tmpl.name}`);
    }
  };

  // Hands-free Voice Extraction Apply Handler
  const handleApplyExtractedMeasurements = (result: VoiceExtractionResult) => {
    const updatedValues = { ...currentSession.values };
    const newPopulatedKeys = new Set(voicePopulatedKeys);
    const newMeta = { ...voiceFieldMeta };

    result.extractedFields.forEach((extracted) => {
      updatedValues[extracted.fieldKey] = extracted.valueInches;
      newPopulatedKeys.add(extracted.fieldKey);
      newMeta[extracted.fieldKey] = {
        spokenText: extracted.originalSpokenText,
        confidence: extracted.confidence,
        matchedReason: extracted.matchedReason,
      };
    });

    setCurrentSession((prev) => ({
      ...prev,
      values: updatedValues,
    }));

    setVoicePopulatedKeys(newPopulatedKeys);
    setVoiceFieldMeta(newMeta);
    setLastVoiceResult(result);
    setShowVoiceVerificationBanner(true);

    // Jump to the first extracted field
    const firstMatchedIdx = activeFieldsList.findIndex((f) => newPopulatedKeys.has(f.key));
    if (firstMatchedIdx !== -1) {
      setActiveFieldIndex(firstMatchedIdx);
    }

    triggerToast(`🎙️ Voice Extracted: ${result.extractedFields.length} measurement points applied!`);
    triggerFeedback();
  };

  // Verify / Clear single field voice highlight
  const handleConfirmSingleFieldVerification = (fieldKey: string) => {
    setVoicePopulatedKeys((prev) => {
      const next = new Set(prev);
      next.delete(fieldKey);
      return next;
    });
    triggerToast('Measurement point verified & locked ✓');
  };

  // Confirm All Voice Highlights
  const handleConfirmAllVoiceVerified = () => {
    setVoicePopulatedKeys(new Set());
    setShowVoiceVerificationBanner(false);
    triggerToast('All voice measurements confirmed & verified ✓');
  };

  // Dismiss Voice Banner
  const handleDismissVoiceHighlights = () => {
    setShowVoiceVerificationBanner(false);
  };

  // Create One-Off Custom Measurement Field
  const handleCreateOneOffField = () => {
    if (!newOneOffLabel.trim()) return;

    const customKey = `custom_${newOneOffLabel.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now().toString().slice(-4)}`;
    const newField: MeasurementFieldDef = {
      id: `f_${customKey}`,
      key: customKey,
      label: newOneOffLabel.trim(),
      category: newOneOffCategory,
      description: newOneOffGuide.trim() || 'Instant one-off bespoke measurement field.',
      defaultUnit: 'inch',
      minValInches: 1,
      maxValInches: 80,
      stepInches: 0.25,
      anatomicalGuide: newOneOffGuide.trim() || 'Custom bespoke point.',
      bodyRegion: newOneOffRegion,
      isCustom: true,
    };

    setCurrentSession((prev) => ({
      ...prev,
      customFields: [...(prev.customFields || []), newField],
    }));

    setNewOneOffLabel('');
    setNewOneOffGuide('');
    setShowAddOneOffModal(false);

    // Jump directly to the newly added field
    setTimeout(() => {
      setActiveFieldIndex(activeFieldsList.length);
      triggerToast(`Added custom point: "${newField.label}"`);
    }, 100);
  };

  // Remove One-Off Field
  const handleRemoveOneOffField = (fieldId: string, fieldKey: string) => {
    setCurrentSession((prev) => {
      const updatedFields = (prev.customFields || []).filter((f) => f.id !== fieldId);
      const updatedValues = { ...prev.values };
      delete updatedValues[fieldKey];
      return {
        ...prev,
        customFields: updatedFields,
        values: updatedValues,
      };
    });
    setActiveFieldIndex(0);
    triggerToast('Removed custom measurement point.');
  };

  // Template Builder Save/Update
  const handleSaveTemplate = (savedTemplate: GarmentTemplate) => {
    if (templates.some((t) => t.id === savedTemplate.id)) {
      setTemplates((prev) => prev.map((t) => (t.id === savedTemplate.id ? savedTemplate : t)));
      triggerToast(`Updated template: ${savedTemplate.name}`);
    } else {
      setTemplates((prev) => [savedTemplate, ...prev]);
      triggerToast(`Created new template: ${savedTemplate.name}`);
    }
    setShowTemplateModal(false);
    setEditingTemplate(null);
  };

  const handleDeleteTemplate = (templateId: string) => {
    if (templates.length <= 1) {
      alert('Must have at least one template');
      return;
    }
    setTemplates((prev) => prev.filter((t) => t.id !== templateId));
    if (selectedTemplateId === templateId) {
      setSelectedTemplateId(templates[0].id);
    }
    triggerToast('Template removed.');
  };

  // Copy WhatsApp Summary
  const generateWhatsAppSummary = () => {
    let text = `📐 *${activeTemplate.name.toUpperCase()} - MEASUREMENT PROFILE* 📐\n\n`;
    text += `👤 *Customer:* ${currentSession.customerName} (${currentSession.customerPhone})\n`;
    text += `📅 *Date Taken:* ${currentSession.date} by ${currentSession.takenBy}\n`;
    text += `⚙️ *Standard Unit:* ${globalUnit === 'inch' ? 'Inches (Fractional)' : 'Centimeters (Metric)'}\n\n`;
    text += `*--- VERIFIED MEASUREMENTS ---*\n`;

    activeFieldsList.forEach((field, idx) => {
      const val = currentSession.values[field.key];
      const valDisplay = val !== undefined ? formatDisplayMeasurement(val, globalUnit) : 'Not recorded';
      text += `${idx + 1}. *${field.label}:* ${valDisplay}\n`;
    });

    if (activeTemplate.cuttingNotes) {
      text += `\n✂️ *Master Cutter Notes:* ${activeTemplate.cuttingNotes}\n`;
    }

    return text;
  };

  const handleCopyWhatsApp = () => {
    navigator.clipboard.writeText(generateWhatsAppSummary());
    triggerToast('Copied measurements to clipboard!');
  };

  const handleExportJson = () => {
    const payload = {
      session: currentSession,
      template: activeTemplate,
      measuredValues: currentSession.values,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `measurements_${currentSession.customerName.replace(/\s+/g, '_')}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast('Downloaded JSON specification!');
  };

  // Calculate completion percentage
  const totalFields = activeFieldsList.length;
  const recordedFieldsCount = activeFieldsList.filter((f) => currentSession.values[f.key] !== undefined && currentSession.values[f.key] !== null).length;
  const progressPercent = totalFields > 0 ? Math.round((recordedFieldsCount / totalFields) * 100) : 0;

  return (
    <div className="flex flex-col h-full bg-[#090D16] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-5 text-slate-100 shadow-2xl antialiased select-none">
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-500 text-slate-950 font-bold px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 animate-bounce text-xs">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Workshop Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20 shadow-inner">
            <Ruler className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                Dynamic Garment & Measurement Module
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono font-bold tracking-wider uppercase">
                Workshop Dial Mode
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Custom garment templates (Kaba & Slit, Agbada, Tuxedo), dynamic measurement fields, oversized one-handed numeric dial, and instant Inch/Cm conversion.
            </p>
          </div>
        </div>

        {/* Global Controls: Unit Switcher + Sound Toggle */}
        <div className="flex items-center gap-3">
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-lg border text-xs transition-colors ${
              soundEnabled
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title={soundEnabled ? 'Audio feedback active' : 'Muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* GLOBAL INCHES <-> CENTIMETERS CONVERSION TOGGLE */}
          <div className="flex items-center p-1 bg-slate-900 border border-slate-700 rounded-lg shadow-inner">
            <span className="text-[11px] font-bold text-slate-400 px-2 uppercase tracking-wider">Unit:</span>
            <button
              id="btn-unit-inches"
              onClick={() => {
                setGlobalUnit('inch');
                triggerToast('Switched to Inches (Fractional 1/8")');
              }}
              className={`px-3 py-1 text-xs font-mono font-bold rounded-md transition-all ${
                globalUnit === 'inch'
                  ? 'bg-amber-500 text-slate-950 shadow-md scale-102'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Inches (Fractional)
            </button>
            <button
              id="btn-unit-cm"
              onClick={() => {
                setGlobalUnit('cm');
                triggerToast('Switched to Centimeters (Metric)');
              }}
              className={`px-3 py-1 text-xs font-mono font-bold rounded-md transition-all ${
                globalUnit === 'cm'
                  ? 'bg-emerald-500 text-slate-950 shadow-md scale-102'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Centimeters (cm)
            </button>
          </div>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800/80">
        <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 rounded-lg border border-slate-800">
          <button
            id="tab-workshop-terminal"
            onClick={() => setActiveTab('workshop_terminal')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'workshop_terminal'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>1. Workshop Measuring Terminal</span>
          </button>

          <button
            id="tab-template-builder"
            onClick={() => setActiveTab('template_builder')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'template_builder'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>2. Garment Template Builder ({templates.length})</span>
          </button>

          <button
            id="tab-client-sessions"
            onClick={() => setActiveTab('client_sessions')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'client_sessions'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>3. Client Records & History</span>
          </button>
        </div>

        {/* Garment Template Switcher (Quick Pill Selector) */}
        {activeTab === 'workshop_terminal' && (
          <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider shrink-0">Style:</span>
            {templates.map((tmpl) => (
              <button
                key={tmpl.id}
                onClick={() => handleSelectTemplate(tmpl.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all border ${
                  selectedTemplateId === tmpl.id
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                }`}
              >
                {tmpl.name.split(' (')[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* VIEW 1: WORKSHOP MEASURING TERMINAL (DARK-MODE & OVERSIZED NUMERIC KEYPAD) */}
      {/* ========================================================================= */}
      {activeTab === 'workshop_terminal' && (
        <div className="space-y-4">
          {/* Customer Bar & Session Progress */}
          <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-amber-400">
                {currentSession.customerName.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{currentSession.customerName}</span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                    {currentSession.customerPhone}
                  </span>
                  <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-800/60 px-2 py-0.5 rounded-full font-bold">
                    {activeTemplate.name}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                  <span>Cutter: {currentSession.takenBy}</span>
                  <span>•</span>
                  <span>Date: {currentSession.date}</span>
                </div>
              </div>
            </div>

            {/* Progress Gauge */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs font-mono font-bold text-emerald-400">
                  {recordedFieldsCount} / {totalFields} Recorded ({progressPercent}%)
                </div>
                <div className="w-36 h-2 bg-slate-800 rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2">
                {/* HANDS-FREE VOICE-TO-MEASUREMENT BUTTON */}
                <button
                  id="btn-open-voice-studio"
                  onClick={() => setShowVoiceModal(true)}
                  className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-lg shadow-md flex items-center gap-1.5 transition-all active:scale-95 animate-pulse"
                  title="Dictate measurements by voice"
                >
                  <Mic className="w-4 h-4" />
                  <span>Hands-Free Voice Dictate</span>
                </button>

                <button
                  onClick={handleCopyWhatsApp}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg border border-slate-700 transition-colors"
                  title="Copy WhatsApp Summary"
                >
                  <Share2 className="w-4 h-4 text-emerald-400" />
                </button>
                <button
                  onClick={handleExportJson}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg border border-slate-700 transition-colors"
                  title="Export JSON"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                </button>
              </div>
            </div>
          </div>

          {/* HANDS-FREE VOICE VERIFICATION BANNER */}
          {showVoiceVerificationBanner && lastVoiceResult && (
            <div className="p-3.5 bg-[#0A1628] rounded-xl border-2 border-emerald-500/80 text-xs shadow-lg flex flex-wrap items-center justify-between gap-3 animate-fadeIn">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg shrink-0">
                  <Mic className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <strong className="text-white font-bold">
                      Voice Dictation Verified ({lastVoiceResult.extractedFields.length} Points Applied)
                    </strong>
                    <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-1.5 py-0.2 rounded font-mono">
                      {lastVoiceResult.transcriptionEngine}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px] truncate mt-0.5 font-mono">
                    Spoken: &quot;{lastVoiceResult.rawTranscript}&quot;
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowVoiceModal(true)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold rounded-lg border border-slate-700 transition-colors"
                >
                  Review Transcript
                </button>
                <button
                  id="btn-confirm-all-voice"
                  onClick={handleConfirmAllVoiceVerified}
                  className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] rounded-lg transition-all shadow flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Confirm All Verified ✓</span>
                </button>
                <button
                  onClick={handleDismissVoiceHighlights}
                  className="p-1 text-slate-500 hover:text-slate-300 rounded"
                  title="Dismiss banner"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* MAIN 2-COLUMN WORKSHOP LAYOUT: Left (Active Field & Keypad) | Right (Garment Fields List & One-Offs) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN: OVERSIZED NUMERIC WORKSHOP DIAL & ACTIVE FIELD HERO (7 COLS) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Active Measuring Field Hero Card */}
              {currentActiveField && (
                <div
                  className={`relative p-5 bg-[#0F172A] rounded-2xl border-2 transition-all duration-200 shadow-xl ${
                    voicePopulatedKeys.has(currentActiveField.key)
                      ? 'border-emerald-400 bg-emerald-950/20 shadow-emerald-900/50 ring-2 ring-emerald-500/40'
                      : flashFeedback
                      ? 'border-emerald-400 shadow-emerald-900/40'
                      : 'border-amber-500/80 shadow-amber-950/20'
                  }`}
                >
                  {/* Field Category & Index Position */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                        POINT {activeFieldIndex + 1} OF {activeFieldsList.length}
                      </span>
                      <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                        {currentActiveField.category.replace('_', ' ')}
                      </span>
                      {currentActiveField.isCustom && (
                        <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-700 px-1.5 py-0.2 rounded uppercase font-bold">
                          ★ One-Off Custom Point
                        </span>
                      )}
                      {voicePopulatedKeys.has(currentActiveField.key) && (
                        <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 animate-pulse">
                          <Mic className="w-3 h-3 text-emerald-400" />
                          <span>Voice Populated</span>
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] font-mono text-slate-400">
                      Standard Range: {currentActiveField.minValInches}&quot; – {currentActiveField.maxValInches}&quot;
                    </div>
                  </div>

                  {/* Spoken Voice Meta Verification Banner for Active Field */}
                  {voicePopulatedKeys.has(currentActiveField.key) && voiceFieldMeta[currentActiveField.key] && (
                    <div className="mt-2.5 p-2 bg-emerald-950/70 rounded-lg border border-emerald-700/60 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-emerald-300 truncate">
                        <Mic className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Spoken Audio: <strong className="text-white italic">&quot;{voiceFieldMeta[currentActiveField.key].spokenText}&quot;</strong>
                        </span>
                        <span className="text-[10px] text-emerald-400 font-mono">
                          ({Math.round((voiceFieldMeta[currentActiveField.key].confidence || 0.95) * 100)}% Conf)
                        </span>
                      </div>
                      <button
                        onClick={() => handleConfirmSingleFieldVerification(currentActiveField.key)}
                        className="px-2 py-0.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] rounded transition-all shrink-0"
                      >
                        ✓ Mark Verified
                      </button>
                    </div>
                  )}

                  {/* Field Label & Big Display Value */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-4 pb-2">
                    <div className="sm:col-span-7 space-y-1">
                      <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                        {currentActiveField.label}
                      </h3>
                      <p className="text-xs text-amber-300/90 font-medium leading-relaxed">
                        📍 {currentActiveField.anatomicalGuide}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {currentActiveField.description}
                      </p>
                    </div>

                    {/* Massive High-Contrast Workshop Measurement Readout */}
                    <div className="sm:col-span-5 bg-black/60 p-4 rounded-xl border border-slate-700/80 text-right font-mono">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                        {globalUnit === 'inch' ? 'Fractional Inches' : 'Metric Centimeters'}
                      </div>
                      <div className="text-3xl sm:text-4xl font-black text-emerald-400 tracking-tight mt-0.5">
                        {currentFieldValueInches !== null && currentFieldValueInches !== undefined
                          ? formatDisplayMeasurement(currentFieldValueInches, globalUnit)
                          : '— "'}
                      </div>
                      {currentFieldValueInches !== null && (
                        <div className="text-[11px] text-slate-400 mt-1">
                          {globalUnit === 'inch'
                            ? `≈ ${inchesToCm(currentFieldValueInches)} cm`
                            : `≈ ${formatFractionalInches(currentFieldValueInches)}`}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Active Field Steppers (+0.25", +0.5", -0.25", -0.5") */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[11px] font-bold text-slate-500 uppercase">Quick Adjust:</span>
                      <button
                        onClick={() => handleFractionModifier(-0.5)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-mono font-bold rounded-lg border border-slate-700 transition-all text-xs"
                      >
                        - 1/2"
                      </button>
                      <button
                        onClick={() => handleFractionModifier(-0.25)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-mono font-bold rounded-lg border border-slate-700 transition-all text-xs"
                      >
                        - 1/4"
                      </button>
                      <button
                        onClick={() => handleFractionModifier(0.25)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-emerald-400 font-mono font-bold rounded-lg border border-slate-700 transition-all text-xs"
                      >
                        + 1/4"
                      </button>
                      <button
                        onClick={() => handleFractionModifier(0.5)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-emerald-400 font-mono font-bold rounded-lg border border-slate-700 transition-all text-xs"
                      >
                        + 1/2"
                      </button>
                      <button
                        onClick={() => handleFractionModifier(1.0)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-emerald-400 font-mono font-bold rounded-lg border border-slate-700 transition-all text-xs"
                      >
                        + 1"
                      </button>
                    </div>

                    {/* Step Navigation Prev / Next */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handlePrevField}
                        disabled={activeFieldIndex === 0}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 font-bold rounded-lg text-xs flex items-center gap-1 transition-colors"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" /> Prev
                      </button>
                      <button
                        onClick={handleNextField}
                        className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1 shadow-md transition-all active:scale-95"
                      >
                        Next <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* OVERSIZED WORKSHOP NUMERIC KEYPAD & FRACTION DIAL GRID */}
              <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-amber-400" /> Oversized Workshop Dial (One-Handed Input)
                  </span>
                  <div className="text-xs font-mono text-slate-500">
                    Input Buffer: <strong className="text-white font-bold">{inputBuffer || '0'}</strong>
                  </div>
                </div>

                {/* Quick Fraction Direct Selector Row (1/8, 1/4, 3/8, 1/2, 5/8, 3/4, 7/8) */}
                <div className="grid grid-cols-7 gap-1.5">
                  {[
                    { label: '1/8"', val: 0.125 },
                    { label: '1/4"', val: 0.25 },
                    { label: '3/8"', val: 0.375 },
                    { label: '1/2"', val: 0.5 },
                    { label: '5/8"', val: 0.625 },
                    { label: '3/4"', val: 0.75 },
                    { label: '7/8"', val: 0.875 },
                  ].map((frac) => (
                    <button
                      key={frac.label}
                      onClick={() => handleDirectFractionSet(frac.val)}
                      className="py-2 bg-slate-800/90 hover:bg-amber-500 hover:text-slate-950 active:scale-90 text-amber-300 font-mono font-bold text-xs rounded-lg border border-slate-700 transition-all shadow-2xs"
                    >
                      {frac.label}
                    </button>
                  ))}
                </div>

                {/* Main 4x3 Oversized Keypad */}
                <div className="grid grid-cols-3 gap-2.5">
                  {/* Row 1 */}
                  {['7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      onClick={() => handleKeypadPress(digit)}
                      className="h-14 sm:h-16 bg-slate-800 hover:bg-slate-700 active:bg-amber-500 active:text-slate-950 active:scale-95 text-white text-2xl font-mono font-bold rounded-xl border border-slate-700 shadow-md transition-all flex items-center justify-center"
                    >
                      {digit}
                    </button>
                  ))}

                  {/* Row 2 */}
                  {['4', '5', '6'].map((digit) => (
                    <button
                      key={digit}
                      onClick={() => handleKeypadPress(digit)}
                      className="h-14 sm:h-16 bg-slate-800 hover:bg-slate-700 active:bg-amber-500 active:text-slate-950 active:scale-95 text-white text-2xl font-mono font-bold rounded-xl border border-slate-700 shadow-md transition-all flex items-center justify-center"
                    >
                      {digit}
                    </button>
                  ))}

                  {/* Row 3 */}
                  {['1', '2', '3'].map((digit) => (
                    <button
                      key={digit}
                      onClick={() => handleKeypadPress(digit)}
                      className="h-14 sm:h-16 bg-slate-800 hover:bg-slate-700 active:bg-amber-500 active:text-slate-950 active:scale-95 text-white text-2xl font-mono font-bold rounded-xl border border-slate-700 shadow-md transition-all flex items-center justify-center"
                    >
                      {digit}
                    </button>
                  ))}

                  {/* Row 4: CLEAR, 0, DECIMAL */}
                  <button
                    onClick={() => handleKeypadPress('CLEAR')}
                    className="h-14 sm:h-16 bg-rose-950/70 hover:bg-rose-900 active:scale-95 text-rose-300 text-sm font-bold rounded-xl border border-rose-800 shadow-md transition-all flex items-center justify-center uppercase tracking-wider"
                  >
                    Clear
                  </button>
                  <button
                    onClick={() => handleKeypadPress('0')}
                    className="h-14 sm:h-16 bg-slate-800 hover:bg-slate-700 active:bg-amber-500 active:text-slate-950 active:scale-95 text-white text-2xl font-mono font-bold rounded-xl border border-slate-700 shadow-md transition-all flex items-center justify-center"
                  >
                    0
                  </button>
                  <button
                    onClick={() => handleKeypadPress('.')}
                    className="h-14 sm:h-16 bg-slate-800 hover:bg-slate-700 active:bg-amber-500 active:text-slate-950 active:scale-95 text-white text-2xl font-mono font-bold rounded-xl border border-slate-700 shadow-md transition-all flex items-center justify-center"
                  >
                    .
                  </button>
                </div>

                {/* Big Green AUTO-ADVANCE Button */}
                <button
                  id="btn-auto-advance"
                  onClick={handleNextField}
                  className="w-full h-14 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 active:scale-98 text-slate-950 text-base font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
                >
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>Save & Advance to Next Point ➔</span>
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: STYLE-SPECIFIC MEASUREMENT FIELDS LIST & ONE-OFF CUSTOM POINTS (5 COLS) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Scissors className="w-3.5 h-3.5 text-amber-400" />
                      {activeTemplate.name.split(' (')[0]} Fields ({activeFieldsList.length})
                    </h4>
                    <p className="text-[10px] text-slate-400">Only showing fields relevant to this garment</p>
                  </div>

                  {/* Single-Tap Add Custom One-Off Field Button */}
                  <button
                    id="btn-add-one-off"
                    onClick={() => setShowAddOneOffModal(true)}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1 shadow-md"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Custom Point</span>
                  </button>
                </div>

                {/* Scrollable List of Fields configured for this Garment Template */}
                <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
                  {activeFieldsList.map((field, idx) => {
                    const isSelected = activeFieldIndex === idx;
                    const val = currentSession.values[field.key];
                    const hasVal = val !== undefined && val !== null;
                    const isVoicePopulated = voicePopulatedKeys.has(field.key);

                    return (
                      <div
                        key={field.id}
                        onClick={() => setActiveFieldIndex(idx)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isVoicePopulated
                            ? 'bg-emerald-950/40 border-emerald-500/80 shadow-md ring-1 ring-emerald-500/40 text-white'
                            : isSelected
                            ? 'bg-amber-500/15 border-amber-500 shadow-md translate-x-1 text-white'
                            : hasVal
                            ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-200'
                            : 'bg-slate-900/40 border-slate-800/60 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 ${
                              isVoicePopulated
                                ? 'bg-emerald-400 text-slate-950 shadow-sm'
                                : hasVal
                                ? 'bg-emerald-500 text-slate-950'
                                : isSelected
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {isVoicePopulated ? '🎙️' : hasVal ? '✓' : idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate flex items-center gap-1">
                              <span>{field.label}</span>
                              {field.isCustom && (
                                <span className="text-[9px] bg-indigo-900 text-indigo-200 px-1 rounded">Custom</span>
                              )}
                              {isVoicePopulated && (
                                <span className="text-[9px] bg-emerald-900/80 text-emerald-300 border border-emerald-700 px-1 rounded font-mono">
                                  Voice
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">{field.anatomicalGuide}</div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 flex items-center gap-2">
                          <span
                            className={`font-mono text-xs font-bold ${
                              isVoicePopulated
                                ? 'text-emerald-300 font-extrabold'
                                : hasVal
                                ? 'text-emerald-400'
                                : 'text-slate-500 italic'
                            }`}
                          >
                            {hasVal ? formatDisplayMeasurement(val, globalUnit) : '—'}
                          </span>

                          {field.isCustom && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveOneOffField(field.id, field.key);
                              }}
                              className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors"
                              title="Delete custom field"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Master Cutter Notes / Instructions for the selected garment */}
                {activeTemplate.cuttingNotes && (
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-xs text-amber-300 flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-bold mb-0.5">Atelier Cutting Guidance:</strong>
                      <span className="text-slate-300 text-[11px] leading-relaxed">
                        {activeTemplate.cuttingNotes}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: GARMENT TEMPLATE BUILDER & DYNAMIC FIELD ASSIGNMENT */}
      {/* ========================================================================= */}
      {activeTab === 'template_builder' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-900 rounded-xl border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Scissors className="w-4 h-4 text-amber-400" /> Garment Template Catalog & Field Assignment
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Create custom bespoke garments and dynamically assign anatomical measurement points to tailor workflows.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingTemplate({
                  id: `tmpl_custom_${Date.now()}`,
                  name: 'Custom Bespoke Outfit',
                  category: 'Custom',
                  description: 'Custom bespoke pattern drafted for specialized atelier commissions.',
                  gender: 'unisex',
                  iconName: 'Sparkles',
                  fieldIds: ['f_chest_full', 'f_stomach_waist', 'f_shoulder_width', 'f_sleeve_length', 'f_trouser_outseam'],
                  cuttingNotes: 'Standard bespoke drafting rules apply.',
                  isSystem: false,
                });
                setShowTemplateModal(true);
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Garment Template</span>
            </button>
          </div>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((tmpl) => (
              <div
                key={tmpl.id}
                className="bg-[#0F172A] rounded-xl border border-slate-800 p-4 space-y-3 hover:border-slate-700 transition-all flex flex-col justify-between shadow-lg"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      {tmpl.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {tmpl.fieldIds.length} Measurement Points
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-white">{tmpl.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{tmpl.description}</p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap gap-1">
                    {tmpl.fieldIds.slice(0, 5).map((fid) => {
                      const f = masterFields.find((mf) => mf.id === fid);
                      return (
                        <span key={fid} className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                          {f?.label.split(' (')[0] || fid}
                        </span>
                      );
                    })}
                    {tmpl.fieldIds.length > 5 && (
                      <span className="text-[10px] bg-slate-800/50 text-slate-500 px-1.5 py-0.5 rounded">
                        +{tmpl.fieldIds.length - 5} more
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/50">
                    <button
                      onClick={() => {
                        setSelectedTemplateId(tmpl.id);
                        setActiveTab('workshop_terminal');
                        triggerToast(`Loaded "${tmpl.name}" in terminal`);
                      }}
                      className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 font-bold text-xs rounded-lg transition-all flex items-center gap-1"
                    >
                      <Ruler className="w-3.5 h-3.5" /> Measure in Terminal
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingTemplate({ ...tmpl });
                          setShowTemplateModal(true);
                        }}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                        title="Edit Template & Fields"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {!tmpl.isSystem && (
                        <button
                          onClick={() => handleDeleteTemplate(tmpl.id)}
                          className="p-1.5 bg-slate-800 hover:bg-rose-900/60 text-rose-400 rounded-lg transition-colors"
                          title="Delete Template"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: CLIENT RECORDS & MEASUREMENT HISTORY */}
      {/* ========================================================================= */}
      {activeTab === 'client_sessions' && (
        <div className="space-y-4">
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-400" /> Saved Client Measurement Records
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Review historical anatomical profiles and compare fitting changes across bespoke commissions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {INITIAL_MEASUREMENT_SESSIONS.map((sess) => (
              <div
                key={sess.id}
                className="p-4 bg-[#0F172A] rounded-xl border border-slate-800 space-y-3 shadow-md hover:border-slate-700 transition-all"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div>
                    <h4 className="text-base font-bold text-white">{sess.customerName}</h4>
                    <div className="text-xs text-slate-400">
                      {sess.customerPhone} • {sess.templateName}
                    </div>
                  </div>
                  <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    {sess.date}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(sess.values).slice(0, 9).map(([k, val]) => (
                    <div key={k} className="p-2 bg-slate-900 rounded-lg border border-slate-800/80 text-xs">
                      <div className="text-[10px] text-slate-400 truncate uppercase font-bold">{k.replace(/_/g, ' ')}</div>
                      <div className="font-mono font-bold text-emerald-400 mt-0.5">
                        {formatDisplayMeasurement(val, globalUnit)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <span className="text-[11px] text-slate-400">Cutter: {sess.takenBy}</span>
                  <button
                    onClick={() => {
                      setCurrentSession(sess);
                      setSelectedTemplateId(sess.templateId);
                      setActiveTab('workshop_terminal');
                      triggerToast(`Loaded profile for ${sess.customerName}`);
                    }}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1 shadow-xs"
                  >
                    <Ruler className="w-3.5 h-3.5" /> Open in Terminal
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: INSTANT ONE-OFF CUSTOM FIELD ADDITION */}
      {/* ========================================================================= */}
      {showAddOneOffModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Add One-Off Custom Measurement Point
                </h3>
              </div>
              <button
                onClick={() => setShowAddOneOffModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  Custom Point Name (e.g. Apex to Apex, Sweep Length, Shoulder Drop):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Apex to Apex Distance"
                  value={newOneOffLabel}
                  onChange={(e) => setNewOneOffLabel(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Category:</label>
                  <select
                    value={newOneOffCategory}
                    onChange={(e) => setNewOneOffCategory(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="traditional">Traditional Couture</option>
                    <option value="upper_body">Upper Torso</option>
                    <option value="lower_body">Lower Body / Legs</option>
                    <option value="specialized">Specialized / Gowns</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-bold block mb-1">Body Region:</label>
                  <select
                    value={newOneOffRegion}
                    onChange={(e) => setNewOneOffRegion(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="chest_bust">Chest / Bust / Apex</option>
                    <option value="arms_shoulders">Arms / Shoulders</option>
                    <option value="waist_stomach">Waist / Torso</option>
                    <option value="hips_crotch">Hips / Crotch</option>
                    <option value="legs_length">Legs / Length</option>
                    <option value="traditional_sweep">Traditional Sweep</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  Measuring Placement Guide / Cutter Note (Optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Measure across highest bust mounds; keep tape level"
                  value={newOneOffGuide}
                  onChange={(e) => setNewOneOffGuide(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* Quick Presets for Instant One-Tap Addition */}
              <div className="pt-2">
                <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1.5">
                  Or pick a popular bespoke preset:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Apex to Apex',
                    'Underbust Crease',
                    'Agbada Wingspan',
                    'Right Shoulder Drop (-0.5")',
                    'Cross Back High',
                    'Slit Sweep',
                    'Wrist Cufflink Clearance',
                    'Crotch Rise Seated',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setNewOneOffLabel(preset);
                        setNewOneOffGuide(`Target anatomical placement for ${preset}`);
                      }}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] rounded font-medium border border-slate-700"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowAddOneOffModal(false)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-add-one-off"
                onClick={handleCreateOneOffField}
                disabled={!newOneOffLabel.trim()}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold rounded-lg transition-all shadow-md"
              >
                Add to Current Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: GARMENT TEMPLATE BUILDER / FIELD ASSIGNMENT MODAL */}
      {/* ========================================================================= */}
      {showTemplateModal && editingTemplate && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-2xl w-full p-5 space-y-4 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Scissors className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {editingTemplate.name ? `Configure Garment: ${editingTemplate.name}` : 'Create Garment Template'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowTemplateModal(false);
                  setEditingTemplate(null);
                }}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto pr-1 flex-1 text-xs">
              {/* Template Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Garment Style Name:</label>
                  <input
                    type="text"
                    value={editingTemplate.name}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-bold block mb-1">Category:</label>
                  <select
                    value={editingTemplate.category}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, category: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="African Traditional">African Traditional</option>
                    <option value="Western Formal">Western Formal</option>
                    <option value="Couture & Gowns">Couture & Gowns</option>
                    <option value="Casual & Lounge">Casual & Lounge</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>
              </div>

              {/* Description & Cutting Notes */}
              <div>
                <label className="text-slate-300 font-bold block mb-1">Style Description:</label>
                <input
                  type="text"
                  value={editingTemplate.description}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, description: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">Atelier Cutting Notes & Ease Tolerances:</label>
                <textarea
                  value={editingTemplate.cuttingNotes || ''}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, cuttingNotes: e.target.value })}
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg font-medium focus:ring-1 focus:ring-amber-500 resize-none"
                  placeholder="e.g. Add 2.5 inches ease on chest; tight underbust contour required"
                />
              </div>

              {/* Field Assignment Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Assigned Measurement Points ({editingTemplate.fieldIds.length})
                  </span>
                  <span className="text-[10px] text-slate-400">Toggle points required for this garment</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-1 bg-slate-900/60 rounded-xl border border-slate-800">
                  {masterFields.map((f) => {
                    const isChecked = editingTemplate.fieldIds.includes(f.id);

                    return (
                      <label
                        key={f.id}
                        className={`p-2 rounded-lg border transition-all flex items-center gap-2 cursor-pointer ${
                          isChecked
                            ? 'bg-amber-500/15 border-amber-500 text-amber-200'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEditingTemplate({
                                ...editingTemplate,
                                fieldIds: [...editingTemplate.fieldIds, f.id],
                              });
                            } else {
                              setEditingTemplate({
                                ...editingTemplate,
                                fieldIds: editingTemplate.fieldIds.filter((id) => id !== f.id),
                              });
                            }
                          }}
                          className="w-4 h-4 rounded border-slate-600 text-amber-500 focus:ring-amber-400 bg-slate-800"
                        />
                        <div className="min-w-0">
                          <div className="font-bold truncate text-[11px]">{f.label}</div>
                          <div className="text-[10px] text-slate-400 truncate">{f.anatomicalGuide}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => {
                  setShowTemplateModal(false);
                  setEditingTemplate(null);
                }}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveTemplate(editingTemplate)}
                disabled={!editingTemplate.name.trim() || editingTemplate.fieldIds.length === 0}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold rounded-lg transition-all shadow-md"
              >
                Save Garment Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: HANDS-FREE VOICE-TO-MEASUREMENT DICTATION MODAL */}
      {/* ========================================================================= */}
      <VoiceToMeasurementModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        availableFields={activeFieldsList}
        activeTemplateName={activeTemplate.name}
        cutterName={currentSession.takenBy || 'Master Tailor'}
        globalUnit={globalUnit}
        onApplyExtractedMeasurements={handleApplyExtractedMeasurements}
      />
    </div>
  );
}
