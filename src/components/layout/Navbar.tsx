import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Mic, Globe, ChevronDown, Bell, Sprout, ShieldAlert, FileDown } from 'lucide-react';
import { LanguageCode } from '../../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenVoice: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate, onOpenVoice }) => {
  const { currentLanguage, setLanguage, languages } = useLanguage();
  const { user, switchDemoUser } = useAuth();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navLinks = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Assistant', path: '/assistant' },
    { label: 'Diagnosis', path: '/diagnosis' },
    { label: 'Weather', path: '/weather' },
    { label: 'Spray Advisory', path: '/spray-advisory' },
    { label: 'My Crops', path: '/my-crops' },
  ];

  const currentLangObj = languages.find((l) => l.code === currentLanguage) || languages[0];

  const handleDownloadStudyPdf = async () => {
    try {
      const response = await fetch('/AgroNexa_AI_Study_Material.pdf');
      if (!response.ok) throw new Error('PDF unavailable');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AgroNexa_AI_Study_Material.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      const a = document.createElement('a');
      a.href = '/AgroNexa_AI_Study_Material.pdf';
      a.download = 'AgroNexa_AI_Study_Material.pdf';
      a.click();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Zone 1: Single text element wordmark */}
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-emerald-600 rounded-md py-1"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold shadow-sm">
            <Sprout className="w-5 h-5 text-emerald-100" />
          </div>
          <span className="text-lg font-bold tracking-tight text-stone-900">
            AgroNexa AI
          </span>
        </button>

        {/* Zone 2: 4-6 clean text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
          {navLinks.map((link) => {
            const isActive = currentPath === link.path;
            return (
              <button
                key={link.path}
                onClick={() => onNavigate(link.path)}
                className={`whitespace-nowrap transition-colors py-1 relative ${
                  isActive
                    ? 'text-emerald-800 font-semibold'
                    : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1-2 primary actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Direct Study Material PDF Download */}
          <button
            type="button"
            onClick={handleDownloadStudyPdf}
            aria-label="Download AgroNexa AI Study Material PDF"
            title="Download Study Material PDF"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shadow-2xs cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Study PDF</span>
          </button>

          {/* Quick Voice Prompt Trigger */}
          <button
            onClick={onOpenVoice}
            aria-label="Ask with voice"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Mic className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden sm:inline">Voice</span>
          </button>

          {/* Regional Multilingual Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setLangMenuOpen(!langMenuOpen);
                setUserMenuOpen(false);
                setNotifOpen(false);
              }}
              aria-label="Select regional language"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-950 bg-stone-100 hover:bg-stone-200/80 rounded-lg transition-colors whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-stone-500" />
              <span>{currentLangObj.nativeName}</span>
              <ChevronDown className="w-3 h-3 text-stone-400" />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-stone-200 py-1.5 z-50 text-xs max-h-72 overflow-y-auto">
                <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400 border-b border-stone-100">
                  Select Language (11 Regions)
                </div>
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLanguage(l.code as LanguageCode);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-stone-100 transition-colors ${
                      currentLanguage === l.code ? 'font-bold text-emerald-800 bg-emerald-50/70' : 'text-stone-700'
                    }`}
                  >
                    <span>{l.nativeName}</span>
                    <span className="text-[11px] text-stone-400">{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Account / Role Switcher Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setUserMenuOpen(!userMenuOpen);
                setLangMenuOpen(false);
                setNotifOpen(false);
              }}
              aria-label="User profile and role menu"
              className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-lg bg-stone-100 hover:bg-stone-200 transition-colors text-xs text-stone-800"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[11px]">
                {user?.name ? user.name[0] : 'F'}
              </div>
              <span className="hidden lg:inline max-w-[160px] truncate font-medium">
                {user?.name || 'Shivam Kumar Singh'}
              </span>
              <ChevronDown className="w-3 h-3 text-stone-400" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-stone-200 py-2 z-50 text-xs">
                <div className="px-3 py-2 border-b border-stone-100">
                  <p className="font-semibold text-stone-900">{user?.name || 'Shivam Kumar Singh'}</p>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    {user?.farmLocation.district}, {user?.farmLocation.state}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-700 font-mono">
                    <span>Kisan ID: {user?.kisanId}</span>
                  </div>
                </div>

                <div className="py-1">
                  <div className="px-3 py-1 text-[10px] uppercase font-semibold text-stone-400">
                    Switch Role:
                  </div>
                  <button
                    onClick={() => {
                      switchDemoUser('farmer');
                      setUserMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-stone-50 flex items-center justify-between ${
                      user?.role === 'farmer' ? 'font-semibold text-emerald-800' : 'text-stone-700'
                    }`}
                  >
                    <span>Farmer</span>
                    <span className="text-[10px] text-stone-400">Punjab</span>
                  </button>
                  <button
                    onClick={() => {
                      switchDemoUser('expert');
                      setUserMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-stone-50 flex items-center justify-between ${
                      user?.role === 'expert' ? 'font-semibold text-emerald-800' : 'text-stone-700'
                    }`}
                  >
                    <span>PAU Expert</span>
                    <span className="text-[10px] text-stone-400">Agronomist</span>
                  </button>
                  <button
                    onClick={() => {
                      switchDemoUser('admin');
                      setUserMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-stone-50 flex items-center justify-between ${
                      user?.role === 'admin' ? 'font-semibold text-emerald-800' : 'text-stone-700'
                    }`}
                  >
                    <span>District Admin</span>
                    <span className="text-[10px] text-stone-400">Govt Extension</span>
                  </button>
                </div>

                <div className="border-t border-stone-100 pt-1">
                  <button
                    onClick={() => {
                      onNavigate('/profile');
                      setUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-stone-700 hover:bg-stone-50"
                  >
                    Profile & Settings
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('/admin');
                      setUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-stone-700 hover:bg-stone-50"
                  >
                    Admin Intelligence Console
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
