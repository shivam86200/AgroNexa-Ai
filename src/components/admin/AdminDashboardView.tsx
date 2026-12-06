import React, { useState } from 'react';
import { VERIFIED_RAG_SOURCES } from '../../services/ragService';
import { RAGSource } from '../../types';
import { SourceDetailModal } from '../ui/SourceDetailModal';
import {
  ShieldAlert,
  Users,
  BotMessageSquare,
  ScanLine,
  UserCheck,
  BookOpen,
  TrendingUp,
  BarChart3,
  Globe,
  Sprout,
  CheckCircle2,
  FileCheck,
  Search,
} from 'lucide-react';

export const AdminDashboardView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'metrics' | 'rag' | 'diseases'>('metrics');
  const [selectedSource, setSelectedSource] = useState<RAGSource | null>(null);
  const [ragSearch, setRagSearch] = useState('');

  const filteredSources = VERIFIED_RAG_SOURCES.filter(
    (s) =>
      s.title.toLowerCase().includes(ragSearch.toLowerCase()) ||
      s.organization.toLowerCase().includes(ragSearch.toLowerCase()) ||
      s.cropRelevant.toLowerCase().includes(ragSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
            <ShieldAlert className="w-4 h-4 text-emerald-600" />
            <span>State Agricultural Intelligence Command</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Admin & Extension Operations Console
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            District-level farmer adoption telemetry, real-time disease outbreak monitoring, and RAG knowledge base curation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-emerald-100/70 text-emerald-900 rounded-lg text-xs font-bold border border-emerald-200">
            System Status: 100% Operational
          </span>
        </div>
      </div>

      {/* 6 Key Enterprise Metrics Cards (Section 19) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">
            Total Farmers
          </span>
          <span className="text-2xl font-extrabold text-stone-900 tabular-nums">14,820</span>
          <span className="text-[10px] text-emerald-700 font-semibold block mt-1">+12% this month</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">
            Active Users
          </span>
          <span className="text-2xl font-extrabold text-stone-900 tabular-nums">3,410</span>
          <span className="text-[10px] text-stone-500 block mt-1">Daily active MAU</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">
            AI Queries
          </span>
          <span className="text-2xl font-extrabold text-emerald-700 tabular-nums">84,290</span>
          <span className="text-[10px] text-stone-500 block mt-1">Multimodal chat/voice</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">
            Crop Diagnoses
          </span>
          <span className="text-2xl font-extrabold text-stone-900 tabular-nums">19,450</span>
          <span className="text-[10px] text-stone-500 block mt-1">Vision scans</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">
            Expert Requests
          </span>
          <span className="text-2xl font-extrabold text-amber-700 tabular-nums">1,280</span>
          <span className="text-[10px] text-stone-500 block mt-1">94% resolution rate</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">
            RAG Documents
          </span>
          <span className="text-2xl font-extrabold text-stone-900 tabular-nums">420</span>
          <span className="text-[10px] text-emerald-700 block mt-1">Verified ICAR / PAU</span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-stone-200/60 rounded-xl max-w-md text-xs font-semibold">
        <button
          onClick={() => setActiveTab('metrics')}
          className={`flex-1 py-1.5 rounded-lg transition-colors ${
            activeTab === 'metrics' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
          }`}
        >
          District Analytics
        </button>
        <button
          onClick={() => setActiveTab('rag')}
          className={`flex-1 py-1.5 rounded-lg transition-colors ${
            activeTab === 'rag' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
          }`}
        >
          RAG Knowledge Base
        </button>
        <button
          onClick={() => setActiveTab('diseases')}
          className={`flex-1 py-1.5 rounded-lg transition-colors ${
            activeTab === 'diseases' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
          }`}
        >
          Disease Epidemic Map
        </button>
      </div>

      {/* Tab 1: District Analytics & Distribution (Section 19) */}
      {activeTab === 'metrics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Disease Outbreak Breakdown */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-700" />
              Prevalent Crop Pathogen Detections
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-stone-700 mb-1">
                  <span>Yellow Stripe Rust (Wheat)</span>
                  <span className="font-mono tabular-nums">41% (7,974 scans)</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: '41%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-stone-700 mb-1">
                  <span>Rice Blast (Magnaporthe oryzae)</span>
                  <span className="font-mono tabular-nums">28% (5,446 scans)</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: '28%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-stone-700 mb-1">
                  <span>Cotton Leaf Curl Virus (CLCuV)</span>
                  <span className="font-mono tabular-nums">19% (3,695 scans)</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-rose-500 h-full rounded-full" style={{ width: '19%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-stone-700 mb-1">
                  <span>Tomato Early Blight</span>
                  <span className="font-mono tabular-nums">12% (2,335 scans)</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-sky-500 h-full rounded-full" style={{ width: '12%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Regional Indian Language Usage (Section 19) */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-700" />
              Regional Language Voice & Text Adoption
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-stone-700 mb-1">
                  <span>Punjabi (ਪੰਜਾਬੀ)</span>
                  <span className="font-mono tabular-nums">42% (35,401 queries)</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: '42%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-stone-700 mb-1">
                  <span>Hindi (हिन्दी)</span>
                  <span className="font-mono tabular-nums">31% (26,129 queries)</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-amber-600 h-full rounded-full" style={{ width: '31%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-stone-700 mb-1">
                  <span>English</span>
                  <span className="font-mono tabular-nums">14% (11,800 queries)</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-stone-700 h-full rounded-full" style={{ width: '14%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-stone-700 mb-1">
                  <span>Other 8 Languages (Bengali, Marathi, Tamil, etc.)</span>
                  <span className="font-mono tabular-nums">13% (10,960 queries)</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full rounded-full" style={{ width: '13%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: RAG Knowledge Base Management (Section 20) */}
      {activeTab === 'rag' && (
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                Indexed Peer-Reviewed Extension Corpus ({VERIFIED_RAG_SOURCES.length} Collections)
              </h3>
              <p className="text-xs text-stone-500">
                Grounding vector database used by AgroNexa multimodal LLM to prevent chemical hallucinations.
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search publications..."
                value={ragSearch}
                onChange={(e) => setRagSearch(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-xl w-60"
              />
            </div>
          </div>

          <div className="divide-y divide-stone-100 text-xs">
            {filteredSources.map((src) => (
              <div
                key={src.id}
                onClick={() => setSelectedSource(src)}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50 p-2 rounded-xl cursor-pointer transition-colors"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-emerald-800 font-bold text-[11px]">
                      {src.officialRefId}
                    </span>
                    <span className="text-stone-300">·</span>
                    <span className="text-stone-500">{src.organization}</span>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold text-[10px]">
                      Verified
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-stone-900">{src.title}</h4>
                  <p className="text-stone-500 line-clamp-1 italic">"{src.citationSnippet}"</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-stone-400 block">{src.publishedDate}</span>
                  <span className="text-emerald-700 font-semibold text-xs">Inspect Vector →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Outbreak Map */}
      {activeTab === 'diseases' && (
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
            Sub-District Epidemic Risk Monitoring
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
              <span className="font-bold text-amber-900 block">Jalandhar & Kapurthala</span>
              <p className="text-amber-800 mt-1">Yellow Rust clusters flagged in low-lying sub-basins. Proactive extension alert dispatched.</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="font-bold text-emerald-900 block">Ludhiana & Khanna</span>
              <p className="text-emerald-800 mt-1">Basmati nursery inspection normal. Low fungal pressure.</p>
            </div>
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
              <span className="font-bold text-rose-900 block">Bathinda & Mansa</span>
              <p className="text-rose-800 mt-1">Whitefly counts above economic threshold in 2 blocks. CICR vector protocol activated.</p>
            </div>
          </div>
        </div>
      )}

      {/* Source Modal */}
      <SourceDetailModal source={selectedSource} onClose={() => setSelectedSource(null)} />
    </div>
  );
};
