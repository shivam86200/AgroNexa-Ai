import { ChatMessage, LanguageCode, RAGSource } from '../types';
import { searchRAGSources, VERIFIED_RAG_SOURCES } from './ragService';

export interface AssistantResponsePayload {
  replyText: string;
  confidencePercent: number;
  detectedIntent: string;
  cropContext: string;
  locationContext: string;
  sources: RAGSource[];
  possibleCauses?: string[];
  recommendedSteps?: string[];
  safetyNotice: string;
  needsExpertEscalation?: boolean;
}

const SAMPLE_KNOWLEDGE_BASE: Record<
  string,
  {
    replyEn: string;
    replyPa: string;
    replyHi: string;
    confidence: number;
    crop: string;
    intent: string;
    sources: RAGSource[];
    causesEn: string[];
    causesPa: string[];
    causesHi: string[];
    stepsEn: string[];
    stepsPa: string[];
    stepsHi: string[];
  }
> = {
  yellow_leaves: {
    intent: 'Crop Foliar Symptom / Yellowing Diagnosis',
    crop: 'Wheat (Triticum aestivum)',
    confidence: 87,
    sources: [VERIFIED_RAG_SOURCES[0], VERIFIED_RAG_SOURCES[2]],
    replyEn:
      'Yellowing of wheat leaves typically points to three predominant agricultural factors in northern India: Nitrogen/Zinc deficiency, initial Yellow Stripe Rust fungal onset, or root asphyxiation caused by temporary waterlogging after irrigation.',
    replyPa:
      'ਕਣਕ ਦੇ ਪੱਤੇ ਪੀਲੇ ਪੈਣ ਦੇ ਮੁੱਖ ਕਾਰਨ ਨਾਈਟ੍ਰੋਜਨ ਜਾਂ ਜ਼ਿੰਕ ਦੀ ਘਾਟ, ਪੀਲੀ ਕੁੰਗੀ (Yellow Rust) ਦੀ ਸ਼ੁਰੂਆਤ, ਜਾਂ ਭਾਰੀ ਪਾਣੀ ਲੱਗਣ ਕਾਰਨ ਜੜ੍ਹਾਂ ਦਾ ਸਾਹ ਘੁੱਟਣਾ ਹੋ ਸਕਦੇ ਹਨ।',
    replyHi:
      'गेहूं की पत्तियों का पीला पड़ना आमतौर पर नाइट्रोजन या जिंक की कमी, पीली रतुआ (येलो रस्ट) कवक की शुरुआत, या सिंचाई के बाद जलभराव के कारण होता है।',
    causesEn: [
      'Nitrogen deficiency: Older leaves at the base turn pale yellow first while veins remain visible.',
      'Zinc/Manganese deficiency: Interveinal chlorosis and stunted tiller growth, common in alkaline soils.',
      'Yellow Stripe Rust (Puccinia striiformis): Small yellow pustules forming lines; spores rub off on hands.',
      'Waterlogging stress: Excessive post-irrigation pooling starving root tips of oxygen.'
    ],
    causesPa: [
      'ਨਾਈਟ੍ਰੋਜਨ ਦੀ ਕਮੀ: ਹੇਠਲੇ ਪੁਰਾਣੇ ਪੱਤੇ ਪਹਿਲਾਂ ਪੀਲੇ ਪੈਂਦੇ ਹਨ।',
      'ਜ਼ਿੰਕ ਜਾਂ ਮੈਂਗਨੀਜ਼ ਦੀ ਘਾਟ: ਪੱਤਿਆਂ ਦੀਆਂ ਨਾੜੀਆਂ ਵਿਚਕਾਰ ਪੀਲਾਪਣ ਅਤੇ ਬੂਟੇ ਦਾ ਵਾਧਾ ਰੁਕਣਾ।',
      'ਪੀਲੀ ਕੁੰਗੀ (Stripe Rust): ਪੱਤਿਆਂ ਉੱਤੇ ਪੀਲੀਆਂ ਧਾਰੀਆਂ ਅਤੇ ਉਂਗਲਾਂ ਨਾਲ ਛੂਹਣ ਤੇ ਪੀਲਾ ਪਾਊਡਰ ਲੱਗਣਾ।',
      'ਪਾਣੀ ਦਾ ਖੜਾਅ: ਭਾਰੀ ਸਿੰਚਾਈ ਕਾਰਨ ਜੜ੍ਹਾਂ ਤੱਕ ਹਵਾ ਨਾ ਪਹੁੰਚਣਾ।'
    ],
    causesHi: [
      'नाइट्रोजन की कमी: निचले पुराने पत्ते पहले हल्के पीले पड़ते हैं।',
      'जिंक या मैंगनीज की कमी: पत्तियों की नसों के बीच पीलापन और पौधे का धीमा विकास।',
      'पीला रतुआ (स्ट्राइप रस्ट): पत्तियों पर पीली धारियां और छूने पर उंगलियों पर पीला पाउडर लगना।',
      'जलभराव का तनाव: अत्यधिक सिंचाई के कारण जड़ों में ऑक्सीजन की कमी।'
    ],
    stepsEn: [
      'Field Scouting: Check if yellow pustules are arranged in stripes. If powder rubs off on your fingers, suspect fungal rust.',
      'Drainage check: Ensure no standing water remains in low-lying furrow depressions.',
      'Nutrient correction: If due to nitrogen deficiency, broadcast a light dose of urea (25 kg/acre) before next light irrigation.',
      'Safety disclaimer: For suspected fungal infection, consult PAU or local KVK extension officers before applying fungicides.'
    ],
    stepsPa: [
      'ਖੇਤ ਦਾ ਨਿਰੀਖਣ: ਪੱਤਿਆਂ ਨੂੰ ਹੱਥ ਨਾਲ ਛੂਹ ਕੇ ਦੇਖੋ ਕਿ ਪੀਲਾ ਪਾਊਡਰ ਲੱਗਦਾ ਹੈ ਜਾਂ ਨਹੀਂ।',
      'ਪਾਣੀ ਦੀ ਨਿਕਾਸੀ: ਖੇਤ ਦੇ ਨੀਵੇਂ ਹਿੱਸਿਆਂ ਵਿੱਚੋਂ ਵਾਧੂ ਪਾਣੀ ਤੁਰੰਤ ਬਾਹਰ ਕੱਢੋ।',
      'ਖੁਰਾਕ ਪ੍ਰਬੰਧਨ: ਜੇ ਨਾਈਟ੍ਰੋਜਨ ਦੀ ਕਮੀ ਹੈ ਤਾਂ ਹਲਕੀ ਯੂਰੀਆ (25 ਕਿਲੋ ਪ੍ਰਤੀ ਏਕੜ) ਛਿੜਕੋ।',
      'ਸੁਰੱਖਿਆ ਸਲਾਹ: ਉੱਲੀਮਾਰ ਦਵਾਈ ਵਰਤਣ ਤੋਂ ਪਹਿਲਾਂ ਸਥਾਨਕ ਖੇਤੀਬਾੜੀ ਅਧਿਕਾਰੀ ਨਾਲ ਸਲਾਹ ਕਰੋ।'
    ],
    stepsHi: [
      'खेत का निरीक्षण: पत्तियों को हाथ से छूकर देखें कि पीला पाउडर छूटता है या नहीं।',
      'जल निकासी: खेत के निचले हिस्सों से अतिरिक्त पानी तुरंत निकालें।',
      'पोषक तत्व प्रबंधन: यदि नाइट्रोजन की कमी है, तो हल्की यूरिया (25 किग्रा प्रति एकड़) डालें।',
      'सुरक्षा सलाह: कवकनाशी का उपयोग करने से पहले स्थानीय कृषि विशेषज्ञ से सलाह लें।'
    ]
  },
  fertilizer: {
    intent: 'Fertilizer & Soil Nutrition Guidance',
    crop: 'Wheat / Paddy General',
    confidence: 90,
    sources: [VERIFIED_RAG_SOURCES[0], VERIFIED_RAG_SOURCES[5]],
    replyEn:
      'Optimal fertilizer application follows soil-test-based nutrient management. For wheat under irrigated conditions in northern India, ICAR/PAU standard recommendations are 50 kg N (approx 110 kg Urea), 25 kg P2O5 (approx 155 kg Single Superphosphate), and 12 kg K2O per acre.',
    replyPa:
      'ਖਾਦ ਦੀ ਵਰਤੋਂ ਹਮੇਸ਼ਾ ਮਿੱਟੀ ਪਰਖ ਰਿਪੋਰਟ ਦੇ ਆਧਾਰ ਤੇ ਕਰਨੀ ਚਾਹੀਦੀ ਹੈ। ਨਹਿਰੀ ਜਾਂ ਟਿਊਬਵੈਲ ਵਾਲੀ ਕਣਕ ਲਈ ਪੀ.ਏ.ਯੂ ਅਨੁਸਾਰ ਪ੍ਰਤੀ ਏਕੜ 110 ਕਿਲੋ ਯੂਰੀਆ ਅਤੇ 155 ਕਿਲੋ ਸਿੰਗਲ ਸੁਪਰਫਾਸਫੇਟ ਸਿਫਾਰਸ਼ ਕੀਤੀ ਜਾਂਦੀ ਹੈ।',
    replyHi:
      'उर्वरक का उपयोग हमेशा मिट्टी परीक्षण के आधार पर किया जाना चाहिए। सिंचित गेहूं के लिए आईसीएआर/पीएयू के अनुसार प्रति एकड़ लगभग 110 किग्रा यूरिया और 155 किग्रा सिंगल सुपरफॉस्फेट की सिफारिश की जाती है।',
    causesEn: ['Soil nutrient depletion', 'Imbalanced urea broadcasting without phosphate/potash balance'],
    causesPa: ['ਮਿੱਟੀ ਵਿੱਚ ਖੁਰਾਕੀ ਤੱਤਾਂ ਦੀ ਕਮੀ', 'ਬਿਨਾਂ ਫਾਸਫੋਰਸ ਜਾਂ ਪੋਟਾਸ਼ ਦੇ ਸਿਰਫ਼ ਯੂਰੀਆ ਪਾਉਣਾ'],
    causesHi: ['मिट्टी में पोषक तत्वों की कमी', 'केवल यूरिया का अत्यधिक उपयोग'],
    stepsEn: [
      'Apply all phosphatic and potassic fertilizers at sowing time in bands.',
      'Split urea application into two equal top-dressings at first irrigation (crown root initiation) and second irrigation.',
      'In zinc-deficient soils, apply 10 kg Zinc Sulphate (21%) per acre at sowing.'
    ],
    stepsPa: [
      'ਫਾਸਫੋਰਸ ਅਤੇ ਪੋਟਾਸ਼ ਖਾਦ ਬਿਜਾਈ ਵੇਲੇ ਪਾਓ।',
      'ਯੂਰੀਆ ਨੂੰ ਦੋ ਬਰਾਬਰ ਕਿਸ਼ਤਾਂ ਵਿੱਚ ਪਹਿਲੇ ਅਤੇ ਦੂਜੇ ਪਾਣੀ ਵੇਲੇ ਪਾਓ।',
      'ਜੇਕਰ ਜ਼ਿੰਕ ਦੀ ਘਾਟ ਹੋਵੇ ਤਾਂ 10 ਕਿਲੋ ਜ਼ਿੰਕ ਸਲਫੇਟ (21%) ਪ੍ਰਤੀ ਏਕੜ ਬਿਜਾਈ ਵੇਲੇ ਪਾਓ।'
    ],
    stepsHi: [
      'बुवाई के समय फॉस्फोरस और पोटाश उर्वरक डालें।',
      'यूरिया को दो बराबर किस्तों में पहले और दूसरे पानी पर डालें।',
      'जिंक की कमी होने पर बुवाई के समय 10 किग्रा जिंक सल्फेट (21%) प्रति एकड़ डालें।'
    ]
  },
  weather_rain: {
    intent: 'Weather Advisory & Irrigation Timing',
    crop: 'All Field Crops',
    confidence: 85,
    sources: [VERIFIED_RAG_SOURCES[2]],
    replyEn:
      'Current microclimate data for Jalandhar indicates moderate 74% humidity with 20% rain probability. If you are planning irrigation, avoid heavy flooding if rain chances exceed 40% later this week.',
    replyPa:
      'ਜਲੰਧਰ ਦੇ ਮੌਜੂਦਾ ਮੌਸਮ ਅਨੁਸਾਰ ਨਮੀ 74% ਅਤੇ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ 20% ਹੈ। ਜੇਕਰ ਤੁਸੀਂ ਪਾਣੀ ਲਗਾਉਣ ਦੀ ਯੋਜਨਾ ਬਣਾ ਰਹੇ ਹੋ, ਤਾਂ ਹਲਕਾ ਪਾਣੀ ਲਗਾਓ ਕਿਉਂਕਿ ਹਫਤੇ ਦੇ ਅਖੀਰ ਵਿੱਚ ਬੱਦਲਵਾਈ ਵਧ ਸਕਦੀ ਹੈ।',
    replyHi:
      'जालंधर के वर्तमान मौसम के अनुसार आर्द्रता 74% और बारिश की संभावना 20% है। यदि आप सिंचाई की योजना बना रहे हैं, तो हल्का पानी दें क्योंकि सप्ताहांत में बारिश की संभावना बढ़ सकती है।',
    causesEn: ['Monsoon retreat microclimate transition', 'Localized humidity variations'],
    causesPa: ['ਮੌਸਮੀ ਤਬਦੀਲੀ', 'ਨਮੀ ਦੀ ਮਾਤਰਾ ਵਿੱਚ ਵਾਧਾ'],
    causesHi: ['मौसमी बदलाव', 'आर्द्रता में वृद्धि'],
    stepsEn: [
      'Monitor field soil moisture via spade test at 10-15 cm depth.',
      'Hold chemical spraying if cloud cover develops and wind speed exceeds 15 km/h.',
      'Clear drainage furrows to avoid localized puddling.'
    ],
    stepsPa: [
      'ਖੇਤ ਵਿੱਚ ਮਿੱਟੀ ਦੀ ਨਮੀ ਦੀ ਜਾਂਚ ਕਰੋ।',
      'ਜੇਕਰ ਤੇਜ਼ ਹਵਾ ਚੱਲ ਰਹੀ ਹੋਵੇ ਤਾਂ ਸਪਰੇਅ ਰੋਕ ਦਿਓ।',
      'ਖਾਲਿਆਂ ਅਤੇ ਨਾਲੀਆਂ ਦੀ ਸਫ਼ਾਈ ਰੱਖੋ ਤਾਂ ਜੋ ਪਾਣੀ ਨਾ ਖੜੇ।'
    ],
    stepsHi: [
      'खेत में मिट्टी की नमी की जांच करें।',
      'यदि तेज हवा चल रही हो तो छिड़काव रोक दें।',
      'जल निकासी नालियों को साफ रखें ताकि पानी न भरे।'
    ]
  }
};

export const processUserQuery = async (
  queryText: string,
  language: LanguageCode = 'en'
): Promise<AssistantResponsePayload> => {
  // Simulate RAG retrieval + LLM synthesis latency
  await new Promise((r) => setTimeout(r, 950));

  const lower = queryText.toLowerCase();

  let matchedKey = 'yellow_leaves';
  if (lower.includes('fertilizer') || lower.includes('urea') || lower.includes('khad') || lower.includes('ਖਾਦ') || lower.includes('खाद')) {
    matchedKey = 'fertilizer';
  } else if (lower.includes('weather') || lower.includes('rain') || lower.includes('spray') || lower.includes('ਮੀਂਹ') || lower.includes('ਮੌਸਮ') || lower.includes('मौसम') || lower.includes('बारिश')) {
    matchedKey = 'weather_rain';
  } else if (lower.includes('yellow') || lower.includes('leaf') || lower.includes('disease') || lower.includes('ਪੀਲੇ') || lower.includes('ਕੀੜੇ') || lower.includes('रोग') || lower.includes('पीला')) {
    matchedKey = 'yellow_leaves';
  }

  const data = SAMPLE_KNOWLEDGE_BASE[matchedKey];
  const ragResults = searchRAGSources(queryText, data.crop);
  const sources = ragResults.length > 0 ? ragResults.slice(0, 2) : data.sources;

  let replyText = data.replyEn;
  let causes = data.causesEn;
  let steps = data.stepsEn;

  if (language === 'pa') {
    replyText = data.replyPa;
    causes = data.causesPa;
    steps = data.stepsPa;
  } else if (language === 'hi') {
    replyText = data.replyHi;
    causes = data.causesHi;
    steps = data.stepsHi;
  }

  // Safety confidence check (Section 21 AI Response Safety)
  const isChemicalQuestion = lower.includes('pesticide') || lower.includes('chemical') || lower.includes('spray') || lower.includes('ਦਵਾਈ') || lower.includes('दवा');
  const confidence = isChemicalQuestion ? 82 : data.confidence;

  return {
    replyText,
    confidencePercent: confidence,
    detectedIntent: data.intent,
    cropContext: data.crop,
    locationContext: 'Jalandhar, Punjab',
    sources,
    possibleCauses: causes,
    recommendedSteps: steps,
    safetyNotice:
      'AI-generated agricultural advisory. Do not apply chemical pesticides without reading the statutory label and consulting local Krishi Vigyan Kendra (KVK) or extension specialists.',
    needsExpertEscalation: confidence < 75,
  };
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg_welcome',
    sender: 'assistant',
    timestamp: '10:00 AM',
    text: 'Sat Sri Akal / Namaste! I am AgroNexa AI, your multimodal agricultural advisory partner. You can ask farming questions in English, Punjabi, Hindi or 8 other Indian languages using text, voice, or crop photos.',
    language: 'en',
    confidencePercent: 98,
    detectedIntent: 'System Introduction',
    cropContext: 'All Crops',
    locationContext: 'Jalandhar, Punjab',
    sources: [VERIFIED_RAG_SOURCES[0]],
    recommendedSteps: [
      'Ask about leaf diseases, yellowing, or pest spots.',
      'Tap the microphone to speak your question in Punjabi or Hindi.',
      'Upload a crop photo for real-time computer vision disease diagnosis.'
    ],
    safetyNotice: 'AgroNexa AI adheres to verified ICAR and State Agricultural University agronomic standards.'
  }
];
