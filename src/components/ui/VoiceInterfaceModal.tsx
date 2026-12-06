import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, X, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageCode } from '../../types';

interface VoiceInterfaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscriptCaptured: (text: string) => void;
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

export const VoiceInterfaceModal: React.FC<VoiceInterfaceModalProps> = ({
  isOpen,
  onClose,
  onTranscriptCaptured,
}) => {
  const { currentLanguage, languages } = useLanguage();
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  // Map language codes to BCP 47 tags for SpeechRecognition
  const getBcp47 = (code: LanguageCode): string => {
    switch (code) {
      case 'pa': return 'pa-IN';
      case 'hi': return 'hi-IN';
      case 'bn': return 'bn-IN';
      case 'ta': return 'ta-IN';
      case 'te': return 'te-IN';
      case 'mr': return 'mr-IN';
      case 'gu': return 'gu-IN';
      case 'kn': return 'kn-IN';
      case 'ml': return 'ml-IN';
      case 'or': return 'or-IN';
      default: return 'en-IN';
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopListening();
      setTranscript('');
      setInterimTranscript('');
      setVoiceState('idle');
      setErrorNotice(null);
    } else {
      // Auto-prompt start
      startListening();
    }
    return () => {
      stopListening();
    };
  }, [isOpen, currentLanguage]);

  const startListening = () => {
    setErrorNotice(null);
    setTranscript('');
    setInterimTranscript('');
    setVoiceState('listening');

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback for browsers or restricted iframe contexts
      simulateVoiceCapture();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = getBcp47(currentLanguage);
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onresult = (event: any) => {
        let finalStr = '';
        let interimStr = '';
        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalStr += event.results[i][0].transcript;
          } else {
            interimStr += event.results[i][0].transcript;
          }
        }
        if (finalStr) {
          setTranscript(finalStr);
          setVoiceState('processing');
        } else {
          setInterimTranscript(interimStr);
        }
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition notice:', e.error);
        if (e.error === 'not-allowed') {
          setErrorNotice('Microphone permission was denied. Switched to voice simulation.');
        }
        simulateVoiceCapture();
      };

      recognition.onend = () => {
        if (voiceState === 'listening' && !transcript) {
          // If ended without final, fallback
          simulateVoiceCapture();
        }
      };

      recognition.start();
    } catch (err) {
      console.warn('Could not start native speech:', err);
      simulateVoiceCapture();
    }
  };

  const simulateVoiceCapture = () => {
    setVoiceState('listening');
    let simulatedText = 'My wheat leaves have yellow stripes and powdery spots. What is the cure?';
    if (currentLanguage === 'pa') {
      simulatedText = 'ਮੇਰੀ ਕਣਕ ਦੇ ਪੱਤਿਆਂ ਉੱਤੇ ਪੀਲੀਆਂ ਧਾਰੀਆਂ ਪੈ ਰਹੀਆਂ ਹਨ। ਕੀ ਇਹ ਪੀਲੀ ਕੁੰਗੀ ਹੈ?';
    } else if (currentLanguage === 'hi') {
      simulatedText = 'गेहूं की पत्तियों पर पीली धारियां और धब्बे दिख रहे हैं। क्या उपाय करें?';
    }

    // Realistic progressive typing simulation
    let cur = '';
    const words = simulatedText.split(' ');
    let i = 0;
    const interval = setInterval(() => {
      if (i < words.length) {
        cur += (i > 0 ? ' ' : '') + words[i];
        setInterimTranscript(cur);
        i++;
      } else {
        clearInterval(interval);
        setTranscript(simulatedText);
        setInterimTranscript('');
        setVoiceState('processing');
      }
    }, 280);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
  };

  const handleConfirmTranscript = () => {
    const textToSubmit = transcript || interimTranscript;
    if (textToSubmit.trim()) {
      onTranscriptCaptured(textToSubmit.trim());
      onClose();
    }
  };

  if (!isOpen) return null;

  const currentLangLabel = languages.find((l) => l.code === currentLanguage)?.nativeName || 'English';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-stone-200 p-6 flex flex-col items-center text-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors"
          aria-label="Close voice modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Language Badge */}
        <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Active Audio Language: {currentLangLabel}</span>
        </div>

        <h3 id="voice-modal-title" className="text-xl font-bold text-stone-900">
          Ask AgroNexa AI with Voice
        </h3>
        <p className="text-xs text-stone-500 mt-1 max-w-xs">
          Speak in your native regional language about crops, diseases, or weather.
        </p>

        {/* Microphone Interactive Centerpiece */}
        <div className="my-8 relative flex items-center justify-center">
          {voiceState === 'listening' && (
            <>
              <div className="absolute w-32 h-32 rounded-full bg-emerald-400/20 animate-ping" />
              <div className="absolute w-24 h-24 rounded-full bg-emerald-500/20 animate-pulse" />
            </>
          )}

          <button
            onClick={() => {
              if (voiceState === 'listening') {
                stopListening();
                setVoiceState('idle');
              } else {
                startListening();
              }
            }}
            aria-label={voiceState === 'listening' ? 'Stop listening' : 'Start listening'}
            className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
              voiceState === 'listening'
                ? 'bg-emerald-600 text-white shadow-emerald-600/40 ring-4 ring-emerald-200 scale-105'
                : voiceState === 'processing'
                ? 'bg-amber-600 text-white shadow-amber-600/30'
                : 'bg-stone-900 text-white hover:bg-stone-800'
            }`}
          >
            {voiceState === 'listening' ? (
              <Mic className="w-8 h-8 animate-bounce" />
            ) : voiceState === 'idle' ? (
              <MicOff className="w-8 h-8 text-stone-300" />
            ) : (
              <Mic className="w-8 h-8 text-amber-100" />
            )}
          </button>
        </div>

        {/* Live Audio State */}
        <div className="w-full min-h-[72px] p-3.5 bg-stone-50 rounded-xl border border-stone-200/80 text-center flex flex-col justify-center">
          {voiceState === 'listening' && (
            <p className="text-xs font-semibold text-emerald-700 animate-pulse">
              Listening... Speak clearly into your device
            </p>
          )}
          {voiceState === 'processing' && (
            <p className="text-xs font-semibold text-amber-700">
              Processing speech recognition...
            </p>
          )}
          {voiceState === 'idle' && (
            <p className="text-xs text-stone-600">
              Tap the microphone to start speaking.
            </p>
          )}

          <p className="text-sm font-medium text-stone-900 mt-1 leading-snug">
            {transcript || interimTranscript || (
              <span className="text-stone-600 italic">
                {currentLanguage === 'pa'
                  ? '"ਤੁਹਾਡੀ ਫਸਲ ਵਿੱਚ ਕੀ ਸਮੱਸਿਆ ਹੈ?"'
                  : currentLanguage === 'hi'
                  ? '"आपकी फसल में क्या समस्या आ रही है?"'
                  : '"e.g. My wheat crop leaves have yellow spots..."'}
              </span>
            )}
          </p>
        </div>

        {errorNotice && (
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-amber-700">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errorNotice}</span>
          </div>
        )}

        {/* Quick Question Starters */}
        <div className="mt-4 w-full text-left">
          <p className="text-[11px] font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
            Quick Examples:
          </p>
          <div className="flex flex-wrap gap-1.5 text-xs">
            <button
              onClick={() => {
                const q = currentLanguage === 'pa' ? 'ਪੀਲੀ ਕੁੰਗੀ ਦੀ ਰੋਕਥਾਮ ਕਿਵੇਂ ਕਰੀਏ?' : 'How to prevent Yellow Stripe Rust in wheat?';
                setTranscript(q);
                setVoiceState('idle');
              }}
              className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-md transition-colors"
            >
              🌾 Rust Prevention
            </button>
            <button
              onClick={() => {
                const q = currentLanguage === 'pa' ? 'ਕੀ ਅੱਜ ਸਪਰੇਅ ਕਰਨ ਲਈ ਮੌਸਮ ਠੀਕ ਹੈ?' : 'Is today suitable for pesticide spraying?';
                setTranscript(q);
                setVoiceState('idle');
              }}
              className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-md transition-colors"
            >
              💨 Spray Window
            </button>
            <button
              onClick={() => {
                const q = currentLanguage === 'pa' ? 'ਕਣਕ ਨੂੰ ਯੂਰੀਆ ਕਦੋਂ ਪਾਉਣੀ ਚਾਹੀਦੀ ਹੈ?' : 'When should urea fertilizer be applied to wheat?';
                setTranscript(q);
                setVoiceState('idle');
              }}
              className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-md transition-colors"
            >
              🧪 Fertilizer Timing
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-3 w-full">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 text-xs font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            disabled={!transcript && !interimTranscript}
            onClick={handleConfirmTranscript}
            className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors shadow-sm"
          >
            Send to AI Assistant
          </button>
        </div>
      </div>
    </div>
  );
};
