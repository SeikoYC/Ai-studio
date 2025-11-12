
import React from 'react';
import { AppView } from '../types';
import { ChatIcon, ScannerIcon, SparkIcon } from './icons';

interface HeaderProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
}

const Header: React.FC<HeaderProps> = ({ activeView, setActiveView }) => {
  const navItems = [
    { view: AppView.Chatbot, icon: ChatIcon, label: 'Chatbot' },
    { view: AppView.ImageAnalyzer, icon: ScannerIcon, label: 'Analyze Image' },
    { view: AppView.StoryGenerator, icon: SparkIcon, label: 'Story Generator' },
  ];

  return (
    <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-10">
      <nav className="container mx-auto px-4 py-3">
        <ul className="flex justify-center md:justify-start items-center space-x-2 md:space-x-4">
          {navItems.map((item) => {
            const isActive = activeView === item.view;
            return (
              <li key={item.view}>
                <button
                  onClick={() => setActiveView(item.view)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="h-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent"></div>
    </header>
  );
};

export default Header;
