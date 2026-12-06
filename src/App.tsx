import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './components/landing/LandingPage';
import { FarmerDashboard } from './components/dashboard/FarmerDashboard';
import { AgriculturalAssistant } from './components/assistant/AgriculturalAssistant';
import { CropDiagnosis } from './components/diagnosis/CropDiagnosis';
import { WeatherView } from './components/weather/WeatherView';
import { SprayAdvisory } from './components/spray/SprayAdvisory';
import { MyCropsView } from './components/crops/MyCropsView';
import { FarmManagementView } from './components/farm/FarmManagementView';
import { AdvisoryHistoryView } from './components/history/AdvisoryHistoryView';
import { ExpertConsultationView } from './components/expert/ExpertConsultationView';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import { ProfileSettingsView } from './components/profile/ProfileSettingsView';
import { AuthView } from './components/auth/AuthView';

export default function App() {
  // Support clean path state initialized from window location hash or pathname
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash) return hash;
    const path = window.location.pathname;
    return path && path !== '/' ? path : '/';
  });

  const [externalPrompt, setExternalPrompt] = useState<string | undefined>(undefined);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash) {
        setCurrentPath(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (path: string) => {
    setCurrentPath(path);
    window.location.hash = path;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVoiceTranscript = (transcript: string) => {
    setExternalPrompt(transcript);
    handleNavigate('/assistant');
  };

  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <AppLayout
            currentPath={currentPath}
            onNavigate={handleNavigate}
            onVoiceTranscript={handleVoiceTranscript}
          >
            {/* Multi-page Routing Switcher */}
            {currentPath === '/' && (
              <LandingPage
                onNavigate={handleNavigate}
                onOpenVoice={() => {
                  // Trigger voice modal via layout
                  const voiceBtn = document.querySelector('button[aria-label="Ask with voice"]') as HTMLButtonElement;
                  voiceBtn?.click();
                }}
              />
            )}

            {currentPath === '/login' && (
              <AuthView mode="login" onNavigate={handleNavigate} />
            )}

            {currentPath === '/register' && (
              <AuthView mode="register" onNavigate={handleNavigate} />
            )}

            {currentPath === '/dashboard' && (
              <FarmerDashboard
                onNavigate={handleNavigate}
                onOpenVoice={() => {
                  const voiceBtn = document.querySelector('button[aria-label="Ask with voice"]') as HTMLButtonElement;
                  voiceBtn?.click();
                }}
              />
            )}

            {currentPath === '/assistant' && (
              <AgriculturalAssistant
                onOpenVoice={() => {
                  const voiceBtn = document.querySelector('button[aria-label="Ask with voice"]') as HTMLButtonElement;
                  voiceBtn?.click();
                }}
                externalPrompt={externalPrompt}
                onClearExternalPrompt={() => setExternalPrompt(undefined)}
              />
            )}

            {currentPath === '/diagnosis' && (
              <CropDiagnosis
                onNavigateToExpert={() => handleNavigate('/expert')}
                onNavigate={handleNavigate}
              />
            )}

            {currentPath === '/weather' && <WeatherView />}

            {currentPath === '/spray-advisory' && <SprayAdvisory />}

            {currentPath === '/my-crops' && (
              <MyCropsView
                onNavigateToDiagnosis={() => handleNavigate('/diagnosis')}
              />
            )}

            {currentPath === '/farm' && <FarmManagementView />}

            {currentPath === '/history' && (
              <AdvisoryHistoryView onNavigate={handleNavigate} />
            )}

            {currentPath === '/expert' && <ExpertConsultationView />}

            {currentPath === '/profile' && <ProfileSettingsView />}

            {currentPath === '/admin' && <AdminDashboardView />}
          </AppLayout>
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
