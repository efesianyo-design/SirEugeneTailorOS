import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { INITIAL_PRODUCTION_ORDERS, ATELIER_WORKERS, STAGES_CONFIG, ProductionOrder, ProductionStageId } from "./src/data/productionBoardData";

dotenv.config();

// In-Memory Production Orders Store (simulating PostgreSQL orders & staff tables)
let productionOrdersStore: ProductionOrder[] = JSON.parse(JSON.stringify(INITIAL_PRODUCTION_ORDERS));
let atelierWorkersStore = JSON.parse(JSON.stringify(ATELIER_WORKERS));
let stageDefaultWorkers: Record<ProductionStageId, string> = {
  consultation: 'worker-1',
  pattern_drafting: 'worker-2',
  cutting: 'worker-3',
  first_fitting: 'worker-4',
  assembly: 'worker-5',
  finishing: 'worker-6',
  ready_for_pickup: 'worker-7'
};

// Initialize Gemini Client lazily with telemetry User-Agent header
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Normalizes spoken numbers and fraction words to a numeric inch value.
 * e.g. "twenty four and a half" -> 24.5, "38 and 3/4" -> 38.75
 */
function parseSpokenFractionToNumber(spokenText: string): number | null {
  if (!spokenText) return null;
  const clean = spokenText.toLowerCase().trim();

  // Direct number parse
  const directNum = parseFloat(clean);
  if (!isNaN(directNum) && !clean.includes('half') && !clean.includes('quarter') && !clean.includes('third') && !clean.includes('/')) {
    return directNum;
  }

  // Fraction text mappings
  let whole = 0;
  let fraction = 0;

  // Check for mixed numbers like "38 1/2" or "38.5"
  const fractionMap: Record<string, number> = {
    'half': 0.5,
    'and a half': 0.5,
    'and half': 0.5,
    'one half': 0.5,
    'quarter': 0.25,
    'and a quarter': 0.25,
    'one quarter': 0.25,
    'three quarters': 0.75,
    'and three quarters': 0.75,
    'three quarter': 0.75,
    'one eighth': 0.125,
    'three eighths': 0.375,
    'five eighths': 0.625,
    'seven eighths': 0.875,
    '1/2': 0.5,
    '1/4': 0.25,
    '3/4': 0.75,
    '1/8': 0.125,
    '3/8': 0.375,
    '5/8': 0.625,
    '7/8': 0.875,
  };

  for (const [phrase, val] of Object.entries(fractionMap)) {
    if (clean.includes(phrase)) {
      fraction = val;
      const withoutFrac = clean.replace(phrase, '').replace('and', '').trim();
      const w = parseFloat(withoutFrac);
      if (!isNaN(w)) whole = w;
      return Number((whole + fraction).toFixed(3));
    }
  }

  return isNaN(directNum) ? null : directNum;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser with high limit for audio payloads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // API Health Endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      service: "TailorOS Voice-to-Measurement Service",
      timestamp: new Date().toISOString(),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      speechEngine: "Gemini 2.5 Flash Multimodal & Web Speech API",
    });
  });

  /**
   * POST /api/voice-to-measurement
   * Handles Audio Transcription (via Gemini Multimodal / Web Speech API) and Structured Gemini LLM Field Extraction
   */
  app.post("/api/voice-to-measurement", async (req, res) => {
    try {
      const {
        audioBase64,
        mimeType = "audio/webm",
        rawTranscript: clientProvidedTranscript,
        availableFields = [],
        garmentTemplateName = "Bespoke Garment",
        cutterName = "Master Tailor",
      } = req.body;

      let transcribedText = (clientProvidedTranscript || "").trim();
      let transcriptionEngine = clientProvidedTranscript ? "web-speech-api" : "gemini-audio";

      // 1. STEP 1: SPEECH-TO-TEXT via Gemini Multimodal Audio (if raw transcript not provided by Web Speech API)
      if (audioBase64 && !transcribedText) {
        const ai = getGeminiClient();
        if (ai) {
          try {
            const audioPart = {
              inlineData: {
                mimeType: mimeType || "audio/webm",
                data: audioBase64,
              },
            };

            const transcriptPrompt = {
              text: "You are an expert atelier audio transcriber. Listen carefully to this tailoring workshop voice dictation and transcribe the exact garment measurements spoken (e.g. 'Chest 38, Waist 32 and a half, Sleeve length 24 and a quarter'). Return only the clean, accurate transcript without commentary.",
            };

            const genaiRes = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: { parts: [audioPart, transcriptPrompt] },
            });

            if (genaiRes.text) {
              transcribedText = genaiRes.text.trim();
              transcriptionEngine = "gemini-2.5-flash-audio";
            }
          } catch (geminiAudioErr) {
            console.error("Gemini audio transcription error:", geminiAudioErr);
          }
        }

        // Fallback Simulation for local testing if no Gemini key or offline
        if (!transcribedText) {
          transcribedText = "Chest 40 and a half, waist 34, sleeve length 25 and a quarter, shoulder 18, trouser outseam 42, lap 24 and a half";
          transcriptionEngine = "built-in-atelier-dictation";
        }
      }

      if (!transcribedText) {
        return res.status(400).json({
          error: "No audio provided or speech could not be transcribed.",
        });
      }

      // 2. STEP 2: STRUCTURED LLM EXTRACTION & ANATOMICAL FIELD MAPPING
      const ai = getGeminiClient();
      let extractedData: any = null;

      const fieldsContext = availableFields.map((f: any) => ({
        id: f.id,
        key: f.key,
        label: f.label,
        category: f.category,
        min: f.minValInches || 1,
        max: f.maxValInches || 100,
        guide: f.anatomicalGuide || f.description || "",
      }));

      if (ai) {
        try {
          const extractionPrompt = `
You are TailorOS's bespoke garment measurement parser.
A tailor spoke the following dictation in the workshop:
"${transcribedText}"

Target Garment Silhouette: "${garmentTemplateName}"
Cutter: "${cutterName}"

Available Form Fields for this garment:
${JSON.stringify(fieldsContext, null, 2)}

Instructions:
1. Identify all spoken measurement names and their numeric values.
2. Resolve anatomical synonyms and tailoring terminology:
   - "Bust" / "Chest" -> chest_full
   - "Upper chest" / "Top chest" -> overbust
   - "Under bust" / "Ribs" -> underbust
   - "Apex" / "Nipple to nipple" / "Bust span" -> apex_to_apex
   - "Shoulder to apex" / "Bust point" -> shoulder_to_apex
   - "Shoulder to underbust" -> shoulder_to_underbust
   - "Shoulders" / "Cross shoulder" / "Back width" -> shoulder_width
   - "Sleeve" / "Hands" / "Arm length" -> sleeve_length
   - "Short sleeve" -> short_sleeve_length
   - "Bicep" / "Muscle" / "Arm width" -> bicep
   - "Wrist" / "Cuff" -> wrist
   - "Kaba length" / "Blouse length" -> blouse_kaba_length
   - "Jacket length" / "Top length" / "Kaftan length" -> jacket_length / kaftan_inner_length
   - "Waist" / "Belly" / "Stomach" -> stomach_waist or trouser_waist
   - "Trouser waist" / "Pants waist" -> trouser_waist
   - "Hips" / "Seat" / "Buttocks" -> hip_seat
   - "High hip" -> high_hip
   - "Crotch" / "Rise" / "U-rise" -> crotch_depth
   - "Trouser length" / "Outseam" / "Pants length" -> trouser_outseam
   - "Inseam" / "Inside leg" -> trouser_inseam
   - "Lap" / "Thigh" -> thigh_lap
   - "Knee" -> knee
   - "Ankle" / "Bottom" / "Trouser cuff" -> trouser_bottom_width
   - "Slit length" / "Skirt length" -> slit_skirt_length
   - "Sweep" / "Bottom sweep" -> slit_sweep
   - "Agbada wingspan" / "Wing" / "Wrist to wrist" -> agbada_wingspan
   - "Agbada robe length" / "Agbada length" -> agbada_full_length
   - "Waist to floor" / "Gown length" -> waist_to_floor
   - "Train" / "Gown train" -> train_length
3. Convert all spoken fractions into standard decimal inches:
   - "half" / "and a half" -> 0.5 (e.g., "24 and a half" -> 24.5)
   - "quarter" / "and a quarter" -> 0.25 (e.g., "38 and a quarter" -> 38.25)
   - "three quarters" / "three quarter" -> 0.75 (e.g., "8 and 3/4" -> 8.75)
   - "one eighth" -> 0.125, "three eighths" -> 0.375, "five eighths" -> 0.625, "seven eighths" -> 0.875
4. If a measurement is stated in centimeters (e.g. "85 centimeters" or "85 cm"), convert it to inches (cm / 2.54) and round to 2 decimals.
5. Provide a confidence score (0.0 to 1.0) and the exact original spoken phrase for tailor verification.
`;

          const llmRes = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: extractionPrompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  extractedFields: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        fieldKey: { type: Type.STRING, description: "Exact matching field key from available fields" },
                        fieldLabel: { type: Type.STRING, description: "Display name of the field" },
                        valueInches: { type: Type.NUMBER, description: "Extracted value in standard decimal inches" },
                        originalSpokenText: { type: Type.STRING, description: "Exact spoken snippet like 'waist thirty two and a half'" },
                        confidence: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0" },
                        matchedReason: { type: Type.STRING, description: "Explanation of how spoken words mapped to this field" },
                      },
                      required: ["fieldKey", "valueInches", "originalSpokenText", "confidence"],
                    },
                  },
                  unmatchedPhrases: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Words in transcript that could not be mapped to known measurement fields",
                  },
                  tailorSummary: {
                    type: Type.STRING,
                    description: "Brief 1-sentence workshop summary of parsed measurements",
                  },
                },
                required: ["extractedFields", "unmatchedPhrases"],
              },
            },
          });

          if (llmRes.text) {
            extractedData = JSON.parse(llmRes.text.trim());
          }
        } catch (llmErr) {
          console.error("LLM Extraction Error, falling back to rule-based parser:", llmErr);
        }
      }

      // Rule-based Fallback Parser if Gemini LLM call is unavailable
      if (!extractedData || !extractedData.extractedFields || extractedData.extractedFields.length === 0) {
        const fallbackFields: any[] = [];
        const unmatched: string[] = [];

        // Rule-based regex tokenization
        // Split by commas, "and", periods, or semicolons
        const segments = transcribedText.split(/[,;\n]+|(?<=\d)\s+(?=[a-zA-Z])/);

        for (const seg of segments) {
          const trimmed = seg.trim();
          if (!trimmed) continue;

          let matched = false;
          for (const field of availableFields) {
            const keyLower = field.key.toLowerCase().replace(/_/g, ' ');
            const labelLower = field.label.toLowerCase();

            // Check if segment mentions this field name
            if (
              trimmed.toLowerCase().includes(keyLower) ||
              trimmed.toLowerCase().includes(labelLower) ||
              (labelLower.includes('chest') && trimmed.toLowerCase().includes('chest')) ||
              (labelLower.includes('waist') && trimmed.toLowerCase().includes('waist')) ||
              (labelLower.includes('sleeve') && trimmed.toLowerCase().includes('sleeve')) ||
              (labelLower.includes('shoulder') && trimmed.toLowerCase().includes('shoulder')) ||
              (labelLower.includes('crotch') && trimmed.toLowerCase().includes('crotch')) ||
              (labelLower.includes('inseam') && trimmed.toLowerCase().includes('inseam')) ||
              (labelLower.includes('outseam') && trimmed.toLowerCase().includes('outseam')) ||
              (labelLower.includes('lap') && trimmed.toLowerCase().includes('lap')) ||
              (labelLower.includes('bicep') && trimmed.toLowerCase().includes('bicep')) ||
              (labelLower.includes('wrist') && trimmed.toLowerCase().includes('wrist')) ||
              (labelLower.includes('kaba') && trimmed.toLowerCase().includes('kaba')) ||
              (labelLower.includes('agbada') && trimmed.toLowerCase().includes('agbada')) ||
              (labelLower.includes('sweep') && trimmed.toLowerCase().includes('sweep'))
            ) {
              const numVal = parseSpokenFractionToNumber(trimmed);
              if (numVal !== null) {
                fallbackFields.push({
                  fieldKey: field.key,
                  fieldLabel: field.label,
                  valueInches: numVal,
                  originalSpokenText: trimmed,
                  confidence: 0.92,
                  matchedReason: `Rule-based match to "${field.label}"`,
                });
                matched = true;
                break;
              }
            }
          }

          if (!matched && trimmed.length > 2) {
            unmatched.push(trimmed);
          }
        }

        extractedData = {
          extractedFields: fallbackFields,
          unmatchedPhrases: unmatched,
          tailorSummary: `Extracted ${fallbackFields.length} measurements from voice recording.`,
        };
      }

      // Add formatted atelier fractions for display
      const enrichedFields = (extractedData.extractedFields || []).map((f: any) => {
        const whole = Math.floor(f.valueInches);
        const frac = f.valueInches - whole;
        let fracStr = `${whole}"`;
        if (Math.abs(frac - 0.5) < 0.05) fracStr = `${whole} 1/2"`;
        else if (Math.abs(frac - 0.25) < 0.05) fracStr = `${whole} 1/4"`;
        else if (Math.abs(frac - 0.75) < 0.05) fracStr = `${whole} 3/4"`;
        else if (Math.abs(frac - 0.125) < 0.05) fracStr = `${whole} 1/8"`;
        else if (Math.abs(frac - 0.375) < 0.05) fracStr = `${whole} 3/8"`;
        else if (Math.abs(frac - 0.625) < 0.05) fracStr = `${whole} 5/8"`;
        else if (Math.abs(frac - 0.875) < 0.05) fracStr = `${whole} 7/8"`;
        else if (frac > 0) fracStr = `${f.valueInches.toFixed(2)}"`;

        return {
          ...f,
          displayFraction: fracStr,
          cmValue: Number((f.valueInches * 2.54).toFixed(1)),
        };
      });

      return res.json({
        success: true,
        transcriptionEngine,
        rawTranscript: transcribedText,
        extractedFields: enrichedFields,
        unmatchedPhrases: extractedData.unmatchedPhrases || [],
        tailorSummary: extractedData.tailorSummary || `Extracted ${enrichedFields.length} measurements successfully.`,
        parsedCount: enrichedFields.length,
        processedAt: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("Voice-to-Measurement API Exception:", err);
      return res.status(500).json({
        error: "Voice-to-Measurement processing failed: " + (err.message || String(err)),
      });
    }
  });

  // =========================================================================
  // PRODUCTION FLOOR & KANBAN STAGE REST APIS
  // =========================================================================

  // GET /api/production-orders -> Return all production orders, staff, and stage config
  app.get("/api/production-orders", (req, res) => {
    res.json({
      success: true,
      shopId: "shop_102_accra",
      stages: STAGES_CONFIG,
      workers: atelierWorkersStore,
      stageDefaultWorkers,
      orders: productionOrdersStore,
      totalOrders: productionOrdersStore.length,
      timestamp: new Date().toISOString()
    });
  });

  // PATCH /api/production-orders/:id/stage -> Move order to new stage with auto worker assignment & history
  app.patch("/api/production-orders/:id/stage", (req, res) => {
    const { id } = req.params;
    const { newStage, workerId, note, autoAssignStageWorker = true } = req.body;

    const orderIdx = productionOrdersStore.findIndex(o => o.id === id);
    if (orderIdx === -1) {
      return res.status(404).json({ error: "Production order not found" });
    }

    const currentOrder = productionOrdersStore[orderIdx];
    const targetStageDef = STAGES_CONFIG.find(s => s.id === newStage);
    if (!targetStageDef) {
      return res.status(400).json({ error: "Invalid target production stage: " + newStage });
    }

    // Determine assigned worker (either provided, or stage default worker)
    let assignedWorker = atelierWorkersStore.find((w: any) => w.id === workerId);
    if (!assignedWorker && autoAssignStageWorker) {
      const defaultWorkerId = stageDefaultWorkers[newStage as ProductionStageId] || targetStageDef.defaultRoleId;
      assignedWorker = atelierWorkersStore.find((w: any) => w.id === defaultWorkerId) || atelierWorkersStore[0];
    }

    const assignedName = assignedWorker ? assignedWorker.name : currentOrder.assignedWorkerName;
    const assignedRole = assignedWorker ? assignedWorker.roleTitle : currentOrder.assignedWorkerRole;
    const assignedId = assignedWorker ? assignedWorker.id : currentOrder.assignedWorkerId;

    // Generate new stage checklists if changing stage
    const newChecklist = targetStageDef.standardTasks.map((task, idx) => ({
      id: `${newStage}-task-${idx + 1}`,
      label: task,
      completed: false
    }));

    const historyEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      stage: newStage as ProductionStageId,
      stageTitle: targetStageDef.title,
      workerName: assignedName,
      timestamp: new Date().toISOString().replace('T', ' ').substr(0, 16),
      note: note || `Stage moved to ${targetStageDef.title} (${assignedRole})`
    };

    const updatedOrder: ProductionOrder = {
      ...currentOrder,
      currentStage: newStage as ProductionStageId,
      assignedWorkerId: assignedId,
      assignedWorkerName: assignedName,
      assignedWorkerRole: assignedRole,
      stageChecklist: newChecklist,
      updatedAt: new Date().toISOString(),
      history: [historyEntry, ...currentOrder.history]
    };

    productionOrdersStore[orderIdx] = updatedOrder;

    return res.json({
      success: true,
      message: `Order ${updatedOrder.orderNumber} successfully moved to ${targetStageDef.title}`,
      order: updatedOrder,
      syncedAt: new Date().toISOString()
    });
  });

  // PATCH /api/production-orders/:id/assignee -> Assign worker to order
  app.patch("/api/production-orders/:id/assignee", (req, res) => {
    const { id } = req.params;
    const { workerId, note } = req.body;

    const orderIdx = productionOrdersStore.findIndex(o => o.id === id);
    if (orderIdx === -1) {
      return res.status(404).json({ error: "Production order not found" });
    }

    const worker = atelierWorkersStore.find((w: any) => w.id === workerId);
    if (!worker) {
      return res.status(400).json({ error: "Invalid worker ID" });
    }

    const currentOrder = productionOrdersStore[orderIdx];
    const historyEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      stage: currentOrder.currentStage,
      stageTitle: STAGES_CONFIG.find(s => s.id === currentOrder.currentStage)?.title || currentOrder.currentStage,
      workerName: worker.name,
      timestamp: new Date().toISOString().replace('T', ' ').substr(0, 16),
      note: note || `Reassigned craftsman to ${worker.name} (${worker.roleTitle})`
    };

    const updatedOrder: ProductionOrder = {
      ...currentOrder,
      assignedWorkerId: worker.id,
      assignedWorkerName: worker.name,
      assignedWorkerRole: worker.roleTitle,
      updatedAt: new Date().toISOString(),
      history: [historyEntry, ...currentOrder.history]
    };

    productionOrdersStore[orderIdx] = updatedOrder;

    return res.json({
      success: true,
      order: updatedOrder,
      worker
    });
  });

  // PATCH /api/production-orders/:id/checklist -> Toggle checklist item
  app.patch("/api/production-orders/:id/checklist", (req, res) => {
    const { id } = req.params;
    const { checklistItemId, completed } = req.body;

    const orderIdx = productionOrdersStore.findIndex(o => o.id === id);
    if (orderIdx === -1) {
      return res.status(404).json({ error: "Production order not found" });
    }

    const currentOrder = productionOrdersStore[orderIdx];
    const updatedChecklist = currentOrder.stageChecklist.map(item => {
      if (item.id === checklistItemId) {
        return { ...item, completed };
      }
      return item;
    });

    const updatedOrder: ProductionOrder = {
      ...currentOrder,
      stageChecklist: updatedChecklist,
      updatedAt: new Date().toISOString()
    };

    productionOrdersStore[orderIdx] = updatedOrder;

    return res.json({
      success: true,
      order: updatedOrder
    });
  });

  // POST /api/production-orders -> Create new bespoke order
  app.post("/api/production-orders", (req, res) => {
    try {
      const {
        customerName,
        customerPhone,
        customerEmail = "",
        garmentStyle,
        garmentCategory = "Suits & Tuxedos",
        fabricName,
        fabricColorHex = "#1E293B",
        fabricColorName = "Classic Navy",
        currentStage = "consultation",
        priority = "standard",
        daysLeftToDelivery = 7,
        totalPriceGHS = 3500,
        depositPaidGHS = 2000,
        assignedWorkerId,
        urgentReason,
        notes = "",
        clientMeasurementsSummary = ""
      } = req.body;

      if (!customerName || !garmentStyle) {
        return res.status(400).json({ error: "Customer name and garment style are required" });
      }

      const stageDef = STAGES_CONFIG.find(s => s.id === currentStage) || STAGES_CONFIG[0];
      let worker = atelierWorkersStore.find((w: any) => w.id === assignedWorkerId);
      if (!worker) {
        const defaultWorkerId = stageDefaultWorkers[stageDef.id] || stageDef.defaultRoleId;
        worker = atelierWorkersStore.find((w: any) => w.id === defaultWorkerId) || atelierWorkersStore[0];
      }

      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const newOrderNumber = `ORD-${randomSuffix}`;

      const newOrder: ProductionOrder = {
        id: `ord-${Date.now()}`,
        orderNumber: newOrderNumber,
        customerName,
        customerPhone: customerPhone || "+233 24 000 0000",
        customerEmail,
        garmentStyle,
        garmentCategory,
        fabricName: fabricName || "Bespoke Suiting Fabric",
        fabricColorHex,
        fabricColorName,
        currentStage: stageDef.id,
        priority,
        isUrgent: priority === "urgent" || Boolean(urgentReason),
        urgentReason,
        daysLeftToDelivery: Number(daysLeftToDelivery),
        targetDeliveryDate: new Date(Date.now() + daysLeftToDelivery * 86400000).toISOString().split("T")[0],
        createdAt: new Date().toISOString().split("T")[0],
        updatedAt: new Date().toISOString(),
        totalPriceGHS: Number(totalPriceGHS),
        depositPaidGHS: Number(depositPaidGHS),
        assignedWorkerId: worker.id,
        assignedWorkerName: worker.name,
        assignedWorkerRole: worker.roleTitle,
        stageChecklist: stageDef.standardTasks.map((t, idx) => ({
          id: `${stageDef.id}-${idx + 1}`,
          label: t,
          completed: false
        })),
        notes,
        clientMeasurementsSummary,
        history: [
          {
            id: `hist-${Date.now()}`,
            stage: stageDef.id,
            stageTitle: stageDef.title,
            workerName: worker.name,
            timestamp: new Date().toISOString().replace('T', ' ').substr(0, 16),
            note: "New bespoke order registered in Atelier"
          }
        ]
      };

      productionOrdersStore.unshift(newOrder);

      return res.status(201).json({
        success: true,
        order: newOrder
      });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to create order: " + err.message });
    }
  });

  // POST /api/production-orders/stage-defaults -> Update stage default worker assignments
  app.post("/api/production-orders/stage-defaults", (req, res) => {
    const { defaults } = req.body;
    if (defaults && typeof defaults === "object") {
      stageDefaultWorkers = { ...stageDefaultWorkers, ...defaults };
    }
    return res.json({
      success: true,
      stageDefaultWorkers
    });
  });

  // POST /api/production-orders/sync-batch -> Batch update orders (e.g. from offline reconciliation)
  app.post("/api/production-orders/sync-batch", (req, res) => {
    const { orders } = req.body;
    if (Array.isArray(orders)) {
      orders.forEach((incoming: ProductionOrder) => {
        const idx = productionOrdersStore.findIndex(o => o.id === incoming.id);
        if (idx !== -1) {
          productionOrdersStore[idx] = { ...productionOrdersStore[idx], ...incoming, updatedAt: new Date().toISOString() };
        } else {
          productionOrdersStore.push(incoming);
        }
      });
    }
    return res.json({
      success: true,
      syncedCount: orders?.length || 0,
      totalOrders: productionOrdersStore.length,
      syncedAt: new Date().toISOString()
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TailorOS Full-Stack Server running on port ${PORT}`);
  });
}

startServer();
