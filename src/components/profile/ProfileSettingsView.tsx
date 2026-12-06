import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  Settings,
  User,
  MapPin,
  Globe,
  Bell,
  ShieldCheck,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { LanguageCode } from '../../types';

export const ProfileSettingsView: React.FC = () => {
  const { user, updateLocation, switchDemoUser } = useAuth();
  const { currentLanguage, setLanguage, languages } = useLanguage();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || 'Shivam Kumar Singh');
  const [village, setVillage] = useState(user?.farmLocation.village || 'Nurpur Bedi');
  const [district, setDistrict] = useState(user?.farmLocation.district || 'Jalandhar');
  const [state, setState] = useState(user?.farmLocation.state || 'Punjab');
  const [smsAdvisories, setSmsAdvisories] = useState(true);
  const [voicePlayback, setVoicePlayback] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateLocation(village, district, state, name);
    showToast({
      type: 'success',
      title: 'Preferences Saved',
      message: 'Your farmer profile and district agrozone settings are updated.',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
            <Settings className="w-4 h-4 text-emerald-600" />
            <span>Profile Configuration & Preferences</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Farmer Profile & Farm Settings
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage your regional language, local agrozone location, and voice communication preferences.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-stone-600 bg-stone-100 px-3 py-1.5 rounded-lg border border-stone-200">
            Kisan ID: {user?.kisanId || 'PB-JAL-2024-8841'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Settings Form */}
        <div className="lg:col-span-8 space-y-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-6 text-xs">
            {/* Identity */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-700" />
                Farmer Identity
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Contact Phone</label>
                  <input
                    type="text"
                    readOnly
                    value={user?.phone || '+91 98765 43210'}
                    className="w-full px-3 py-2 bg-stone-100 border border-stone-200 rounded-xl text-stone-600 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Farm Location */}
            <div className="space-y-3 pt-4 border-t border-stone-100">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-700" />
                Farm Location & Microclimate Agrozone
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Village</label>
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">District</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* Regional Language */}
            <div className="space-y-3 pt-4 border-t border-stone-100">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-700" />
                Preferred Regional Language (11 Languages)
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLanguage(l.code as LanguageCode)}
                    className={`p-2 rounded-xl border text-left transition-colors ${
                      currentLanguage === l.code
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <span className="block text-xs">{l.nativeName}</span>
                    <span className="text-[10px] text-stone-400">{l.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Notifications & Toggles */}
            <div className="space-y-3 pt-4 border-t border-stone-100">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-700" />
                Advisory Dispatches & Voice
              </h3>

              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={smsAdvisories}
                    onChange={(e) => setSmsAdvisories(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <div>
                    <span className="font-semibold text-stone-900 block">Critical Spore & Weather SMS Alerts</span>
                    <span className="text-[11px] text-stone-500">Receive alerts when relative humidity exceeds 70% during wheat heading.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={voicePlayback}
                    onChange={(e) => setVoicePlayback(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <div>
                    <span className="font-semibold text-stone-900 block">Automatic Voice Read-Out</span>
                    <span className="text-[11px] text-stone-500">Speak AI responses automatically for hands-free convenience.</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-sm"
              >
                <Save className="w-4 h-4" />
                <span>Save Farm Preferences</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Switch Demo Personas */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4 text-xs">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Role Switcher
            </h3>
            <p className="text-stone-500 leading-relaxed">
              Test AgroNexa AI from different user stakeholder viewpoints as Shivam Kumar Singh:
            </p>

            <div className="space-y-2">
              <button
                onClick={() => switchDemoUser('farmer')}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  user?.role === 'farmer'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <p className="font-bold">Progressive Farmer</p>
                <p className="text-[11px] text-stone-500">Jalandhar, Punjab · 5.5 Acres</p>
              </button>

              <button
                onClick={() => switchDemoUser('expert')}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  user?.role === 'expert'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <p className="font-bold">PAU Expert</p>
                <p className="text-[11px] text-stone-500">KVK Agronomist & Pathologist</p>
              </button>

              <button
                onClick={() => switchDemoUser('admin')}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  user?.role === 'admin'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <p className="font-bold">District Officer</p>
                <p className="text-[11px] text-stone-500">Govt Extension Operations</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
