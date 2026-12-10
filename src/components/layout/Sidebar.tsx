import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  BotMessageSquare,
  ScanLine,
  CloudSun,
  Droplets,
  Sprout,
  LandPlot,
  History,
  UserCheck,
  ShieldAlert,
  Settings,
  Sparkles,
  MapPin,
  FileDown,
} from 'lucide-react';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath, onNavigate }) => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const mainNav = [
    { label: t('navDashboard') || 'Farmer Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: t('navAssistant') || 'AI Assistant', path: '/assistant', icon: BotMessageSquare, badge: 'Voice/Text' },
    { label: t('navDiagnosis') || 'Crop Diagnosis', path: '/diagnosis', icon: ScanLine, highlight: true },
    { label: t('navWeather') || 'Weather & Microclimate', path: '/weather', icon: CloudSun },
    { label: t('navSpray') || 'Spray Advisory', path: '/spray-advisory', icon: Droplets },
    { label: t('navMyCrops') || 'My Crops', path: '/my-crops', icon: Sprout },
    { label: t('navFarm') || 'Farm Management', path: '/farm', icon: LandPlot },
    { label: t('navExpert') || 'Ask Expert', path: '/expert', icon: UserCheck },
    { label: t('navHistory') || 'Advisory History', path: '/history', icon: History },
  ];

  const adminNav = [
    { label: 'Admin Command', path: '/admin', icon: ShieldAlert },
    { label: 'Profile & Settings', path: '/profile', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-stone-900 text-stone-200 border-r border-stone-800 shrink-0 select-none min-h-[calc(100vh-4rem)]">
      {/* Farm Location Mini Card */}
      <div className="p-4 border-b border-stone-800/80 bg-stone-950/40">
        <div className="flex items-center gap-2 text-stone-400 text-xs mb-1">
          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="uppercase tracking-wider font-semibold text-[10px] text-stone-400">
            Selected Agro-Zone
          </span>
        </div>
        <p className="text-sm font-semibold text-white truncate">
          {user?.farmLocation.village || 'Nurpur Bedi'}
        </p>
        <p className="text-xs text-stone-400 truncate">
          {user?.farmLocation.district}, {user?.farmLocation.state}
        </p>
      </div>

      {/* Main Navigation Items */}
      <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-stone-500">
          Farmer Advisory Suite
        </div>
        {mainNav.map((item) => {
          const isActive = currentPath === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                  : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-white' : 'text-stone-400 group-hover:text-emerald-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && !isActive && (
                <span className="text-[10px] text-emerald-400 font-mono tracking-tight font-semibold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-5 pb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-stone-500">
          Extension & Admin
        </div>
        {adminNav.map((item) => {
          const isActive = currentPath === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-stone-300 hover:text-white hover:bg-stone-800/60'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? 'text-white' : 'text-stone-400 group-hover:text-emerald-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Verified RAG Badge & Study Material PDF Download */}
      <div className="p-3.5 m-3 rounded-xl bg-stone-950/70 border border-stone-800 text-[11px] text-stone-400 space-y-2.5">
        <div>
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ICAR & PAU Verified</span>
          </div>
          <p className="text-stone-400 text-[10px] leading-relaxed">
            Grounding agronomy responses with peer-reviewed research bulletins.
          </p>
        </div>

        <a
          href="/AgroNexa_AI_Study_Material.pdf"
          download="AgroNexa_AI_Study_Material.pdf"
          className="w-full flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-emerald-700/90 hover:bg-emerald-600 text-white text-[11px] font-semibold transition-colors"
        >
          <FileDown className="w-3.5 h-3.5 shrink-0" />
          <span>Study Material PDF</span>
        </a>
      </div>
    </aside>
  );
};
