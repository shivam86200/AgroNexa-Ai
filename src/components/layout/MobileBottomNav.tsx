import React from 'react';
import { LayoutDashboard, BotMessageSquare, ScanLine, CloudSun, Sprout, Droplets } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface MobileBottomNavProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenVoice: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentPath,
  onNavigate,
  onOpenVoice,
}) => {
  const { t } = useLanguage();

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-2 py-1.5 flex items-center justify-around shadow-lg safe-area-bottom"
    >
      <button
        onClick={() => onNavigate('/dashboard')}
        className={`flex flex-col items-center justify-center p-1.5 min-w-[56px] rounded-lg transition-colors ${
          currentPath === '/dashboard' ? 'text-emerald-700 font-semibold' : 'text-stone-500 hover:text-stone-900'
        }`}
      >
        <LayoutDashboard className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] leading-tight truncate">Home</span>
      </button>

      <button
        onClick={() => onNavigate('/assistant')}
        className={`flex flex-col items-center justify-center p-1.5 min-w-[56px] rounded-lg transition-colors ${
          currentPath === '/assistant' ? 'text-emerald-700 font-semibold' : 'text-stone-500 hover:text-stone-900'
        }`}
      >
        <BotMessageSquare className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] leading-tight truncate">AI Chat</span>
      </button>

      {/* Prominent Center Scanner Touch Target */}
      <button
        onClick={() => onNavigate('/diagnosis')}
        aria-label="Scan Crop Health"
        className="flex flex-col items-center -mt-5"
      >
        <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/40 ring-4 ring-white active:scale-95 transition-transform">
          <ScanLine className="w-6 h-6" />
        </div>
        <span className="text-[10px] font-bold text-emerald-800 mt-1">Scan</span>
      </button>

      <button
        onClick={() => onNavigate('/weather')}
        className={`flex flex-col items-center justify-center p-1.5 min-w-[56px] rounded-lg transition-colors ${
          currentPath === '/weather' ? 'text-emerald-700 font-semibold' : 'text-stone-500 hover:text-stone-900'
        }`}
      >
        <CloudSun className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] leading-tight truncate">Weather</span>
      </button>

      <button
        onClick={() => onNavigate('/spray-advisory')}
        className={`flex flex-col items-center justify-center p-1.5 min-w-[56px] rounded-lg transition-colors ${
          currentPath === '/spray-advisory' ? 'text-emerald-700 font-semibold' : 'text-stone-500 hover:text-stone-900'
        }`}
      >
        <Droplets className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] leading-tight truncate">Spray</span>
      </button>
    </nav>
  );
};
