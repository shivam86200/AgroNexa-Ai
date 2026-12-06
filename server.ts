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
