import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { processUserQuery, INITIAL_CHAT_MESSAGES } from '../../services/aiService';
import { ChatMessage, RAGSource } from '../../types';
import { SourceDetailModal } from '../ui/SourceDetailModal';
import {
  Send,
  Mic,
  Image as ImageIcon,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  BookOpen,
  Volume2,
  Trash2,
  ArrowRight,
  User,
  Bot,
} from 'lucide-react';

interface AgriculturalAssistantProps {
  onOpenVoice: () => void;
  externalPrompt?: string;
  onClearExternalPrompt?: () => void;
}

export const AgriculturalAssistant: React.FC<AgriculturalAssistantProps> = ({
  onOpenVoice,
  externalPrompt,
  onClearExternalPrompt,
}) => {
  const { currentLanguage, languages } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('agronexa_chat_msgs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_CHAT_MESSAGES;
      }
    }
    return INITIAL_CHAT_MESSAGES;
  });

  const [inputQuery, setInputQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedSource, setSelectedSource] = useState<RAGSource | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    localStorage.setItem('agronexa_chat_msgs', JSON.stringify(messages));
  }, [messages, isProcessing]);

  useEffect(() => {
    if (externalPrompt) {
      handleSend(externalPrompt);
      if (onClearExternalPrompt) onClearExternalPrompt();
    }
  }, [externalPrompt]);

  const handleSend = async (queryToSend?: string) => {
    const text = (queryToSend || inputQuery).trim();
    if (!text || isProcessing) return;

    setInputQuery('');

    // Append user message
    const userMsg: ChatMessage = {
      id: 'msg_u_' + Date.now(),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text,
      language: currentLanguage,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const response = await processUserQuery(text, currentLanguage);

      const aiMsg: ChatMessage = {
        id: 'msg_ai_' + Date.now(),
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: response.replyText,
        language: currentLanguage,
        confidencePercent: response.confidencePercent,
        detectedIntent: response.detectedIntent,
        cropContext: response.cropContext,
        locationContext: response.locationContext,
        sources: response.sources,
        possibleCauses: response.possibleCauses,
        recommendedSteps: response.recommendedSteps,
        safetyNotice: response.safetyNotice,
        needsExpertEscalation: response.needsExpertEscalation,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Query Processing Failed',
        message: 'Could not connect to the agronomy knowledge engine. Please retry.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        showToast({
          type: 'error',
          title: 'Invalid File Type',
          message: 'Please select a JPG, PNG, or WEBP image of your crop.',
        });
        return;
      }
      handleSend(`[Uploaded Crop Image: ${file.name}] Please examine these leaves for potential fungal rust, blight, or nutrient deficiency.`);
    }
  };

  const handleClearHistory = () => {
    setMessages(INITIAL_CHAT_MESSAGES);
    localStorage.removeItem('agronexa_chat_msgs');
    showToast({
      type: 'info',
      title: 'Chat Reset',
      message: 'Conversation history cleared.',
    });
  };

  const currentLangLabel = languages.find((l) => l.code === currentLanguage)?.nativeName || 'English';

  const quickPrompts = [
    { label: '🌾 Wheat yellow leaves', q: 'My wheat leaves are turning yellow. What could be the reason?' },
    { label: '🧪 Urea split timing', q: 'What is the recommended fertilizer split schedule for irrigated wheat?' },
    { label: '🌧️ Spray & Rain check', q: 'Can I spray fungicide in current humidity and wind conditions?' },
    { label: '🐛 Whitefly on cotton', q: 'How to manage leaf curling and whiteflies on cotton plants?' },
  ];

  return (
    <div className="h-[calc(100vh-8.5rem)] flex flex-col bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
      {/* Header bar */}
      <div className="p-4 border-b border-stone-200 bg-stone-50/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5 text-emerald-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-stone-900">
                AgroNexa Multimodal Assistant
              </h2>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100/70 border border-emerald-200 px-2 py-0.5 rounded-full">
                RAG Grounded
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              Response language: <span className="font-semibold text-stone-800">{currentLangLabel}</span> · Location: {user?.farmLocation.district || 'Jalandhar'}, Punjab
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleClearHistory}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-200 rounded-lg transition-colors text-xs flex items-center gap-1"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-6 bg-stone-50/40">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-3xl ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                msg.sender === 'user'
                  ? 'bg-stone-800 text-white'
                  : 'bg-emerald-700 text-white shadow-xs'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Content */}
            <div className="space-y-2 flex-1 min-w-0">
              {/* Message Header */}
              <div
                className={`flex items-center gap-2 text-[11px] text-stone-400 ${
                  msg.sender === 'user' ? 'justify-end' : ''
                }`}
              >
                <span className="font-semibold text-stone-700">
                  {msg.sender === 'user' ? (user?.name || 'You') : 'AgroNexa AI'}
                </span>
                <span>·</span>
                <span>{msg.timestamp}</span>
                {msg.confidencePercent && (
                  <>
                    <span>·</span>
                    <span className="text-emerald-700 font-semibold font-mono">
                      {msg.confidencePercent}% Confidence
                    </span>
                  </>
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-stone-900 text-white rounded-tr-xs'
                    : 'bg-white border border-stone-200 text-stone-800 shadow-xs rounded-tl-xs space-y-4'
                }`}
              >
                {/* Text Body */}
                <p>{msg.text}</p>

                {/* Structured Cards for AI Responses */}
                {msg.sender === 'assistant' && (
                  <>
                    {/* Possible Causes Section (Section 9) */}
                    {msg.possibleCauses && msg.possibleCauses.length > 0 && (
                      <div className="pt-3 border-t border-stone-100">
                        <p className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                          Possible Agronomic Causes:
                        </p>
                        <ul className="space-y-1.5 text-xs text-stone-600 list-disc list-inside">
                          {msg.possibleCauses.map((cause, i) => (
                            <li key={i} className="leading-relaxed">
                              {cause}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Recommended Next Steps Section (Section 9) */}
                    {msg.recommendedSteps && msg.recommendedSteps.length > 0 && (
                      <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100/80">
                        <p className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          Recommended Next Steps:
                        </p>
                        <ul className="space-y-1.5 text-xs text-stone-700 list-decimal list-inside">
                          {msg.recommendedSteps.map((step, i) => (
                            <li key={i} className="leading-relaxed font-medium">
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* RAG Knowledge Citations (Section 20 & 22) */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="pt-2 border-t border-stone-100">
                        <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                          <BookOpen className="w-3 h-3 text-stone-400" />
                          Verified Knowledge Sources (RAG):
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src) => (
                            <button
                              key={src.id}
                              onClick={() => setSelectedSource(src)}
                              className="text-left p-2 rounded-lg bg-stone-50 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 transition-colors text-xs flex items-center gap-2 group"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <div className="min-w-0">
                                <span className="font-semibold text-stone-900 block truncate max-w-[240px]">
                                  {src.organization}
                                </span>
                                <span className="text-[10px] text-stone-500 truncate block">
                                  Ref: {src.officialRefId}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Safety Disclaimer (Section 21) */}
                    <div className="p-2.5 rounded-lg bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        {msg.safetyNotice || 'AI-assisted guidance. Always check statutory chemical labels and consult extension officers before spraying.'}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Loading Indicator (Section 24) */}
        {isProcessing && (
          <div className="flex gap-3 max-w-3xl">
            <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-white border border-stone-200 text-xs text-stone-600 shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
                <span>Searching agricultural knowledge repositories & checking local weather...</span>
              </div>
              <p className="text-stone-400">
                Retrieving verified PAU / ICAR crop advisories for {user?.farmLocation.district || 'Jalandhar'}...
              </p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Questions */}
      <div className="px-4 py-2 bg-stone-100/70 border-t border-stone-200 overflow-x-auto flex items-center gap-2 text-xs">
        <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider whitespace-nowrap">
          Suggestions:
        </span>
        {quickPrompts.map((item, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(item.q)}
            className="px-2.5 py-1 bg-white hover:bg-stone-200/80 text-stone-700 rounded-md border border-stone-200 transition-colors whitespace-nowrap text-xs shadow-2xs"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Input Form Bar (Section 9) */}
      <div className="p-3.5 bg-white border-t border-stone-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          {/* Hidden Image Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/png, image/jpeg, image/webp"
            className="hidden"
          />

          {/* Upload Image Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-stone-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors"
            title="Upload Crop Image"
          >
            <ImageIcon className="w-5 h-5" />
          </button>

          {/* Voice Prompt Button */}
          <button
            type="button"
            onClick={onOpenVoice}
            className="p-2.5 text-stone-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors"
            title="Ask with Voice"
          >
            <Mic className="w-5 h-5" />
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={
              currentLanguage === 'pa'
                ? 'ਆਪਣੀ ਫਸਲ ਸੰਬੰਧੀ ਸਵਾਲ ਲਿਖੋ...'
                : currentLanguage === 'hi'
                ? 'अपनी फसल से संबंधित प्रश्न यहाँ लिखें...'
                : 'Type your agricultural question here...'
            }
            className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputQuery.trim() || isProcessing}
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Source Detail Modal */}
      <SourceDetailModal
        source={selectedSource}
        onClose={() => setSelectedSource(null)}
      />
    </div>
  );
};
