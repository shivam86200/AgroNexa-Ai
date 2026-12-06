import React, { useState, useRef, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { analyzeCropImage } from '../../services/diagnosisService';
import { addHistoryItem } from '../../services/historyService';
import { DiagnosisResult, RAGSource } from '../../types';
import { SourceDetailModal } from '../ui/SourceDetailModal';
import {
  ScanLine,
  Upload,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  HelpCircle,
  BookOpen,
  Shield,
  Volume2,
  VolumeX,
  Download,
  Clock,
  TrendingDown,
  X,
  RotateCcw,
  Droplets,
  BotMessageSquare,
  History,
} from 'lucide-react';

interface CropDiagnosisProps {
  onNavigateToExpert?: () => void;
  onNavigate?: (path: string) => void;
}

export const CropDiagnosis: React.FC<CropDiagnosisProps> = ({
  onNavigateToExpert,
  onNavigate,
}) => {
  const { showToast } = useToast();
  const { currentLanguage, languages } = useLanguage();
  const { user } = useAuth();

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropHint, setCropHint] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStageText, setAnalysisStageText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [recentScans, setRecentScans] = useState<DiagnosisResult[]>([]);
  const [activeSource, setActiveSource] = useState<RAGSource | null>(null);

  // Camera capture modal state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Voice read-aloud state
  const [isSpeaking, setIsSpeaking] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement>(null);
  const resultSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      stopCameraStream();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const handleSelectedFile = (file: File) => {
    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
      showToast({
        type: 'error',
        title: 'Unsupported Format',
        message: 'Please upload a JPG, PNG, or WEBP crop photo.',
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast({
        type: 'error',
        title: 'File Too Large',
        message: 'Image size must be under 10 MB.',
      });
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const objectUrl = URL.createObjectURL(file);
    setUploadedFile(file);
    setPreviewUrl(objectUrl);
    setErrorMessage(null);
    setResult(null);
    stopSpeaking();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleSelectedFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleSelectedFile(file);
  };

  const openLiveCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraFallbackInputRef.current?.click();
      return;
    }

    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError('Camera permission denied or unavailable. You can upload a photo directly from your device.');
      stopCameraStream();
    }
  };

  const captureFromCamera = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `crop-capture-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        handleSelectedFile(capturedFile);
        closeCamera();
      },
      'image/jpeg',
      0.9
    );
  };

  const closeCamera = () => {
    stopCameraStream();
    setIsCameraOpen(false);
    setCameraError(null);
  };

  const handleClearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setUploadedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setErrorMessage(null);
    stopSpeaking();
  };

  const runAnalysis = async () => {
    if (!uploadedFile) {
      showToast({
        type: 'warning',
        title: 'No Crop Image Selected',
        message: 'Please upload or capture a crop photo first.',
      });
      return;
    }

    stopSpeaking();
    setIsAnalyzing(true);
    setErrorMessage(null);
    setAnalysisProgress(15);
    setAnalysisStageText('Optimizing and preparing your crop image...');

    const progressTimer1 = window.setTimeout(() => {
      setAnalysisProgress(45);
      setAnalysisStageText('AI is inspecting leaf, stem, and pathology patterns...');
    }, 600);

    const progressTimer2 = window.setTimeout(() => {
      setAnalysisProgress(78);
      setAnalysisStageText('Generating brief introduction, protection guide, and next steps...');
    }, 1800);

    try {
      const langObj = languages.find((l) => l.code === currentLanguage);
      const locationStr = user
        ? `${user.farmLocation.village}, ${user.farmLocation.district}, ${user.farmLocation.state}`
        : 'Jalandhar, Punjab';

      const diagnosis = await analyzeCropImage({
        file: uploadedFile,
        cropHint,
        languageName: langObj?.label || 'English',
        location: locationStr,
      });

      window.clearTimeout(progressTimer1);
      window.clearTimeout(progressTimer2);
      setAnalysisProgress(100);
      setResult(diagnosis);
      setRecentScans((prev) => [diagnosis, ...prev.slice(0, 4)]);

      // Log into Advisory History automatically
      addHistoryItem({
        date: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        type: 'Diagnosis',
        title: `Crop Diagnosis: ${diagnosis.detectedCondition}`,
        summary: diagnosis.briefIntroduction,
        crop: diagnosis.crop,
        statusBadge: diagnosis.severity,
      });

      showToast({
        type: 'success',
        title: 'AI Analysis Complete',
        message: `${diagnosis.crop}: ${diagnosis.detectedCondition}`,
      });

      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } catch (err) {
      window.clearTimeout(progressTimer1);
      window.clearTimeout(progressTimer2);
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to analyze the uploaded image. Please check your connection and try again.';
      setErrorMessage(msg);
      showToast({
        type: 'error',
        title: 'Analysis Failed',
        message: msg,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleToggleReadAloud = () => {
    if (!result) return;
    if (isSpeaking) {
      stopSpeaking();
      return;
    }

    if (!('speechSynthesis' in window)) {
      showToast({
        type: 'info',
        title: 'Audio Unavailable',
        message: 'Voice playback is not supported in this browser.',
      });
      return;
    }

    const speechText = [
      `Crop diagnosed: ${result.crop}. Condition: ${result.detectedCondition}. Confidence: ${result.confidencePercent} percent. Severity: ${result.severity}.`,
      result.briefIntroduction,
      result.protectionGuide.length > 0
        ? `How to protect your crop: ${result.protectionGuide.join('. ')}`
        : '',
      result.recommendedNextSteps.length > 0
        ? `Recommended next steps: ${result.recommendedNextSteps
            .map((s) => `${s.category}: ${s.instruction}`)
            .join('. ')}`
        : '',
    ]
      .filter(Boolean)
      .join(' ');

    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const lines = [
      'AGRONEXA AI — CROP HEALTH DIAGNOSTIC REPORT',
      '===========================================',
      `Date: ${new Date().toLocaleString()}`,
      `Host Crop: ${result.crop}`,
      `Detected Condition: ${result.detectedCondition}`,
      `Confidence: ${result.confidencePercent}%`,
      `Severity: ${result.severity}`,
      result.bestTimeToAct ? `Recommended Action Window: ${result.bestTimeToAct}` : '',
      result.estimatedYieldImpact ? `Estimated Yield Impact: ${result.estimatedYieldImpact}` : '',
      '',
      'BRIEF INTRODUCTION',
      '------------------',
      result.briefIntroduction,
      '',
      'CHARACTERISTIC SYMPTOMS OBSERVED',
      '--------------------------------',
      ...result.possibleSymptoms.map((s) => `- ${s}`),
      '',
      'HOW TO PROTECT YOUR CROP',
      '------------------------',
      ...result.protectionGuide.map((p, idx) => `${idx + 1}. ${p}`),
      '',
      'RECOMMENDED NEXT STEPS',
      '----------------------',
      ...result.recommendedNextSteps.map((s) => `[${s.category.toUpperCase()}] ${s.instruction}`),
      '',
      'LONG-TERM PREVENTION & SEED HEALTH',
      '----------------------------------',
      ...result.preventionTips.map((t) => `- ${t}`),
      '',
      'IMPORTANT NOTICE',
      '----------------',
      result.disclaimer,
    ].filter((line) => line !== undefined);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agronexa-diagnosis-${result.crop.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast({
      type: 'success',
      title: 'Report Downloaded',
      message: 'Your crop diagnosis report has been saved.',
    });
  };

  const getSeverityBadgeClass = (severity: DiagnosisResult['severity']) => {
    switch (severity) {
      case 'Severe':
        return 'bg-rose-100 text-rose-800';
      case 'Moderate':
        return 'bg-amber-100 text-amber-800';
      case 'Mild':
        return 'bg-sky-100 text-sky-800';
      case 'Healthy':
      default:
        return 'bg-emerald-100 text-emerald-800';
    }
  };

  const currentLangObj = languages.find((l) => l.code === currentLanguage);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Clean Crop Image Input Card */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-stone-900">
            Crop Image Input
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-stone-500 bg-stone-100 px-2.5 py-1 rounded-lg font-medium">
              Response: {currentLangObj?.nativeName || 'English'}
            </span>
            {previewUrl && (
              <button
                type="button"
                onClick={handleClearImage}
                className="text-xs font-semibold text-stone-500 hover:text-rose-600 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-stone-100 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Hidden Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileChange}
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
        />
        <input
          ref={cameraFallbackInputRef}
          type="file"
          onChange={handleFileChange}
          accept="image/*"
          capture="environment"
          className="hidden"
        />

        {/* Drag & Drop Upload Zone */}
        <div
          onClick={() => !previewUrl && fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all min-h-[260px] flex flex-col items-center justify-center ${
            isDragging
              ? 'border-emerald-600 bg-emerald-50/60'
              : previewUrl
              ? 'border-stone-200 bg-stone-50/70'
              : 'border-stone-300 hover:border-emerald-600 bg-stone-50 cursor-pointer group'
          }`}
        >
          {previewUrl ? (
            <div className="w-full space-y-3">
              <div className="relative w-full max-h-[340px] rounded-xl overflow-hidden bg-stone-950 flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt="Uploaded crop photo"
                  className="max-h-[340px] w-auto object-contain"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 flex items-center justify-between text-left">
                  <div className="min-w-0">
                    <p className="text-xs text-white font-semibold truncate">
                      {uploadedFile?.name}
                    </p>
                    <p className="text-[11px] text-stone-300">
                      {uploadedFile ? `${(uploadedFile.size / 1024).toFixed(0)} KB · Ready for AI Analysis` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-white/90 hover:bg-white text-stone-900 text-xs font-semibold rounded-lg transition-colors shrink-0"
                  >
                    Change Photo
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center justify-center py-6 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 group-hover:scale-105 transition-transform">
                <ScanLine className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-stone-900">
                  Upload Any Crop Photo for AI Diagnosis
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  Drag &amp; drop a clear photo of any crop leaf, stem, fruit, or plant. Our AI will identify the crop, explain the issue, show how to protect it, and outline next steps.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-stone-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold shadow-2xs transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Crop Photo</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openLiveCamera();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold shadow-2xs transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  <span>Take Photo</span>
                </button>
              </div>

              <span className="text-[11px] text-stone-400 block pt-1">
                Supported formats: JPG, PNG, WEBP (Max 10MB)
              </span>
            </div>
          )}
        </div>

        {/* Optional Crop Hint Input */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-12">
            <label htmlFor="crop-hint-input" className="block text-xs font-semibold text-stone-600 mb-1">
              Optional Crop Name or Field Note (helps AI give more tailored advice)
            </label>
            <input
              id="crop-hint-input"
              type="text"
              value={cropHint}
              onChange={(e) => setCropHint(e.target.value)}
              placeholder="e.g., Potato leaf after rain, Mango leaves curling, Wheat 45 days after sowing..."
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Primary Analyze Button */}
        <button
          type="button"
          onClick={runAnalysis}
          disabled={isAnalyzing || !uploadedFile}
          className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2"
        >
          {isAnalyzing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Analyzing Crop with AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Analyze Crop Specimen</span>
            </>
          )}
        </button>

        {/* Progress Bar */}
        {isAnalyzing && (
          <div className="space-y-2 p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-xs">
            <div className="flex items-center justify-between text-stone-600">
              <span className="font-semibold text-emerald-800">{analysisStageText}</span>
              <span className="font-mono font-semibold">{analysisProgress}%</span>
            </div>
            <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full transition-all duration-300"
                style={{ width: `${analysisProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Friendly Error State */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Could not complete AI diagnosis</p>
                <p className="mt-0.5 text-rose-800 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={runAnalysis}
              className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-semibold rounded-lg shrink-0"
            >
              Retry
            </button>
          </div>
        )}
      </div>

      {/* Diagnostic Output Card (matching uploaded Image 3 structure + Brief Introduction & How to Protect) */}
      {result && (
        <div
          ref={resultSectionRef}
          className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-7 shadow-xs space-y-6"
        >
          {/* Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-stone-100">
            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 block">
                Diagnostic Output · {result.timestamp}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                {result.detectedCondition}
              </h1>
              <p className="text-sm text-stone-500 font-medium">
                Host Crop: <span className="text-stone-800">{result.crop}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-[10px] text-stone-400 block uppercase font-semibold">
                    Confidence
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono tabular-nums">
                    {result.confidencePercent}%
                  </span>
                </div>
                <div className="border-l border-stone-200 pl-4">
                  <span className="text-[10px] text-stone-400 block uppercase font-semibold">
                    Severity
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full inline-block mt-1 ${getSeverityBadgeClass(
                      result.severity
                    )}`}
                  >
                    {result.severity}
                  </span>
                </div>
              </div>

              {/* Action Utilities: Listen & Download */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleReadAloud}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    isSpeaking
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-700" />}
                  <span>{isSpeaking ? 'Stop Audio' : 'Listen'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-4 h-4 text-emerald-700" />
                  <span>Report</span>
                </button>
              </div>
            </div>
          </div>

          {/* Diagnostic Confidence Index Bar */}
          <div>
            <div className="flex items-center justify-between text-xs text-stone-600 mb-1.5">
              <span className="font-semibold text-stone-800">Diagnostic Confidence Index</span>
              <span className="font-mono text-emerald-700 font-bold">
                {result.confidencePercent}% Match
              </span>
            </div>
            <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${result.confidencePercent}%` }}
              />
            </div>
          </div>

          {/* Quick Field Urgency & Impact Summary */}
          {(result.bestTimeToAct || result.estimatedYieldImpact) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {result.bestTimeToAct && (
                <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                      Recommended Action Window
                    </span>
                    <p className="text-xs font-bold text-stone-900 mt-0.5">{result.bestTimeToAct}</p>
                  </div>
                </div>
              )}

              {result.estimatedYieldImpact && (
                <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <TrendingDown className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                      Estimated Yield Risk (If Untreated)
                    </span>
                    <p className="text-xs font-bold text-stone-900 mt-0.5">{result.estimatedYieldImpact}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Brief Introduction */}
          <div className="p-4 sm:p-5 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-2">
            <h3 className="text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-emerald-700" />
              Brief Introduction
            </h3>
            <p className="text-sm text-stone-700 leading-relaxed">
              {result.briefIntroduction}
            </p>
          </div>

          {/* Characteristic Symptoms Observed */}
          {result.possibleSymptoms.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-emerald-700" />
                Characteristic Symptoms Observed
              </h3>
              <ul className="space-y-2 text-sm text-stone-600 list-disc list-inside">
                {result.possibleSymptoms.map((symptom, i) => (
                  <li key={i} className="leading-relaxed">
                    {symptom}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* How to Protect Your Crop */}
          {result.protectionGuide.length > 0 && (
            <div className="p-4 sm:p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-700" />
                How to Protect Your Crop
              </h3>
              <ol className="space-y-2 text-sm text-stone-700">
                {result.protectionGuide.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-emerald-700 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Recommended Next Steps (4-Card Grid like Screenshot 3) */}
          {result.recommendedNextSteps.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                Recommended Next Steps
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {result.recommendedNextSteps.map((step, i) => (
                  <div
                    key={i}
                    className={`p-4 rounded-xl border text-sm space-y-1.5 ${
                      step.category.includes('Chemical')
                        ? 'bg-amber-50/60 border-amber-200 text-amber-950'
                        : 'bg-stone-50/70 border-stone-200 text-stone-800'
                    }`}
                  >
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider block ${
                        step.category.includes('Chemical') ? 'text-amber-800' : 'text-emerald-800'
                      }`}
                    >
                      {step.category}
                    </span>
                    <p className="text-xs sm:text-sm leading-relaxed text-stone-700">
                      {step.instruction}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Long-Term Prevention & Seed Health */}
          {result.preventionTips.length > 0 && (
            <div className="p-4 sm:p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5 text-sm">
              <h4 className="font-bold text-stone-900 uppercase tracking-wider text-xs">
                Long-Term Prevention &amp; Seed Health
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-stone-600 list-disc list-inside">
                {result.preventionTips.map((tip, i) => (
                  <li key={i} className="leading-relaxed">
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Verified Agronomy Knowledge Sources */}
          {result.sources.length > 0 && (
            <div>
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
                Verified Agronomy Knowledge Sources
              </span>
              <div className="flex flex-wrap gap-2">
                {result.sources.map((src) => (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => setActiveSource(src)}
                    className="px-3 py-2 bg-stone-100 hover:bg-emerald-50 text-stone-800 border border-stone-200 hover:border-emerald-300 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span className="truncate max-w-[280px]">{src.organization}</span>
                    <span className="text-[10px] text-stone-400 font-mono">({src.officialRefId})</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Connected Workflows */}
          {onNavigate && (
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/spray-advisory')}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Droplets className="w-3.5 h-3.5 text-emerald-700" />
                <span>Check Spray Weather Window</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/assistant')}
                className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <BotMessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                <span>Ask AI Follow-up Question</span>
              </button>
            </div>
          )}

          {/* Important Diagnostic Notice */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              <span>Important Diagnostic Notice</span>
            </div>
            <p className="leading-relaxed">{result.disclaimer}</p>
            {onNavigateToExpert && (
              <button
                type="button"
                onClick={onNavigateToExpert}
                className="mt-2 text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
              >
                Escalate this specimen to an Agricultural Extension Officer →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Session Recent Scans Strip (only shown after the user analyzes >1 photo) */}
      {recentScans.length > 1 && (
        <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-900 uppercase tracking-wider">
            <History className="w-4 h-4 text-emerald-700" />
            <span>Your Recent Scans This Session</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {recentScans.map((scan) => (
              <button
                key={scan.id}
                type="button"
                onClick={() => {
                  setResult(scan);
                  setPreviewUrl(scan.imageUrl);
                }}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  result?.id === scan.id
                    ? 'border-emerald-600 bg-emerald-50/50'
                    : 'border-stone-200 hover:bg-stone-50'
                }`}
              >
                <img
                  src={scan.imageUrl}
                  alt={scan.crop}
                  className="w-12 h-12 rounded-lg object-cover bg-stone-100 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-stone-900 truncate">{scan.detectedCondition}</p>
                  <p className="text-[11px] text-stone-500 truncate">{scan.crop}</p>
                  <span className="text-[10px] font-mono text-emerald-700 font-semibold">
                    {scan.confidencePercent}% · {scan.severity}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live Camera Capture Modal */}
      {isCameraOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-stone-900">Capture Crop Photo</h3>
              </div>
              <button
                type="button"
                onClick={closeCamera}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {cameraError ? (
                <div className="p-6 text-center space-y-3 bg-stone-50 rounded-xl border border-stone-200">
                  <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
                  <p className="text-xs text-stone-600 leading-relaxed">{cameraError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCamera();
                      fileInputRef.current?.click();
                    }}
                    className="px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-xl"
                  >
                    Upload Photo From Device
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={closeCamera}
                      className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={captureFromCamera}
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Capture Photo</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RAG Source Modal */}
      <SourceDetailModal source={activeSource} onClose={() => setActiveSource(null)} />
    </div>
  );
};
