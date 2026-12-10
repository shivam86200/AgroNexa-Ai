import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const DIAGNOSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isPlantImage: {
      type: Type.BOOLEAN,
      description: 'True if the uploaded image clearly shows a crop, plant, leaf, stem, fruit, root, or agricultural field.',
    },
    crop: {
      type: Type.STRING,
      description: 'Identified crop common name and scientific name, e.g., "Wheat (Triticum aestivum)" or "Tomato (Solanum lycopersicum)". If not a plant, state "Not a Crop Image".',
    },
    detectedCondition: {
      type: Type.STRING,
      description: 'Specific disease, pest infestation, nutrient deficiency, abiotic stress, or "Healthy Foliage (No Significant Pathogen Detected)".',
    },
    confidencePercent: {
      type: Type.INTEGER,
      description: 'Estimated visual confidence score from 0 to 100 based on image clarity and diagnostic certainty.',
    },
    severity: {
      type: Type.STRING,
      description: 'Exactly one of: "Healthy", "Mild", "Moderate", or "Severe".',
    },
    briefIntroduction: {
      type: Type.STRING,
      description: 'A clear, farmer-friendly 2 to 4 sentence introduction explaining what crop is shown, what condition or health status is detected, why it develops, and why timely action matters.',
    },
    estimatedYieldImpact: {
      type: Type.STRING,
      description: 'Concise estimate of potential crop yield impact if left unmanaged, e.g., "Low (0–5%)" or "Moderate (15–30% if untreated)".',
    },
    bestTimeToAct: {
      type: Type.STRING,
      description: 'Recommended action window, e.g., "Within 24–48 hours", "Immediate attention advised", or "Routine weekly scouting".',
    },
    possibleSymptoms: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 5 specific visual symptoms directly observed in the uploaded image.',
    },
    protectionGuide: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '4 to 5 clear, practical step-by-step instructions explaining how to protect the crop right now and stop spread to healthy plants.',
    },
    recommendedNextSteps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description: 'Must be one of: "Cultural", "Biological", "Chemical (Safety First)", or "Monitoring".',
          },
          instruction: {
            type: Type.STRING,
            description: 'Detailed, actionable agronomy recommendation grounded in ICAR/State Agricultural University standards. For Chemical (Safety First), mention consulting local KVK/extension officers and following statutory product labels.',
          },
        },
        required: ['category', 'instruction'],
      },
      description: 'Exactly 4 structured action cards covering Cultural, Biological, Chemical (Safety First), and Monitoring.',
    },
    preventionTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 4 long-term prevention, resistant cultivar, and seed/soil health guidelines.',
    },
    disclaimer: {
      type: Type.STRING,
      description: 'Short agronomy safety disclaimer reminding the farmer this is AI-assisted guidance to verify with local KVK/extension specialists.',
    },
  },
  required: [
    'isPlantImage',
    'crop',
    'detectedCondition',
    'confidencePercent',
    'severity',
    'briefIntroduction',
    'estimatedYieldImpact',
    'bestTimeToAct',
    'possibleSymptoms',
    'protectionGuide',
    'recommendedNextSteps',
    'preventionTips',
    'disclaimer',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/diagnosis', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'AI diagnosis service is not configured. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      const { imageBase64, mimeType, cropHint, language, location } = req.body ?? {};

      if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
        return res.status(400).json({ error: 'Please upload a valid crop image.' });
      }

      if (typeof mimeType !== 'string' || !ALLOWED_MIME_TYPES.has(mimeType)) {
        return res.status(400).json({ error: 'Unsupported image format. Please use JPG, PNG, or WEBP.' });
      }

      const safeLanguage = typeof language === 'string' && language.trim() ? language.trim() : 'English';
      const safeLocation = typeof location === 'string' && location.trim() ? location.trim() : 'India';
      const safeCropHint = typeof cropHint === 'string' && cropHint.trim() ? cropHint.trim().slice(0, 200) : '';

      const promptLines = [
        'Analyze this uploaded agricultural image carefully.',
        `Farmer region/context: ${safeLocation}.`,
        safeCropHint ? `Farmer note / crop hint: ${safeCropHint}.` : 'No crop hint provided — identify the crop directly from visual features.',
        `Respond in ${safeLanguage} for all descriptive text fields (keep the 4 next-step category enum keys exactly as: "Cultural", "Biological", "Chemical (Safety First)", "Monitoring", and severity strictly as one of: "Healthy", "Mild", "Moderate", "Severe").`,
        'Provide:',
        '1. Accurate crop and condition identification (disease, pest damage, nutrient deficiency, abiotic stress, or healthy crop).',
        '2. A clear brief introduction explaining what was found and why it happens.',
        '3. Visual symptoms actually visible in the uploaded photo.',
        '4. Practical "How to Protect Your Crop" steps farmers can take immediately.',
        '5. All 4 structured Recommended Next Steps cards (Cultural, Biological, Chemical (Safety First), Monitoring).',
        '6. Long-term prevention and seed health recommendations.',
        'If the image does not show a plant or crop, set isPlantImage to false and explain politely in briefIntroduction to upload a clear crop/leaf/stem/fruit photo.',
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text: promptLines.join('\n'),
            },
          ],
        },
        config: {
          systemInstruction:
            'You are AgroNexa AI, a senior plant pathologist and agronomy advisor trained on ICAR (Indian Council of Agricultural Research), PAU (Punjab Agricultural University), and State Agricultural University extension practices. Be visually honest, practical, farmer-friendly, and safety-conscious. Never claim 100% laboratory certainty; always encourage verifying chemical dosages with local Krishi Vigyan Kendra (KVK) officers and registered product labels.',
          responseMimeType: 'application/json',
          responseSchema: DIAGNOSIS_RESPONSE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'AI returned an empty diagnostic response. Please try again.' });
      }

      const parsed = JSON.parse(rawText);
      return res.json(parsed);
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      console.error('Diagnosis API error:', err);
      const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
      const message =
        status === 403 || status === 401
          ? 'Unable to authenticate with the Gemini AI service. Please verify your API key in Settings > Secrets.'
          : status === 429
          ? 'AI diagnosis rate limit reached temporarily. Please wait a moment and try again.'
          : err?.message || 'Failed to analyze the crop image. Please try again.';
      return res.status(status).json({ error: message });
    }
  });

  const SPRAY_ADVISORY_RESPONSE_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      status: {
        type: Type.STRING,
        description: 'Exactly one of: "SUITABLE", "REVIEW REQUIRED", "UNSUITABLE", or "INSUFFICIENT DATA".',
      },
      summary: {
        type: Type.STRING,
        description:
          'Concise 1 to 2 sentence overall spray decision summary referencing the live weather at the exact farm location, the target crop, and the chemical/product (or foliar spray guidance for the crop).',
      },
      reasons: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description:
          '1 to 4 specific, data-grounded bullet reasons citing the exact live Open-Meteo wind, humidity/Delta T, temperature, and rain forecast values.',
      },
      weatherFactors: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            factor: {
              type: Type.STRING,
              description:
                'Must be one of the 6 exact titles: "Wind Speed & Drift Risk", "Wind Direction", "Relative Humidity & Evaporation Risk", "Rainfall Forecast & Rain-Fast Window", "Temperature", "Crop & Product Restrictions".',
            },
            currentValue: {
              type: Type.STRING,
              description: 'Exact live measurement string formatted cleanly (e.g., "3.8 km/h (gusts 14 km/h)", "E (93°)", "80% (Delta T 2.3°C)", "41% prob / 0 mm (next 3h)", "15.7°C (feels like 15.8°C)", or "<Product> → <Crop>").',
            },
            safeThreshold: {
              type: Type.STRING,
              description: 'Verified crop/formulation benchmark range (e.g., "2–15 km/h (gusts ≤ 22 km/h)", "RH 40%–85%, Delta T 2–8°C", "< 30% prob, < 0.5 mm during 3h rain-fast window").',
            },
            status: {
              type: Type.STRING,
              description: 'Exactly one of: "suitable", "review", "unsuitable", or "insufficient".',
            },
            explanation: {
              type: Type.STRING,
              description: 'Clear 1 to 2 sentence agricultural explanation tied directly to the live telemetry and the specific crop/product. Never include pesticide dosages.',
            },
            sourceReference: {
              type: Type.STRING,
              description: 'Short institutional reference basis, e.g., "ICAR / PAU Package of Practices & CIB&RC Guidelines" or "PAU Safe Spraying & Drift Management Practice".',
            },
          },
          required: ['factor', 'currentValue', 'safeThreshold', 'status', 'explanation', 'sourceReference'],
        },
        description: 'Exactly 6 structured factor assessments in order: Wind Speed & Drift Risk, Wind Direction, Relative Humidity & Evaporation Risk, Rainfall Forecast & Rain-Fast Window, Temperature, Crop & Product Restrictions.',
      },
      recommendations: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description:
          '4 to 5 concise, actionable field next steps (microclimate inspection, low-drift nozzle calibration, crop-specific foliage/flowering/timing precautions, and PPE). Strictly NO pesticide dosage recommendations.',
      },
      guidanceSource: {
        type: Type.STRING,
        description:
          'Short attribution string naming the agricultural guidance basis, e.g., "AgroNexa AI Agronomy Analysis (ICAR / PAU / CIB&RC Guidelines)".',
      },
    },
    required: ['status', 'summary', 'reasons', 'weatherFactors', 'recommendations', 'guidanceSource'],
  };

  app.post('/api/spray-advisory', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'AI spray advisory service is not configured. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      const { crop, chemicalName, targetPest, weather } = req.body ?? {};

      if (typeof crop !== 'string' || crop.trim().length < 2) {
        return res.status(400).json({ error: 'A valid target crop name is required.' });
      }
      if (!weather || typeof weather !== 'object' || typeof weather.temperatureC !== 'number') {
        return res.status(400).json({ error: 'Valid live weather telemetry is required for spray evaluation.' });
      }

      const safeCrop = crop.trim().slice(0, 120);
      const safeChemical =
        typeof chemicalName === 'string' && chemicalName.trim()
          ? chemicalName.trim().slice(0, 140)
          : '';
      const safePest =
        typeof targetPest === 'string' && targetPest.trim()
          ? targetPest.trim().slice(0, 160)
          : 'General crop protection / preventive foliar spray';

      const hourlySummary = Array.isArray(weather.hourlyNext6h)
        ? weather.hourlyNext6h
            .slice(0, 6)
            .map(
              (h: {
                time?: string;
                temperatureC?: number;
                humidityPercent?: number;
                precipitationProbabilityPercent?: number;
                precipitationMm?: number;
                windSpeedKmh?: number;
                windGustsKmh?: number;
              }) =>
                `${h.time ?? ''}: ${h.temperatureC ?? '?'}°C, RH ${h.humidityPercent ?? '?'}%, Rain ${h.precipitationProbabilityPercent ?? '?'}% (${h.precipitationMm ?? 0} mm), Wind ${h.windSpeedKmh ?? '?'} km/h (gusts ${h.windGustsKmh ?? '?'} km/h)`
            )
            .join('\n')
        : 'Not available';

      const prompt = [
        `Evaluate live weather-aware foliar spray suitability for the following farmer request:`,
        `- Target Crop: ${safeCrop}`,
        `- Farm Location: ${weather.locationDisplayName || 'India'}`,
        `- Chemical / Product: ${safeChemical || 'Not specified (evaluate general foliar spray conditions for this crop and remind farmer to verify registered CIB&RC product label)'}`,
        `- Target Disease / Pest: ${safePest}`,
        ``,
        `LIVE WEATHER TELEMETRY (${weather.dataSource || 'Open-Meteo Weather API (Live)'}, observed ${weather.observedAt || 'current'}):`,
        `- Ambient Temperature: ${weather.temperatureC}°C (feels like ${weather.feelsLikeC}°C)`,
        `- Sky Condition: ${weather.condition || 'N/A'}`,
        `- Relative Humidity: ${weather.humidityPercent}% (Delta T: ${weather.deltaT}°C)`,
        `- Wind Velocity: ${weather.windSpeedKmh} km/h (gusts ${weather.windGustsKmh} km/h)`,
        `- Wind Direction: ${weather.windDirection} (${weather.windDirectionDeg}°)`,
        `- Current Precipitation: ${weather.currentPrecipitationMm} mm`,
        `- Next 6h Rain Forecast: ${weather.rainProbabilityNext6hPercent}% max probability, ${weather.rainAmountNext6hMm} mm total`,
        `- Next 6h Peak Wind: ${weather.maxWindNext6hKmh} km/h`,
        ``,
        `NEXT 6 HOURS HOURLY FORECAST:`,
        hourlySummary,
        ``,
        `INSTRUCTIONS:`,
        `1. Produce a precise, structured 6-factor Weather-Aware Spray Decision tailored specifically to ${safeCrop}${safeChemical ? ` and ${safeChemical}` : ''}.`,
        `2. Include all 6 exact factors in order: "Wind Speed & Drift Risk", "Wind Direction", "Relative Humidity & Evaporation Risk", "Rainfall Forecast & Rain-Fast Window", "Temperature", and "Crop & Product Restrictions".`,
        `3. Use the exact live weather measurements above in every factor's currentValue and explanation. Never alter or invent weather numbers.`,
        `4. Determine realistic, crop-appropriate agronomy thresholds grounded in ICAR, State Agricultural University (PAU/IIHR/IARI), and CIB&RC spraying practices for ${safeCrop} (for example, rain-fast period, heat/phytotoxicity limits for delicate vegetable/fruit foliage vs field crops, pollinator/flowering precautions, and drift limits).`,
        `5. Aggregate overall status strictly from the 6 factors: if any factor is "unsuitable", overall status MUST be "UNSUITABLE"; else if any factor is "review", overall status MUST be "REVIEW REQUIRED"; else "SUITABLE".`,
        `6. In "Crop & Product Restrictions", mention crop-specific precautions for ${safeCrop} (dry foliage, dew/midday heat avoidance, flowering/pollinator safety if relevant, PHI and CIB&RC label verification, and note the target pest/disease: ${safePest}). If ${safeChemical || 'a product'} is not registered for ${safeCrop}, clearly flag status as "review" and instruct the farmer to confirm CIB&RC registration for ${safeCrop} with a local KVK.`,
        `7. STRICT SAFETY RULE: NEVER recommend pesticide dosages (no ml/L, g/acre, kg/ha, or mixing rates).`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are AgroNexa AI, a senior Indian agronomy and agricultural meteorology specialist trained on ICAR, IIHR, PAU Package of Practices, and CIB&RC safe spraying standards. Produce crisp, practical, farmer-ready weather-aware spray evaluations grounded strictly in the provided live Open-Meteo telemetry. Never recommend pesticide dosages.',
          responseMimeType: 'application/json',
          responseSchema: SPRAY_ADVISORY_RESPONSE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'AI returned an empty spray evaluation. Please try again.' });
      }

      const parsed = JSON.parse(rawText);

      const validStatuses = new Set(['SUITABLE', 'REVIEW REQUIRED', 'UNSUITABLE', 'INSUFFICIENT DATA']);
      const normalizedStatus = validStatuses.has(parsed.status) ? parsed.status : 'REVIEW REQUIRED';

      const outcomeMap: Record<string, string> = {
        SUITABLE: 'Conditions may be suitable.',
        UNSUITABLE: 'Conditions are unsuitable.',
        'REVIEW REQUIRED': 'Review required.',
        'INSUFFICIENT DATA': 'Insufficient data.',
      };

      const validFactorStatuses = new Set(['suitable', 'review', 'unsuitable', 'insufficient']);
      const normalizedFactors = Array.isArray(parsed.weatherFactors)
        ? parsed.weatherFactors.map((f: Record<string, unknown>) => {
            const fStatus =
              typeof f.status === 'string' && validFactorStatuses.has(f.status.toLowerCase())
                ? f.status.toLowerCase()
                : 'review';
            return {
              factor: String(f.factor || 'Environmental Factor'),
              currentValue: String(f.currentValue || '—'),
              safeThreshold: String(f.safeThreshold || 'Verify product label'),
              status: fStatus,
              isSafe: fStatus === 'suitable',
              explanation: String(f.explanation || ''),
              sourceReference: String(f.sourceReference || 'ICAR / PAU & CIB&RC Guidelines'),
            };
          })
        : [];

      const outcomeLabel = outcomeMap[normalizedStatus] || 'Review required.';

      return res.json({
        status: normalizedStatus,
        outcomeLabel,
        title: outcomeLabel,
        summary: String(parsed.summary || ''),
        reasons: Array.isArray(parsed.reasons) ? parsed.reasons.map(String) : [],
        weatherFactors: normalizedFactors,
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.map(String) : [],
        guidanceSource: String(
          parsed.guidanceSource || 'AgroNexa AI Agronomy Analysis (ICAR / PAU / CIB&RC Guidelines)'
        ),
        weatherTimestamp: String(weather.observedAt || ''),
        dataSource: String(weather.dataSource || 'Open-Meteo Weather API (Live)'),
        isDemoData: Boolean(weather.isDemoData),
        legalDisclaimer:
          'Agricultural Safety Notice: Weather-aware spray guidance is decision-support information only and does not recommend pesticide dosages. Always verify the CIB&RC registered product label, PAU/ICAR Package of Practices, Pre-Harvest Interval (PHI), and local Krishi Vigyan Kendra (KVK) guidance before applying any crop protection product.',
      });
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      console.error('Spray Advisory AI error:', err);
      const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
      const message =
        status === 403 || status === 401
          ? 'Unable to authenticate with the Gemini AI service. Please verify your API key in Settings > Secrets.'
          : status === 429
          ? 'AI spray advisory rate limit reached temporarily. Please wait a moment and try again.'
          : err?.message || 'Failed to run AI weather-aware spray analysis. Please try again.';
      return res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgroNexa AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
