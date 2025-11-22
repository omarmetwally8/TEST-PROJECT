import React from 'react';
import { User } from '../types';
import { Language } from '../App';
import { TrashIcon } from './icons/TrashIcon';

interface AppHeaderProps {
  currentUser: User;
  onLogout: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  onOpenRecentlyDeleted: () => void;
  t: any;
}

const AppHeader: React.FC<AppHeaderProps> = ({ currentUser, onLogout, language, setLanguage, onOpenRecentlyDeleted, t }) => {
  return (
    <header className="fixed top-0 left-0 right-0 bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 z-30 h-20 flex items-center px-4 sm:px-6 lg:px-8">
      <div className="w-full flex justify-between items-center">
        <div className="text-sm">
            <span className="text-slate-400">{t.loggedInAs}:</span>
            <strong className="font-semibold text-white ml-2">{currentUser.name}</strong>
            <span className="text-slate-500 text-xs ml-1">({currentUser.role})</span>
        </div>
        <div className="flex items-center gap-4">
             <div className="flex items-center gap-2">
                {(['en', 'tr', 'ar'] as Language[]).map(lang => (
                <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-3 py-1 rounded-md text-sm font-semibold transition-colors ${language === lang ? 'bg-cyan-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
                >
                    {lang.toUpperCase()}
                </button>
                ))}
            </div>
            <div className="relative group">
              <button 
                  onClick={onOpenRecentlyDeleted} 
                  className="p-2 text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-600/80 rounded-full transition-colors"
                  aria-label={t.recentlyDeleted}
              >
                  <TrashIcon className="w-5 h-5"/>
              </button>
              <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">
                {t.recentlyDeleted}
              </span>
            </div>
            <button 
                onClick={onLogout} 
                className="px-4 py-2 bg-red-600/50 hover:bg-red-600 text-white text-sm font-semibold rounded-md transition-colors"
            >
                {t.logout}
            </button>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;