import React, { useState, useEffect } from 'react';
import { getExpertTickets, createExpertTicket } from '../../services/expertService';
import { ExpertTicket } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  UserCheck,
  Send,
  Upload,
  AlertCircle,
  Clock,
  CheckCircle2,
  HelpCircle,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';

export const ExpertConsultationView: React.FC = () => {
  const { user } = useAuth();
  const { currentLanguage, languages } = useLanguage();
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<ExpertTicket[]>([]);
  const [crop, setCrop] = useState('Wheat (HD-2967)');
  const [problemSubject, setProblemSubject] = useState('');
  const [description, setDescription] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('Punjabi (ਪੰਜਾਬੀ)');
  const [urgency, setUrgency] = useState<'Standard' | 'Urgent' | 'Emergency'>('Urgent');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTickets(getExpertTickets());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemSubject.trim() || !description.trim()) {
      showToast({
        type: 'error',
        title: 'Missing Fields',
        message: 'Please provide problem summary and description.',
      });
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const newTicket = createExpertTicket({
        farmerName: user?.name || 'Shivam Kumar Singh',
        farmerPhone: user?.phone || '+91 98765 43210',
        location: `${user?.farmLocation.village || 'Nurpur Bedi'}, ${user?.farmLocation.district || 'Jalandhar'}, ${user?.farmLocation.state || 'Punjab'}`,
        crop,
        problemSubject,
        description,
        preferredLanguage,
        urgency,
      });

      setTickets(getExpertTickets());
      setIsSubmitting(false);
      setProblemSubject('');
      setDescription('');
      showToast({
        type: 'success',
        title: 'Ticket Submitted',
        message: `Assigned Ticket #${newTicket.id} to PAU/KVK Extension desk.`,
      });
    }, 600);
  };

  const getStatusBadge = (status: ExpertTicket['status']) => {
    switch (status) {
      case 'Pending':
        return 'bg-stone-100 text-stone-800 border-stone-200';
      case 'Assigned':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'In Review':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Resolved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>Human-in-the-Loop Agricultural Extension</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Talk to an Agricultural Expert
          </h1>
          <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
            If AgroNexa AI cannot confidently answer your question or your symptoms are unusual, you can request direct assistance from university scientists and district extension officers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 font-semibold">
            Partner: PAU & KVK Network
          </span>
        </div>
      </div>

      {/* Main Workspace: Form & Ticket History (Section 18) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Escalation Request Form */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Request Expert Consultation Ticket
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Affected Crop</label>
                  <input
                    type="text"
                    required
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Urgency Level</label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as any)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl font-medium"
                  >
                    <option value="Standard">Standard (Within 24-48 hrs)</option>
                    <option value="Urgent">Urgent (Within 6-12 hrs)</option>
                    <option value="Emergency">Emergency (Active Epidemic)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-semibold mb-1">
                  Problem Summary / Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Unexplained yellow striping on wheat flag leaf"
                  value={problemSubject}
                  onChange={(e) => setProblemSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-stone-600 font-semibold mb-1">
                  Detailed Field Description
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe soil moisture, previous sprays applied, weather observed, proportion of acreage affected..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">
                    Preferred Communication Language
                  </label>
                  <input
                    type="text"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">
                    Farm Location & District
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`${user?.farmLocation.village || 'Nurpur Bedi'}, ${user?.farmLocation.district || 'Jalandhar'}`}
                    className="w-full px-3 py-2 bg-stone-100 border border-stone-200 rounded-xl text-stone-600"
                  />
                </div>
              </div>

              {/* Upload Image Option */}
              <div>
                <label className="block text-stone-600 font-semibold mb-1">
                  Attach Affected Crop Photo (Optional)
                </label>
                <div className="border border-dashed border-stone-300 rounded-xl p-3 text-center bg-stone-50 text-stone-500">
                  <Upload className="w-5 h-5 mx-auto text-stone-400 mb-1" />
                  <span className="text-[11px]">Click or drag high-res leaf photo for expert pathology review</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>Request Expert Assistance</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right: Active Consultation Tickets & Status Tracker */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                Your Consultation Tickets ({tickets.length})
              </h3>
              <span className="text-[11px] text-stone-400">
                Track extension officer responses
              </span>
            </div>

            <div className="space-y-4">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-emerald-800 font-bold">#{t.id}</span>
                        <span className="text-stone-400">·</span>
                        <span className="text-stone-500">{t.createdAt}</span>
                      </div>
                      <h4 className="text-sm font-bold text-stone-900 mt-1">
                        {t.problemSubject}
                      </h4>
                      <p className="text-[11px] text-stone-500">Crop: {t.crop} · Language: {t.preferredLanguage}</p>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${getStatusBadge(
                        t.status
                      )}`}
                    >
                      {t.status}
                    </span>
                  </div>

                  <p className="text-stone-600 bg-white p-2.5 rounded-lg border border-stone-200 leading-relaxed">
                    "{t.description}"
                  </p>

                  {/* Assigned Expert Info */}
                  {t.assignedExpert && (
                    <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-100 flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-emerald-950 block">
                          Assigned Officer: {t.assignedExpert.name} ({t.assignedExpert.designation})
                        </span>
                        <span className="text-[10px] text-emerald-700 block">
                          {t.assignedExpert.institution}
                        </span>

                        {t.expertResponse && (
                          <div className="mt-2 pt-2 border-t border-emerald-200/60 text-stone-800 font-medium">
                            <span className="font-bold text-emerald-900 block text-[10px] uppercase">
                              Official Advisory Response:
                            </span>
                            <p className="text-stone-700 mt-0.5 leading-relaxed">
                              {t.expertResponse}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
