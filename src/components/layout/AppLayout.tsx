import React, { useState } from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { VoiceInterfaceModal } from '../ui/VoiceInterfaceModal';
import { SourceDetailModal } from '../ui/SourceDetailModal';
import { RAGSource } from '../../types';

interface AppLayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
  onVoiceTranscript?: (transcript: string) => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentPath,
  onNavigate,
  children,
  onVoiceTranscript,
}) => {
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState<RAGSource | null>(null);

  const handleTranscriptCaptured = (text: string) => {
    if (onVoiceTranscript) {
      onVoiceTranscript(text);
    } else {
      // Navigate to assistant with prompt
      onNavigate('/assistant');
    }
  };

  const isLanding = currentPath === '/';
  const isAuth = currentPath === '/login' || currentPath === '/register';

  if (isLanding || isAuth) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col">
        <Navbar
          currentPath={currentPath}
          onNavigate={onNavigate}
          onOpenVoice={() => setIsVoiceOpen(true)}
        />
        <main className="flex-1">{children}</main>
        <VoiceInterfaceModal
          isOpen={isVoiceOpen}
          onClose={() => setIsVoiceOpen(false)}
          onTranscriptCaptured={handleTranscriptCaptured}
        />
        <SourceDetailModal
          source={selectedSource}
          onClose={() => setSelectedSource(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100/70 flex flex-col font-sans">
      <Navbar
        currentPath={currentPath}
        onNavigate={onNavigate}
        onOpenVoice={() => setIsVoiceOpen(true)}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar currentPath={currentPath} onNavigate={onNavigate} />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 overflow-y-auto">
          {children}
        </main>
      </div>

      <MobileBottomNav
        currentPath={currentPath}
        onNavigate={onNavigate}
        onOpenVoice={() => setIsVoiceOpen(true)}
      />

      <VoiceInterfaceModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onTranscriptCaptured={handleTranscriptCaptured}
      />

      <SourceDetailModal
        source={selectedSource}
        onClose={() => setSelectedSource(null)}
      />
    </div>
  );
};
