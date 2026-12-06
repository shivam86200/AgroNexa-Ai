import { DiagnosisResult, RAGSource } from '../types';
import { VERIFIED_RAG_SOURCES, searchRAGSources } from './ragService';

export interface AnalyzeCropParams {
  file: File;
  cropHint?: string;
  languageName?: string;
  location?: string;
}

interface PreparedImage {
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  previewDataUrl: string;
}

const MAX_DIMENSION = 1280;

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

export const prepareImageForUpload = async (file: File): Promise<PreparedImage> => {
  const originalDataUrl = await readFileAsDataUrl(file);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { width, height } = img;
      const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        const mime = (file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg') as PreparedImage['mimeType'];
        resolve({
          base64: originalDataUrl.split(',')[1] || '',
          mimeType: mime,
          previewDataUrl: originalDataUrl,
        });
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
      resolve({
        base64: compressedDataUrl.split(',')[1] || '',
        mimeType: 'image/jpeg',
        previewDataUrl: compressedDataUrl,
      });
    };

    img.onerror = () => {
      const mime = (file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg') as PreparedImage['mimeType'];
      resolve({
        base64: originalDataUrl.split(',')[1] || '',
        mimeType: mime,
        previewDataUrl: originalDataUrl,
      });
    };

    img.src = originalDataUrl;
  });
};

const matchVerifiedSources = (crop: string, condition: string): RAGSource[] => {
  const matched = searchRAGSources(`${crop} ${condition}`, crop.split('(')[0].trim());
  if (matched.length >= 2) return matched.slice(0, 2);
  if (matched.length === 1) {
    const extra = VERIFIED_RAG_SOURCES.find((s) => s.id !== matched[0].id && s.id === 'src_icar_spray_protocols');
    return extra ? [matched[0], extra] : matched;
  }
  return [VERIFIED_RAG_SOURCES[2], VERIFIED_RAG_SOURCES[5]];
};

const normalizeSeverity = (value: unknown): DiagnosisResult['severity'] => {
  const s = String(value || '').toLowerCase();
  if (s.includes('healthy')) return 'Healthy';
  if (s.includes('severe') || s.includes('high') || s.includes('critical')) return 'Severe';
  if (s.includes('moderate') || s.includes('medium')) return 'Moderate';
  return 'Mild';
};

const normalizeStepCategory = (
  value: unknown
): DiagnosisResult['recommendedNextSteps'][number]['category'] => {
  const c = String(value || '').toLowerCase();
  if (c.includes('bio')) return 'Biological';
  if (c.includes('chem')) return 'Chemical (Safety First)';
  if (c.includes('monitor')) return 'Monitoring';
  return 'Cultural';
};

export const analyzeCropImage = async ({
  file,
  cropHint,
  languageName = 'English',
  location = 'Jalandhar, Punjab',
}: AnalyzeCropParams): Promise<DiagnosisResult> => {
  const prepared = await prepareImageForUpload(file);

  const response = await fetch('/api/diagnosis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: prepared.base64,
      mimeType: prepared.mimeType,
      cropHint: cropHint?.trim() || undefined,
      language: languageName,
      location,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.error || 'Unable to analyze this crop photo right now. Please try again.');
  }

  const crop = String(payload.crop || 'Unidentified Crop');
  const detectedCondition = String(payload.detectedCondition || 'Assessment Complete');
  const confidencePercent = Math.max(0, Math.min(100, Math.round(Number(payload.confidencePercent) || 80)));

  const rawSteps = Array.isArray(payload.recommendedNextSteps) ? payload.recommendedNextSteps : [];
  const recommendedNextSteps = rawSteps
    .filter((step: unknown) => step && typeof step === 'object')
    .map((step: { category?: unknown; instruction?: unknown }) => ({
      category: normalizeStepCategory(step.category),
      instruction: String(step.instruction || '').trim(),
    }))
    .filter((step: { instruction: string }) => step.instruction.length > 0);

  return {
    id: 'diag_' + Date.now().toString(36),
    timestamp: 'Just now',
    isPlantImage: payload.isPlantImage !== false,
    crop,
    detectedCondition,
    confidencePercent,
    severity: normalizeSeverity(payload.severity),
    imageUrl: prepared.previewDataUrl,
    briefIntroduction: String(
      payload.briefIntroduction ||
        `Visual assessment completed for ${crop}. Review the observed symptoms, crop protection guide, and recommended next steps below.`
    ),
    estimatedYieldImpact: payload.estimatedYieldImpact ? String(payload.estimatedYieldImpact) : undefined,
    bestTimeToAct: payload.bestTimeToAct ? String(payload.bestTimeToAct) : undefined,
    possibleSymptoms: Array.isArray(payload.possibleSymptoms)
      ? payload.possibleSymptoms.map((s: unknown) => String(s)).filter(Boolean)
      : [],
    protectionGuide: Array.isArray(payload.protectionGuide)
      ? payload.protectionGuide.map((s: unknown) => String(s)).filter(Boolean)
      : [],
    recommendedNextSteps,
    preventionTips: Array.isArray(payload.preventionTips)
      ? payload.preventionTips.map((s: unknown) => String(s)).filter(Boolean)
      : [],
    sources: matchVerifiedSources(crop, detectedCondition),
    disclaimer: String(
      payload.disclaimer ||
        'This diagnosis is AI-assisted and not a guaranteed clinical identification. Consult a qualified agricultural expert or your local Krishi Vigyan Kendra (KVK) before applying pesticides or chemical treatments.'
    ),
  };
};
