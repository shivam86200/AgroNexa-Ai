import React, { useState } from 'react';
import {
  Sprout,
  ScanLine,
  BotMessageSquare,
  CloudSun,
  Droplets,
  BookOpen,
  UserCheck,
  Mic,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  Layers,
  ThermometerSun,
  Compass,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface LandingPageProps {
  onNavigate: (path: string) => void;
  onOpenVoice: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onOpenVoice }) => {
  const { t, currentLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState<'diagnosis' | 'chat' | 'spray'>('diagnosis');

  return (
    <div className="bg-stone-50 text-stone-900">
      {/* SIH25076 Inspiration Badge Banner */}
      <div className="bg-emerald-950 text-emerald-100 py-2 px-4 text-xs font-medium border-b border-emerald-900">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-800 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider font-mono">
              SIH25076 Inspired
            </span>
            <span className="text-emerald-200">
              National Agricultural Multimodal Advisory & Crop Health Platform
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-emerald-300">
            <span>Verified with ICAR & PAU Knowledge Vectors</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">11 Regional Languages</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-stone-200 bg-gradient-to-b from-emerald-50/40 via-stone-50 to-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Value Proposition */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-200 text-emerald-900 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                <span>Next-Gen Agricultural Intelligence for Indian Farmers</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-stone-950 leading-[1.12]">
                AI-Powered Intelligence for{' '}
                <span className="text-emerald-700 underline decoration-emerald-400 decoration-wavy decoration-2">
                  Smarter Farming
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-stone-600 font-normal leading-relaxed max-w-xl">
                Diagnose crop diseases from leaf photos, understand real-time weather risks, and receive personalized agronomic guidance in your native language with verified research sources.
              </p>

              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => onNavigate('/assistant')}
                  className="px-6 py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl shadow-lg shadow-emerald-700/20 hover:shadow-emerald-700/30 transition-all flex items-center gap-2.5 text-sm"
                >
                  <BotMessageSquare className="w-4 h-4" />
                  <span>{t('askAgroNexa') || 'Ask AgroNexa AI'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onNavigate('/diagnosis')}
                  className="px-6 py-3.5 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 font-semibold rounded-xl transition-all flex items-center gap-2 text-sm shadow-sm"
                >
                  <ScanLine className="w-4 h-4 text-emerald-700" />
                  <span>{t('diagnoseCrop') || 'Diagnose My Crop'}</span>
                </button>

                <button
                  onClick={onOpenVoice}
                  className="px-4 py-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-medium rounded-xl transition-all flex items-center gap-2 text-sm"
                  aria-label="Voice question shortcut"
                >
                  <Mic className="w-4 h-4 text-emerald-700" />
                  <span>Voice Prompt</span>
                </button>
              </div>

              {/* Quick Metrics Bar */}
              <div className="pt-6 border-t border-stone-200/80 grid grid-cols-3 gap-4 text-stone-700">
                <div>
                  <div className="text-2xl font-bold text-stone-900 tabular-nums">91%</div>
                  <div className="text-xs text-stone-600">CV Model Accuracy</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-stone-900 tabular-nums">11</div>
                  <div className="text-xs text-stone-600">Indian Languages</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-stone-900 tabular-nums">100%</div>
                  <div className="text-xs text-stone-600">ICAR & PAU Grounded</div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Mock Farmer Interface Showcase */}
            <div className="lg:col-span-6">
              <div className="bg-stone-900 rounded-2xl shadow-2xl border border-stone-800 p-4 sm:p-6 text-stone-100 relative">
                {/* Device Mockup Header */}
                <div className="flex items-center justify-between pb-4 border-b border-stone-800">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 text-xs font-mono text-stone-400">
                      agronexa.ai/field-telemetry
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-stone-800 text-[11px] text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Jalandhar Agro-Zone</span>
                  </div>
                </div>

                {/* Interactive Demo Tabs */}
                <div className="flex items-center gap-1 mt-4 p-1 bg-stone-800 rounded-lg">
                  <button
                    onClick={() => setActiveTab('diagnosis')}
                    className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md transition-colors ${
                      activeTab === 'diagnosis' ? 'bg-stone-700 text-white' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    AI Crop Scanner
                  </button>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md transition-colors ${
                      activeTab === 'chat' ? 'bg-stone-700 text-white' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    Multimodal Chat
                  </button>
                  <button
                    onClick={() => setActiveTab('spray')}
                    className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md transition-colors ${
                      activeTab === 'spray' ? 'bg-stone-700 text-white' : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    Spray Advisory
                  </button>
                </div>

                {/* Dynamic Preview Container */}
                <div className="mt-4">
                  {activeTab === 'diagnosis' && (
                    <div className="space-y-4">
                      {/* Leaf Scan Visual Presentation */}
                      <div className="relative rounded-xl overflow-hidden bg-stone-950 border border-stone-800 p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <span className="text-[11px] font-mono uppercase text-emerald-400 tracking-wider">
                              Visual Pathology Scan
                            </span>
                            <h4 className="text-base font-bold text-white">
                              Wheat (HD-2967) Foliage Analysis
                            </h4>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold">
                            Moderate Severity
                          </span>
                        </div>

                        {/* Disease Identification Bar */}
                        <div className="mt-3 p-3 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-between">
                          <div>
                            <p className="text-xs text-stone-400">Detected Condition</p>
                            <p className="text-sm font-bold text-amber-300">
                              Yellow Stripe Rust (Puccinia striiformis)
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-stone-400">Model Confidence</p>
                            <p className="text-lg font-bold text-emerald-400 tabular-nums">91%</p>
                          </div>
                        </div>

                        {/* Recommended Next Step Box */}
                        <div className="mt-3 text-xs text-stone-300 space-y-1.5">
                          <p className="font-semibold text-stone-200">Recommended Action:</p>
                          <p className="text-stone-400 leading-relaxed">
                            Inspect windward field boundaries. Avoid heavy single urea application. Consult PAU Package of Practices (Ref: PAU-RABI-2024-C03).
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-stone-400 pt-1">
                        <span className="flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          ICAR Grounded
                        </span>
                        <button
                          onClick={() => onNavigate('/diagnosis')}
                          className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                        >
                          Try Full Scanner →
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === 'chat' && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-lg bg-stone-800 text-xs text-stone-200">
                        <span className="text-[10px] text-stone-400 block mb-1">Farmer (Voice - Punjabi)</span>
                        "ਮੇਰੀ ਕਣਕ ਦੇ ਪੱਤੇ ਪੀਲੇ ਪੈ ਰਹੇ ਹਨ। ਕੀ ਕਾਰਨ ਹੋ ਸਕਦਾ ਹੈ?"
                      </div>
                      <div className="p-3.5 rounded-lg bg-emerald-950/80 border border-emerald-800/80 text-xs text-emerald-100 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-emerald-300 border-b border-emerald-800/60 pb-1.5">
                          <span className="font-semibold">AgroNexa AI (Confidence: 87%)</span>
                          <span>Source: PAU Advisory</span>
                        </div>
                        <p className="leading-relaxed">
                          ਕਣਕ ਦੇ ਪੱਤੇ ਪੀਲੇ ਪੈਣ ਦੇ ਮੁੱਖ ਕਾਰਨ ਨਾਈਟ੍ਰੋਜਨ ਦੀ ਕਮੀ, ਪੀਲੀ ਕੁੰਗੀ ਦੀ ਸ਼ੁਰੂਆਤ ਜਾਂ ਭਾਰੀ ਪਾਣੀ ਲੱਗਣਾ ਹੋ ਸਕਦੇ ਹਨ।
                        </p>
                        <div className="pt-1 flex items-center justify-between text-[10px] text-emerald-300">
                          <span>Verified Agronomy Grounding</span>
                          <button
                            onClick={() => onNavigate('/assistant')}
                            className="font-bold underline"
                          >
                            Open Assistant →
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'spray' && (
                    <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-stone-300">Weather-Aware Spray Status</span>
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                          REVIEW CONDITIONS
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-stone-300 text-[11px]">
                        <div className="p-2 bg-stone-900 rounded">
                          <span className="text-stone-500 block">Wind Velocity</span>
                          <span className="font-bold text-white">12 km/h (Optimal)</span>
                        </div>
                        <div className="p-2 bg-stone-900 rounded">
                          <span className="text-stone-500 block">Relative Humidity</span>
                          <span className="font-bold text-amber-300">74% (Borderline)</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-stone-400">
                        High ambient humidity requires checking leaf dew before chemical application.
                      </p>
                      <button
                        onClick={() => onNavigate('/spray-advisory')}
                        className="w-full py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold rounded-lg text-center"
                      >
                        Inspect Spray Suitability Details →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Feature Pillars Section (Section 7) */}
      <section className="py-20 bg-stone-100/60 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2 block">
              Core Technological Pillars
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-950 tracking-tight">
              A Complete Agricultural Technology Ecosystem
            </h2>
            <p className="mt-3 text-base text-stone-600">
              Built purposefully for Indian agronomic conditions, supporting smallholder and progressive farmers alike with reliable, science-backed AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div
              onClick={() => onNavigate('/diagnosis')}
              className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                <ScanLine className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">
                1. AI Crop Diagnosis
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Upload a crop image and identify potential diseases using computer vision models trained on verified pathology datasets.
              </p>
            </div>

            {/* Feature 2 */}
            <div
              onClick={() => onNavigate('/assistant')}
              className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                <BotMessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">
                2. Multilingual AI Assistant
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Ask farming questions using text or voice in 11 Indian languages including Punjabi, Hindi, Bengali, and Tamil.
              </p>
            </div>

            {/* Feature 3 */}
            <div
              onClick={() => onNavigate('/assistant')}
              className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">
                3. RAG Agricultural Knowledge
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Get answers grounded in verified agricultural information from ICAR, PAU, and State Extension publications.
              </p>
            </div>

            {/* Feature 4 */}
            <div
              onClick={() => onNavigate('/weather')}
              className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                <CloudSun className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">
                4. Weather Intelligence
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Understand local microclimate indicators: rain risks, fungal disease risk indices, and 7-day crop forecasts.
              </p>
            </div>

            {/* Feature 5 */}
            <div
              onClick={() => onNavigate('/spray-advisory')}
              className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                <Droplets className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">
                5. Spray Advisory
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Receive weather-aware spraying condition guidance calculating wind velocity, delta T, and wash-off risks.
              </p>
            </div>

            {/* Feature 6 */}
            <div
              onClick={() => onNavigate('/expert')}
              className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">
                6. Expert Escalation
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Seamlessly connect complex or unverified agricultural symptoms with certified extension agronomists.
              </p>
            </div>

            {/* Feature 7 */}
            <div
              onClick={() => onNavigate('/my-crops')}
              className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                <Sprout className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">
                7. Crop Management
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Track active crops, varieties (HD-2967, PR-126), growth stages, and maintain field health logs.
              </p>
            </div>

            {/* Feature 8 */}
            <div
              onClick={onOpenVoice}
              className="bg-white p-6 rounded-2xl border border-stone-200 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">
                8. Voice Accessibility
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Hands-free agricultural assistance using natural voice speech recognition designed for noisy farm conditions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Institutions & RAG Grounding Showcase */}
      <section className="py-16 bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-md">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1 block">
                Evidence-Based Agronomy
              </span>
              <h3 className="text-2xl font-bold text-stone-900">
                Grounded in Official Indian Agricultural Knowledge
              </h3>
              <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                AgroNexa AI rejects hallucinated chemical suggestions. Every advisory references verified packages of practice from leading national institutions.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full md:w-auto">
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-center">
                <ShieldCheck className="w-6 h-6 text-emerald-700 mx-auto mb-2" />
                <p className="text-xs font-bold text-stone-900">ICAR</p>
                <p className="text-[10px] text-stone-500">New Delhi</p>
              </div>
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-center">
                <ShieldCheck className="w-6 h-6 text-emerald-700 mx-auto mb-2" />
                <p className="text-xs font-bold text-stone-900">PAU</p>
                <p className="text-[10px] text-stone-500">Ludhiana</p>
              </div>
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-center">
                <ShieldCheck className="w-6 h-6 text-emerald-700 mx-auto mb-2" />
                <p className="text-xs font-bold text-stone-900">IARI</p>
                <p className="text-[10px] text-stone-500">Pusa Institute</p>
              </div>
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-center">
                <ShieldCheck className="w-6 h-6 text-emerald-700 mx-auto mb-2" />
                <p className="text-xs font-bold text-stone-900">MoA&FW</p>
                <p className="text-[10px] text-stone-500">Govt. of India</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Safety & Compliance Statement Banner */}
      <section className="py-12 bg-amber-50/60 border-b border-amber-200/60">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-700" />
            <span>Agricultural Safety Architecture</span>
          </div>
          <p className="text-sm font-medium text-stone-800 leading-relaxed">
            "AI-generated agricultural guidance is designed as a diagnostic aid and must be cross-verified with local agricultural university recommendations or certified Krishi Vigyan Kendra extension officers before applying chemical treatments."
          </p>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-20 bg-stone-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Empower Your Farm with AgroNexa AI?
          </h2>
          <p className="text-base text-stone-300 max-w-xl mx-auto">
            Experience real-time crop disease diagnosis, weather-guided spray advisories, and instant answers in your language today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('/dashboard')}
              className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-emerald-600/30"
            >
              Open Farmer Dashboard
            </button>
            <button
              onClick={() => onNavigate('/diagnosis')}
              className="px-8 py-3.5 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 font-semibold rounded-xl text-sm transition-all"
            >
              Try Crop Scanner Demo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
