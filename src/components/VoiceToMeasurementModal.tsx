import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Square,
  Play,
  Sparkles,
  Check,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Volume2,
  X,
  ArrowRight,
  Radio,
  FileAudio,
  HelpCircle,
  Clock,
  Layers,
  CheckCheck
} from 'lucide-react';
import { MeasurementFieldDef } from '../data/garmentMeasurementData';

export interface VoiceExtractionResult {
  rawTranscript: string;
  transcriptionEngine: string;
  extractedFields: Array<{
    fieldKey: string;
    fieldLabel: string;
    valueInches: number;
    displayFraction: string;
    cmValue: number;
    originalSpokenText: string;
    confidence: number;
    matchedReason: string;
  }>;
  unmatchedPhrases: string[];
  tailorSummary: string;
  parsedCount: number;
  processedAt: string;
}

interface VoiceToMeasurementModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableFields: MeasurementFieldDef[];
  activeTemplateName: string;
  cutterName: string;
  globalUnit: 'inch' | 'cm';
  onApplyExtractedMeasurements: (result: VoiceExtractionResult) => void;
}

// Curated Atelier Prompt Presets for Quick Testing & Hands-free Demonstrations
const PRESET_DICTATIONS = [
  {
    id: 'kaba_full',
    title: 'Efua Kaba & Slit (Traditional Ghanaian)',
    garment: 'Kaba & Slit',
    transcript:
      'Bust 38 and a half, Upper chest 36, Underbust 31, Apex to apex 8, Shoulder to apex 10 and a quarter, Shoulder to underbust 14, Shoulder width 15 and a half, Sleeve length 17 and a half, Blouse length 23 and a half, Waist 30, High hip 37, Hips 42 and a quarter, Slit length 43, Slit sweep 68',
  },
  {
    id: 'agbada_3pc',
    title: 'Kwame Agbada 3-Piece (Nigerian Bespoke)',
    garment: 'Agbada 3-Piece',
    transcript:
      'Chest 42, Shoulder width 19, Agbada wingspan 64 and a half, Full robe length 54, Kaftan length 38, Trouser waist 34 and a half, Trouser outseam 43, Lap 26 and a quarter, Crotch 12, Trouser bottom 15',
  },
  {
    id: 'tuxedo_savile',
    title: 'Savile Row 3-Piece Tuxedo (Formal Suiting)',
    garment: '3-Piece Tuxedo',
    transcript:
      'Chest 40, Waist 33 and a half, Jacket length 30 and a quarter, Sleeve 25 and a half, Cross back 18, Trouser waist 34, Trouser outseam 42 and a half, Inseam 32, Thigh lap 24, Knee 18 and a half, Trouser cuff 15',
  },
  {
    id: 'kaftan_quick',
    title: 'Rapid Kaftan & Trouser Speed Measure',
    garment: 'Senegalese Kaftan',
    transcript:
      'Chest 41 and 3/4, Shoulder 18 and a half, Sleeve length 25, Kaftan length 39, Trouser waist 33, Trouser length 42, Lap 25 and a half',
  },
];

export function VoiceToMeasurementModal({
  isOpen,
  onClose,
  availableFields,
  activeTemplateName,
  cutterName,
  globalUnit,
  onApplyExtractedMeasurements,
}: VoiceToMeasurementModalProps) {
  // Voice Recording state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micPermissionDenied, setMicPermissionDenied] = useState<boolean>(false);

  // Manual or Live Transcript input state
  const [transcriptInput, setTranscriptInput] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'mic' | 'presets' | 'text'>('mic');

  // Processing state
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [extractionResult, setExtractionResult] = useState<VoiceExtractionResult | null>(null);

  // Web Speech API reference
  const speechRecognitionRef = useRef<any>(null);
  const [isSpeechRecognitionSupported, setIsSpeechRecognitionSupported] = useState<boolean>(true);
  const [liveInterimText, setLiveInterimText] = useState<string>('');

  // Audio refs & timers
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Detect Web Speech API support on mount
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSpeechRecognitionSupported(false);
    }
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch (_) {}
      }
    };
  }, [audioUrl]);

  // Handle Start Audio Recording + Web Speech Recognition
  const startRecording = async () => {
    setErrorMessage(null);
    setExtractionResult(null);
    setAudioBlob(null);
    setLiveInterimText('');
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    audioChunksRef.current = [];

    // 1. Start Web Speech API Recognition if available
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let currentFinal = '';
          let currentInterim = '';

          for (let i = 0; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              currentFinal += transcript + ' ';
            } else {
              currentInterim += transcript;
            }
          }

          const combined = (currentFinal + currentInterim).trim();
          setLiveInterimText(combined);
          setTranscriptInput((prev) => {
            return combined || prev;
          });
        };

        recognition.onerror = (event: any) => {
          console.warn('Web Speech recognition event notice:', event.error);
        };

        recognition.start();
        speechRecognitionRef.current = recognition;
      } catch (speechErr) {
        console.warn('Web Speech API initialization notice:', speechErr);
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      });

      // Initialize Live Visualizer
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        analyserRef.current = analyser;
        drawWaveform();
      } catch (vizErr) {
        console.warn('Audio Visualizer setup error:', vizErr);
      }

      // Check supported mime types
      let mimeType = 'audio/webm;codecs=opus';
      if (!MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
          mimeType = 'audio/ogg';
        } else {
          mimeType = '';
        }
      }

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);

        // Stop all audio tracks
        stream.getTracks().forEach((track) => track.stop());
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      };

      recorder.start(250); // Collect in 250ms chunks
      setIsRecording(true);
      setRecordingSeconds(0);
      setMicPermissionDenied(false);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Microphone access denied or error:', err);
      setMicPermissionDenied(true);
      setErrorMessage('Microphone access was denied or not available. You can use the Preset Dictations or type the dictation.');
    }
  };

  // Stop Audio Recording + Speech Recognition
  const stopRecording = () => {
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch (_) {}
      speechRecognitionRef.current = null;
    }

    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
  };

  // Draw Audio Waveform on Canvas
  const drawWaveform = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 1.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;

        // Gradient emerald to amber
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#10b981');
        gradient.addColorStop(1, '#f59e0b');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
        x += barWidth + 1;
      }
    };

    render();
  };

  // Process Recording or Text via the API (Web Speech API & Gemini 2.5 Flash Multimodal / Structured LLM Extraction)
  const handleProcessVoiceExtraction = async (textOverride?: string) => {
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      let payload: any = {
        availableFields: availableFields.map((f) => ({
          id: f.id,
          key: f.key,
          label: f.label,
          category: f.category,
          minValInches: f.minValInches,
          maxValInches: f.maxValInches,
          anatomicalGuide: f.anatomicalGuide,
        })),
        garmentTemplateName: activeTemplateName,
        cutterName,
      };

      const directText = (textOverride !== undefined ? textOverride : transcriptInput).trim();

      if (directText) {
        payload.rawTranscript = directText;
      } else if (audioBlob) {
        // Convert audioBlob to base64
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve, reject) => {
          reader.onloadend = () => {
            const result = reader.result as string;
            const base64 = result.split(',')[1];
            resolve(base64);
          };
          reader.onerror = reject;
        });
        reader.readAsDataURL(audioBlob);
        const base64Audio = await base64Promise;

        payload.audioBase64 = base64Audio;
        payload.mimeType = audioBlob.type || 'audio/webm';
      } else {
        throw new Error('Please record audio or select a preset dictation to extract.');
      }

      const res = await fetch('/api/voice-to-measurement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with status ${res.status}`);
      }

      const data: VoiceExtractionResult = await res.json();
      setExtractionResult(data);
      setTranscriptInput(data.rawTranscript);
    } catch (err: any) {
      console.error('Voice Extraction Failed:', err);
      setErrorMessage(err.message || 'Failed to extract measurements from voice.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Apply Extracted Measurements directly to active session
  const handleApply = () => {
    if (!extractionResult) return;
    onApplyExtractedMeasurements(extractionResult);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-[#0B1120] border-2 border-amber-500/70 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-[#131F37] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/15 text-amber-400 rounded-xl border border-amber-500/30 shadow-inner">
              <Mic className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Hands-Free Voice-to-Measurement Studio
                </h3>
                <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-800/80 px-2 py-0.5 rounded font-mono font-bold uppercase">
                  Gemini & Web Speech API
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Dictate garment measurements aloud in real time. The engine transcribes audio, parses tailoring fractions, and structures values directly to your template form.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs: Live Mic | Preset Dictations | Direct Text */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-slate-950/80 border-b border-slate-800/80 text-xs">
          <button
            onClick={() => setActiveTab('mic')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'mic'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>1. Live Workshop Mic {isSpeechRecognitionSupported ? '(Real-Time Speech)' : ''}</span>
          </button>

          <button
            onClick={() => setActiveTab('presets')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'presets'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>2. Preset Bespoke Dictations ({PRESET_DICTATIONS.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('text')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'text'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileAudio className="w-3.5 h-3.5" />
            <span>3. Review & Edit Transcript</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* TAB 1: LIVE WORKSHOP MIC RECORDING */}
          {activeTab === 'mic' && (
            <div className="space-y-4">
              <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 text-center space-y-4 shadow-inner">
                {/* Visualizer Waveform Canvas */}
                <div className="relative h-24 bg-black/70 rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center">
                  <canvas ref={canvasRef} width={500} height={96} className="w-full h-full" />
                  {!isRecording && !audioBlob && !liveInterimText && (
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-500 font-mono">
                      🎙️ Press &quot;Start Hands-Free Recording&quot; to begin dictation
                    </div>
                  )}
                  {isRecording && (
                    <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-rose-950/80 border border-rose-700 text-rose-300 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                      RECORDING: 00:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds}
                    </div>
                  )}
                </div>

                {/* Real-Time Live Speech Stream Box */}
                {(isRecording || liveInterimText) && (
                  <div className="p-3 bg-slate-950/90 rounded-xl border border-amber-500/40 text-left space-y-1 shadow-md">
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold text-amber-400">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                        LIVE TRANSCRIPTION FEED (Web Speech API / Gemini):
                      </span>
                    </div>
                    <p className="text-xs font-mono text-emerald-300 min-h-[1.5rem]">
                      {liveInterimText || <span className="text-slate-500 italic">Listening for measurements...</span>}
                    </p>
                  </div>
                )}

                {/* Big Workshop Touch Target Record Button */}
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  {!isRecording ? (
                    <button
                      onClick={startRecording}
                      className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-amber-950/30 flex items-center gap-2.5 transition-all active:scale-95"
                    >
                      <Mic className="w-5 h-5" />
                      <span>Start Hands-Free Recording</span>
                    </button>
                  ) : (
                    <button
                      onClick={stopRecording}
                      className="px-6 py-3.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-black text-sm rounded-xl shadow-lg shadow-rose-950/40 flex items-center gap-2.5 transition-all active:scale-95 animate-bounce"
                    >
                      <Square className="w-5 h-5" />
                      <span>Stop Dictation (Finish Spoken Input)</span>
                    </button>
                  )}

                  {(audioBlob || liveInterimText) && !isRecording && (
                    <button
                      onClick={() => handleProcessVoiceExtraction()}
                      disabled={isProcessing}
                      className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-emerald-950/40 flex items-center gap-2.5 transition-all active:scale-95 disabled:opacity-50"
                    >
                      <Sparkles className="w-5 h-5" />
                      <span>
                        {isProcessing ? 'Extracting via Gemini 2.5 Flash...' : 'Extract Measurements via Gemini ➔'}
                      </span>
                    </button>
                  )}
                </div>

                {audioUrl && (
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <span className="text-xs text-slate-400">Captured Recording:</span>
                    <audio controls src={audioUrl} className="h-8 rounded" />
                  </div>
                )}

                {/* Atelier Dictation Tips */}
                <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80 text-left text-xs text-slate-400 space-y-1">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Spoken Dictation Format Examples:
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-300">
                    &bull; <em>&quot;Chest 38, Waist 32, Sleeve Length 24 and a half, Trouser outseam 42 and a quarter&quot;</em>
                  </p>
                  <p className="text-[11px] leading-relaxed text-slate-300">
                    &bull; <em>&quot;Bust 39, Apex to Apex 8 and 3/4, Slit length 43 and a half, Lap 25&quot;</em>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRESET BESPOKE DICTATIONS */}
          {activeTab === 'presets' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Select a ready-to-test bespoke dictation scenario to test the structured LLM extraction engine instantly:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PRESET_DICTATIONS.map((preset) => (
                  <div
                    key={preset.id}
                    className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 hover:border-amber-500/60 transition-all flex flex-col justify-between space-y-3 shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          {preset.garment}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white mt-1.5">{preset.title}</h4>
                      <p className="text-[11px] text-slate-300 mt-1 italic line-clamp-3 bg-black/40 p-2 rounded border border-slate-800/80 font-mono">
                        &quot;{preset.transcript}&quot;
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setTranscriptInput(preset.transcript);
                        handleProcessVoiceExtraction(preset.transcript);
                      }}
                      disabled={isProcessing}
                      className="w-full py-2 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-300 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 border border-slate-700 disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Simulate & Extract This Prompt ➔</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: REVIEW & EDIT RAW TRANSCRIPT */}
          {activeTab === 'text' && (
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>Spoken Transcript / Raw Audio Dictation:</span>
                <span className="text-[10px] text-slate-500 font-mono">Natural Language & Fractions</span>
              </label>
              <textarea
                value={transcriptInput}
                onChange={(e) => setTranscriptInput(e.target.value)}
                placeholder="e.g. Chest 38, Waist 32, Sleeve Length 24 and a half, Lap 24 and a quarter, Trouser outseam 42.5..."
                rows={4}
                className="w-full p-3 bg-slate-900 border border-slate-800 focus:border-amber-500 rounded-xl text-xs font-mono text-white placeholder-slate-600 focus:outline-none transition-colors"
              />

              <div className="flex justify-end">
                <button
                  onClick={() => handleProcessVoiceExtraction(transcriptInput)}
                  disabled={!transcriptInput.trim() || isProcessing}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-2 disabled:opacity-50 shadow-md"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isProcessing ? 'Extracting with Gemini LLM...' : 'Extract Measurements from Text ➔'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-950/70 border border-rose-800 rounded-xl text-xs text-rose-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <strong className="block font-bold">Extraction Notice:</strong>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* EXTRACTION RESULTS & TAILOR VERIFICATION PREVIEW */}
          {/* ========================================================================= */}
          {extractionResult && (
            <div className="p-4 bg-[#090E1A] rounded-2xl border-2 border-emerald-500/80 space-y-4 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
                    <CheckCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      Recognized Measurements ({extractionResult.extractedFields.length} Points Found)
                    </h4>
                    <p className="text-[10px] text-emerald-400 font-mono">
                      Engine: {extractionResult.transcriptionEngine} • Ready for Tailor Confirmation
                    </p>
                  </div>
                </div>

                <span className="text-[11px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-bold">
                  {extractionResult.extractedFields.length} of {availableFields.length} Form Fields Populated
                </span>
              </div>

              {/* Transcribed Speech Quote Box */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-xs">
                <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Raw Audio Transcript:</div>
                <div className="font-mono text-amber-200 text-[11px] leading-relaxed">
                  &quot;{extractionResult.rawTranscript}&quot;
                </div>
              </div>

              {/* Grid of Extracted Mapped Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
                {extractionResult.extractedFields.map((field, idx) => (
                  <div
                    key={field.fieldKey + idx}
                    className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between gap-3 shadow-inner hover:border-emerald-500/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] flex items-center justify-center font-mono font-bold">
                          ✓
                        </span>
                        <span>{field.fieldLabel}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        Spoken: <span className="text-amber-300 italic">&quot;{field.originalSpokenText}&quot;</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-black font-mono text-emerald-400">
                        {globalUnit === 'inch' ? field.displayFraction : `${field.cmValue} cm`}
                      </div>
                      <div className="text-[9px] text-slate-500 font-mono">
                        {Math.round(field.confidence * 100)}% Conf
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Unmatched words warning (if any) */}
              {extractionResult.unmatchedPhrases && extractionResult.unmatchedPhrases.length > 0 && (
                <div className="p-2.5 bg-amber-950/30 border border-amber-800/50 rounded-xl text-[11px] text-amber-300/80 flex items-center gap-2">
                  <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>
                    Unmatched spoken fragments:{' '}
                    <strong>{extractionResult.unmatchedPhrases.join(', ')}</strong>
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 transition-colors"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2">
            {extractionResult && (
              <button
                id="btn-apply-voice-measurements"
                onClick={handleApply}
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-95 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 uppercase tracking-wider"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Apply {extractionResult.extractedFields.length} Measurements to Customer Form</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
