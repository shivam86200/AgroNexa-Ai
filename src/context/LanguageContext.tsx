import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, LanguageCode } from '../types';

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', label: 'English', nativeName: 'English' },
  { code: 'pa', label: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'bn', label: 'Bengali', nativeName: 'বাংলা' },
  { code: 'ta', label: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'mr', label: 'Marathi', nativeName: 'मराठी' },
  { code: 'gu', label: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'kn', label: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'or', label: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
];

interface Translations {
  [key: string]: { [lang in LanguageCode]?: string };
}

export const TRANSLATIONS: Translations = {
  appName: {
    en: 'AgroNexa AI',
    pa: 'ਐਗਰੋਨੈਕਸਾ ਏ.ਆਈ',
    hi: 'एग्रोनेक्सा एआई',
    bn: 'এগ্রোনেক্সা এআই',
    ta: 'அக்ரோநெக்ஸா AI',
    te: 'ఆగ్రోనెక్సా AI',
    mr: 'अॅग्रोनेक्सा एआय',
    gu: 'એગ્રોનેક્સા એઆઇ',
    kn: 'ಅಗ್ರೋನೆಕ್ಸಾ AI',
    ml: 'അഗ്രോനെക്സ AI',
    or: 'ଆଗ୍ରୋନେକ୍ସା AI',
  },
  tagline: {
    en: 'Smarter Farming. Healthier Crops. Better Decisions.',
    pa: 'ਬਿਹਤਰ ਖੇਤੀ। ਤੰਦਰੁਸਤ ਫ਼ਸਲਾਂ। ਸਹੀ ਫੈਸਲੇ।',
    hi: 'स्मार्ट खेती। स्वस्थ फसलें। बेहतर निर्णय।',
    bn: 'স্মার্ট কৃষি। স্বাস্থ্যকর ফসল। সঠিক সিদ্ধান্ত।',
    ta: 'சிறந்த விவசாயம். ஆரோக்கியமான பயிர்கள். சிறந்த முடிவுகள்.',
    te: 'తెలివైన వ్యవసాయం. ఆరోగ్యకరమైన పంటలు. మెరుగైన నిర్ణయాలు.',
    mr: 'स्मार्ट शेती. निरोगी पिके. योग्य निर्णय.',
    gu: 'સ્માર્ટ ખેતી. સ્વસ્થ પાક. ઉત્તમ નિર્ણયો.',
    kn: 'ಸ್ಮಾರ್ಟ್ ಕೃಷಿ. ಆರೋಗ್ಯಕರ ಬೆಳೆಗಳು. ಉತ್ತಮ ನಿರ್ಧಾರಗಳು.',
    ml: 'മികച്ച കൃഷി. ആരോഗ്യകരമായ വിളകൾ. മികച്ച തീരുമാനങ്ങൾ.',
    or: 'ସ୍ମାର୍ଟ କୃଷି | ସୁସ୍ଥ ଫସଲ | ଉତ୍ତମ ନିଷ୍ପତ୍ତି |',
  },
  navDashboard: {
    en: 'Dashboard',
    pa: 'ਡੈਸ਼ਬੋਰਡ',
    hi: 'डैशबोर्ड',
    bn: 'ড্যাশবোর্ড',
    ta: 'முகப்புப்பலகை',
    te: 'డాష్‌బోర్డ్',
    mr: 'डॅशबोर्ड',
    gu: 'ડેશબોર્ડ',
    kn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    ml: 'ഡാഷ്‌ബോർഡ്',
    or: 'ଡ୍ୟାସବୋର୍ଡ',
  },
  navAssistant: {
    en: 'AI Assistant',
    pa: 'ਏ.ਆਈ ਸਹਾਇਕ',
    hi: 'एआई सहायक',
    bn: 'এআই সহকারী',
    ta: 'AI உதவியாளர்',
    te: 'AI అసిస్టెంట్',
    mr: 'एआय सहाय्यक',
    gu: 'AI સહાયક',
    kn: 'AI ಸಹಾಯಕ',
    ml: 'AI അസിസ്റ്റന്റ്',
    or: 'AI ସହାୟକ',
  },
  navDiagnosis: {
    en: 'Crop Diagnosis',
    pa: 'ਫ਼ਸਲ ਬਿਮਾਰੀ ਜਾਂਚ',
    hi: 'फसल रोग निदान',
    bn: 'ফসল রোগ নির্ণয়',
    ta: 'பயிர் நோய் பரிசோதனை',
    te: 'పంట వ్యాధి నిర్ధారణ',
    mr: 'पीक रोग निदान',
    gu: 'પાક રોગ નિદાન',
    kn: 'ಬೆಳೆ ರೋಗ ಪರೀಕ್ಷೆ',
    ml: 'വിള രോഗ നിർണയം',
    or: 'ଫସଲ ରୋଗ ପରୀକ୍ଷା',
  },
  navWeather: {
    en: 'Weather & Climate',
    pa: 'ਮੌਸਮ ਅਤੇ ਜਲਵਾਯੂ',
    hi: 'मौसम और जलवायु',
    bn: 'আবহাওয়া',
    ta: 'வானிலை',
    te: 'వాతావరణం',
    mr: 'हवामान',
    gu: 'હવામાન',
    kn: 'ಹವಾಮಾನ',
    ml: 'കാലാവസ്ഥ',
    or: 'ପାଣିପାଗ',
  },
  navSpray: {
    en: 'Spray Advisory',
    pa: 'ਸਪਰੇਅ ਸਲਾਹਕਾਰ',
    hi: 'छिड़काव सलाह',
    bn: 'স্প্রে পরামর্শ',
    ta: 'தெளிப்பு ஆலோசனை',
    te: 'స్ప్రే సలహా',
    mr: 'फवारणी सल्ला',
    gu: 'છંટકાવ સલાહ',
    kn: 'ಸಿಂಪಡಣೆ ಸಲಹೆ',
    ml: 'സ്പ്രേ ഉപദേശം',
    or: 'ସ୍ପ୍ରେ ପରାମର୍ଶ',
  },
  navMyCrops: {
    en: 'My Crops',
    pa: 'ਮੇਰੀਆਂ ਫ਼ਸਲਾਂ',
    hi: 'मेरी फसलें',
    bn: 'আমার ফসল',
    ta: 'என் பயிர்கள்',
    te: 'నా పంటలు',
    mr: 'माझी पिके',
    gu: 'મારા પાક',
    kn: 'ನನ್ನ ಬೆಳೆಗಳು',
    ml: 'എന്റെ വിളകൾ',
    or: 'ମୋର ଫସଲ',
  },
  navFarm: {
    en: 'Farm Management',
    pa: 'ਖੇਤ ਪ੍ਰਬੰਧਨ',
    hi: 'खेत प्रबंधन',
    bn: 'খামার ব্যবস্থাপনা',
    ta: 'பண்ணை மேலாண்மை',
    te: 'వ్యవసాయ క్షేత్రం',
    mr: 'शेत व्यवस्थापन',
    gu: 'ખેતર વ્યવસ્થાપન',
    kn: 'ಕೃಷಿ ನಿರ್ವಹಣೆ',
    ml: 'ഫാം മാനേജ്മെന്റ്',
    or: 'ଫାର୍ମ ପରିଚାଳନା',
  },
  navExpert: {
    en: 'Ask Expert',
    pa: 'ਮਾਹਰ ਨਾਲ ਗੱਲ ਕਰੋ',
    hi: 'विशेषज्ञ से पूछें',
    bn: 'বিশেষজ্ঞের পরামর্শ',
    ta: 'நிபுணரிடம் கேளுங்கள்',
    te: 'నిపుణుడిని అడగండి',
    mr: 'तज्ज्ञांशी बोला',
    gu: 'નિષ્ણાતને પૂછો',
    kn: 'ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ',
    ml: 'വിദഗ്ദ്ധനോട് ചോദിക്കുക',
    or: 'ବିଶେଷଜ୍ଞଙ୍କୁ ପଚାରନ୍ତୁ',
  },
  navHistory: {
    en: 'History',
    pa: 'ਇਤਿਹਾਸ',
    hi: 'इतिहास',
    bn: 'ইতিহাস',
    ta: 'வரலாறு',
    te: 'చరిత్ర',
    mr: 'इतिहास',
    gu: 'ઇતિહાસ',
    kn: 'ಇತಿಹಾಸ',
    ml: 'ചരിത്രം',
    or: 'ଇତିହାସ',
  },
  goodMorning: {
    en: 'Good morning',
    pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ',
    hi: 'सुप्रभात',
    bn: 'সুপ্রভাত',
    ta: 'காலை வணக்கம்',
    te: 'శుభోదయం',
    mr: 'शुभ प्रभात',
    gu: 'શુભ સવાર',
    kn: 'ಶುಭೋದಯ',
    ml: 'സുപ്രഭാതം',
    or: 'ଶୁଭ ସକାଳ',
  },
  askAgroNexa: {
    en: 'Ask AgroNexa AI',
    pa: 'ਐਗਰੋਨੈਕਸਾ ਨੂੰ ਪੁੱਛੋ',
    hi: 'एग्रोनेक्सा से पूछें',
    bn: 'এগ্রোনেক্সাকে জিজ্ঞাসা করুন',
    ta: 'அக்ரோநெக்ஸாவிடம் கேட்க',
    te: 'ఆగ్రోనెక్సాను అడగండి',
    mr: 'अॅग्रोनेक्साला विचारा',
    gu: 'એગ્રોનેક્સાને પૂછો',
    kn: 'ಅಗ್ರೋನೆಕ್ಸಾಗೆ ಕೇಳಿ',
    ml: 'അഗ്രോനെക്സയോട് ചോദിക്കുക',
    or: 'ଆଗ୍ରୋନେକ୍ସାକୁ ପଚାରନ୍ତୁ',
  },
  diagnoseCrop: {
    en: 'Diagnose My Crop',
    pa: 'ਫ਼ਸਲ ਦੀ ਜਾਂਚ ਕਰੋ',
    hi: 'फसल का निदान करें',
    bn: 'ফসল পরীক্ষা করুন',
    ta: 'பயிரை பரிசோதிக்க',
    te: 'పంటను పరీక్షించండి',
    mr: 'पिकाचे निदान करा',
    gu: 'પાકનું નિદાન કરો',
    kn: 'ಬೆಳೆಯನ್ನು ಪರೀಕ್ಷಿಸಿ',
    ml: 'വിള പരിശോധിക്കുക',
    or: 'ଫସଲ ପରୀକ୍ଷା କରନ୍ତୁ',
  },
  voiceListening: {
    en: 'Listening to your agricultural question...',
    pa: 'ਤੁਹਾਡੇ ਖੇਤੀ ਸੰਬੰਧੀ ਸਵਾਲ ਨੂੰ ਸੁਣਿਆ ਜਾ ਰਿਹਾ ਹੈ...',
    hi: 'आपके कृषि प्रश्न को सुना जा रहा है...',
    bn: 'আপনার কৃষি বিষয়ক প্রশ্ন শোনা হচ্ছে...',
    ta: 'உங்கள் விவசாயக் கேள்வியைக் கேட்கிறது...',
    te: 'మీ వ్యవసాయ ప్రశ్న వినబడుతోంది...',
    mr: 'तुमचा शेतीविषयक प्रश्न ऐकला जात आहे...',
    gu: 'તમારો કૃષિ પ્રશ્ન સાંભળવામાં આવી રહ્યો છે...',
    kn: 'ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಲಾಗುತ್ತಿದೆ...',
    ml: 'നിങ്ങളുടെ കാർഷിക ചോദ്യം കേൾക്കുന്നു...',
    or: 'ଆପଣଙ୍କ କୃଷି ପ୍ରଶ୍ନ ଶୁଣାଯାଉଛି...',
  },
  disclaimerText: {
    en: 'AI-generated guidance should be verified with local agricultural experts and official recommendations before applying treatments.',
    pa: 'ਕੋਈ ਵੀ ਕੀਟਨਾਸ਼ਕ ਜਾਂ ਦਵਾਈ ਵਰਤਣ ਤੋਂ ਪਹਿਲਾਂ ਸਥਾਨਕ ਖੇਤੀਬਾੜੀ ਮਾਹਰਾਂ ਅਤੇ ਸਰਕਾਰੀ ਸਿਫਾਰਸ਼ਾਂ ਨਾਲ ਤਸਦੀਕ ਜ਼ਰੂਰੀ ਹੈ।',
    hi: 'उपचार लागू करने से पहले एआई-जनरेटेड मार्गदर्शन को स्थानीय कृषि विशेषज्ञों और आधिकारिक सिफारिशों से सत्यापित किया जाना चाहिए।',
    bn: 'কোনো কীটনাশক ব্যবহারের আগে স্থানীয় কৃষি বিশেষজ্ঞ এবং সরকারি সুপারিশের সাথে যাচাই করা আবশ্যক।',
    ta: 'சிகிச்சைகளைப் பயன்படுத்துவதற்கு முன், AI உருவாக்கிய வழிகாட்டுதலை உள்ளூர் வேளாண் நிபுணர்களுடன் சரிபார்க்க வேண்டும்.',
    te: 'చికిత్సలను వర్తించే ముందు స్థానిక వ్యవసాయ నిపుణులతో AI మార్గదర్శకత్వాన్ని ధృవీకరించాలి.',
    mr: 'उपचार लागू करण्यापूर्वी स्थानिक कृषी तज्ज्ञ आणि अधिकृत शिफारशींसह AI मार्गदर्शनाची पडताळणी केली पाहिजे.',
    gu: 'સારવાર લાગુ કરતાં પહેલાં સ્થાનિક કૃષિ નિષ્ણાતો અને સત્તાવાર ભલામણો સાથે AI માર્ગદર્શનની ચકાસણી થવી જોઈએ.',
    kn: 'ಚಿಕಿತ್ಸೆಯನ್ನು ಅನ್ವಯಿಸುವ ಮೊದಲು AI ಮಾರ್ಗದರ್ಶನವನ್ನು ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಬೇಕು.',
    ml: 'ചികിത്സകൾ പ്രയോഗിക്കുന്നതിന് മുമ്പ് പ്രാദേശിക കാർഷിക വിദഗ്ദ്ധരുമായി AI മാർഗ്ഗനിർദ്ദേശം പരിശോധിക്കേണ്ടതാണ്.',
    or: 'ଚିକିତ୍ସା ପ୍ରୟୋଗ କରିବା ପୂର୍ବରୁ ସ୍ଥାନୀୟ କୃଷି ବିଶେଷଜ୍ଞଙ୍କ ଦ୍ୱାରା AI ମାର୍ଗଦର୍ଶନ ଯାଞ୍ଚ କରାଯିବା ଉଚିତ |',
  }
};

interface LanguageContextType {
  currentLanguage: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
  languages: Language[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentLanguage, setCurrentLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('agronexa_lang');
    return (saved as LanguageCode) || 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setCurrentLanguageState(lang);
    localStorage.setItem('agronexa_lang', lang);
  };

  const t = (key: string): string => {
    const entry = TRANSLATIONS[key];
    if (!entry) return key;
    return entry[currentLanguage] || entry['en'] || key;
  };

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        setLanguage,
        t,
        languages: SUPPORTED_LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
