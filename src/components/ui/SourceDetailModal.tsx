import React from 'react';
import { RAGSource } from '../../types';
import { X, CheckCircle2, ShieldCheck, BookOpen, ExternalLink } from 'lucide-react';

interface SourceDetailModalProps {
  source: RAGSource | null;
  onClose: () => void;
}

export const SourceDetailModal: React.FC<SourceDetailModalProps> = ({ source, onClose }) => {
  if (!source) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="source-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-stone-100 bg-stone-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-emerald-700 tracking-wide uppercase">
                  Verified Agronomy Reference
                </span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline" />
              </div>
              <h3 id="source-dialog-title" className="text-sm font-semibold text-stone-900 mt-0.5">
                {source.organization}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-sm">
          <div>
            <span className="text-xs text-stone-600 block">Document Title</span>
            <p className="text-stone-900 font-medium text-base mt-0.5 leading-snug">{source.title}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 p-3 bg-stone-50 rounded-lg border border-stone-100 text-xs">
            <div>
              <span className="text-stone-600">Document Type</span>
              <p className="font-semibold text-stone-800 mt-0.5">{source.documentType}</p>
            </div>
            <div>
              <span className="text-stone-600">Crop Category</span>
              <p className="font-semibold text-stone-800 mt-0.5">{source.cropRelevant}</p>
            </div>
            <div>
              <span className="text-stone-600">Verification Identifier</span>
              <p className="font-mono text-stone-700 font-medium mt-0.5">{source.officialRefId}</p>
            </div>
            <div>
              <span className="text-stone-600">Publication Date</span>
              <p className="font-semibold text-stone-800 mt-0.5">{source.publishedDate}</p>
            </div>
          </div>

          <div>
            <span className="text-xs font-medium text-stone-700 flex items-center gap-1.5 mb-1.5">
              <BookOpen className="w-4 h-4 text-emerald-700" />
              Knowledge Base Excerpt & Peer Guidance
            </span>
            <div className="p-3 bg-emerald-50/50 rounded-lg border border-emerald-100 text-stone-700 text-xs leading-relaxed italic">
              "{source.citationSnippet}"
            </div>
          </div>

          <div className="p-3 bg-amber-50/70 rounded-lg border border-amber-200 text-amber-900 text-xs">
            <p className="font-semibold">Agricultural Safety Notice</p>
            <p className="mt-1 leading-relaxed text-amber-800">
              This publication is indexed from verified agricultural extension repositories (ICAR/State Agricultural Universities). AgroNexa AI uses this text strictly to ground generative answers and prevent hallucinations.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-stone-50 border-t border-stone-100 text-xs">
          <span className="text-stone-600 flex items-center gap-1">
            <ExternalLink className="w-3.5 h-3.5 text-stone-600" />
            Verified via RAG Vector Index
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-900 text-white font-medium rounded-lg hover:bg-stone-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
