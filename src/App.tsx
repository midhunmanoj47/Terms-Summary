import React, { useState } from 'react';
import { LandingPage } from '@/components/LandingPage';
import TermsApp from '@/components/TermsApp';

function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'app'>('landing');

  const handleStartAnalyzing = () => {
    setCurrentView('app');
  };

  const handleBackToLanding = () => {
    setCurrentView('landing');
  };

  if (currentView === 'landing') {
    return <LandingPage onStartAnalyzing={handleStartAnalyzing} />;
  }

  return <TermsApp onBackToLanding={handleBackToLanding} />;
}

export default App;