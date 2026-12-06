import React, { useState, useEffect } from 'react';
import { getHistoryItems } from '../../services/historyService';
import { AdvisoryHistoryItem } from '../../types';
import {
  History,
  ScanLine,
  CloudSun,
  BotMessageSquare,
  Droplets,
  UserCheck,
  Filter,
  Calendar,
  ArrowRight,
} from 'lucide-react';

interface AdvisoryHistoryViewProps {
  onNavigate: (path: string) => void;
}

export const AdvisoryHistoryView: React.FC<AdvisoryHistoryViewProps> = ({ onNavigate }) => {
  const [items, setItems] = useState<AdvisoryHistoryItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<'All' | 'Diagnosis' | 'Weather' | 'AI Chat' | 'Spray' | 'Expert'>('All');

  useEffect(() => {
    setItems(getHistoryItems());
  }, []);

  const filteredItems = items.filter((item) => {
    if (activeFilter === 'All') return true;
    return item.type === activeFilter;
  });

  const getIcon = (type: AdvisoryHistoryItem['type']) => {
    switch (type) {
      case 'Diagnosis': return ScanLine;
      case 'Weather': return CloudSun;
      case 'AI Chat': return BotMessageSquare;
      case 'Spray': return Droplets;
      case 'Expert': return UserCheck;
      default: return History;
    }
  };

  const getBadgeStyle = (type: AdvisoryHistoryItem['type']) => {
    switch (type) {
      case 'Diagnosis': return 'bg-amber-100 text-amber-900 border-amber-200';
      case 'Weather': return 'bg-sky-100 text-sky-900 border-sky-200';
      case 'AI Chat': return 'bg-emerald-100 text-emerald-900 border-emerald-200';
      case 'Spray': return 'bg-indigo-100 text-indigo-900 border-indigo-200';
      case 'Expert': return 'bg-purple-100 text-purple-900 border-purple-200';
      default: return 'bg-stone-100 text-stone-900 border-stone-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
            <History className="w-4 h-4 text-emerald-600" />
            <span>Audit Trail & Agronomy Consultation Record</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Advisory & Diagnosis History
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Historical log of all automated AI scans, weather alerts, spray evaluations, and expert consultations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-stone-500 bg-stone-100 px-3 py-1.5 rounded-lg">
            {filteredItems.length} Logged Entries
          </span>
        </div>
      </div>

      {/* Filter Tabs Bar (Section 17: All, Diagnosis, Weather, AI Chat, Spray, Expert) */}
      <div className="flex items-center gap-1.5 p-1.5 bg-stone-200/60 rounded-xl overflow-x-auto text-xs font-semibold">
        {(['All', 'Diagnosis', 'Weather', 'AI Chat', 'Spray', 'Expert'] as const).map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* History Timeline */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-6">
        <div className="relative border-l-2 border-stone-200 ml-4 pl-6 space-y-8">
          {filteredItems.map((item) => {
            const Icon = getIcon(item.type);
            const badgeClass = getBadgeStyle(item.type);

            return (
              <div key={item.id} className="relative group">
                {/* Timeline Node Icon */}
                <div className="absolute -left-[35px] top-0 w-8 h-8 rounded-full bg-white border-2 border-emerald-600 text-emerald-700 flex items-center justify-center shadow-xs">
                  <Icon className="w-4 h-4" />
                </div>

                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 hover:border-emerald-600/60 transition-all text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider ${badgeClass}`}>
                        {item.type}
                      </span>
                      <span className="text-stone-400 font-mono text-[11px]">{item.date}</span>
                    </div>

                    {item.statusBadge && (
                      <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        {item.statusBadge}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-stone-900 mt-1">
                    {item.title}
                  </h3>

                  <p className="text-stone-600 leading-relaxed">
                    {item.summary}
                  </p>

                  {item.crop && (
                    <div className="pt-2 text-[11px] text-stone-500 border-t border-stone-200/60 flex items-center justify-between">
                      <span>Relevant Crop: <strong className="text-stone-700">{item.crop}</strong></span>
                      <button
                        onClick={() => {
                          if (item.type === 'Diagnosis') onNavigate('/diagnosis');
                          else if (item.type === 'Weather') onNavigate('/weather');
                          else if (item.type === 'Spray') onNavigate('/spray-advisory');
                          else if (item.type === 'Expert') onNavigate('/expert');
                          else onNavigate('/assistant');
                        }}
                        className="text-emerald-700 font-semibold hover:underline flex items-center gap-1"
                      >
                        Open Workflow <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
