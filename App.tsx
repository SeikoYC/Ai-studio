
import React, { useState } from 'react';
import Header from './components/Header';
import Chatbot from './components/Chatbot';
import ImageAnalyzer from './components/ImageAnalyzer';
import StoryGenerator from './components/StoryGenerator';
import { AppView } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.Chatbot);

  const renderView = () => {
    switch (activeView) {
      case AppView.ImageAnalyzer:
        return <ImageAnalyzer />;
      case AppView.StoryGenerator:
        return <StoryGenerator />;
      case AppView.Chatbot:
      default:
        return <Chatbot />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col font-sans">
      <Header activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-grow container mx-auto p-4 md:p-6 flex">
        {renderView()}
      </main>
       <footer className="text-center p-4 text-gray-500 text-sm">
        <p>Powered by Google Gemini</p>
      </footer>
    </div>
  );
};

export default App;
