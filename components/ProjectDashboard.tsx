
import React, { useState, useMemo } from 'react';
import { Project, User } from '../types';
import { Language } from '../App';
import { PlusIcon } from './icons/PlusIcon';
import { ArchiveIcon } from './icons/ArchiveIcon';
import { UnarchiveIcon } from './icons/UnarchiveIcon';
import { RefreshIcon } from './icons/RefreshIcon';
import ProjectCard from './ProjectCard';

interface ProjectDashboardProps {
  projects: Project[];
  onSelectProject: (projectId: string) => void;
  onAddProject: () => void;
  onDeleteProject: (projectId: string) => void;
  onToggleArchive: (projectId: string) => void;
  language: Language;
  t: any;
  exchangeRate: number;
  rateStatus: 'idle' | 'loading' | 'success' | 'error';
  lastUpdated: Date | null;
  rateDate: string | null;
  fetchExchangeRate: () => void;
  currentUser: User;
}

const ProjectDashboard: React.FC<ProjectDashboardProps> = ({ projects, onSelectProject, onAddProject, onDeleteProject, onToggleArchive, language, t, exchangeRate, rateStatus, lastUpdated, rateDate, fetchExchangeRate, currentUser }) => {
  const [showArchived, setShowArchived] = useState(false);
  const [rateJustUpdated, setRateJustUpdated] = useState(false);

  const userVisibleProjects = useMemo(() => {
    return projects.filter(p => {
      if (p.isDeleted) return false;
      if (currentUser.role === 'admin') return true;
      return p.users && p.users[currentUser.id];
    });
  }, [projects, currentUser]);

  const filteredProjects = userVisibleProjects.filter(p => (p.isArchived || false) === showArchived);
  
  const numberFormatter = useMemo(() => new Intl.NumberFormat(language, { maximumFractionDigits: 0 }), [language]);
  const timeFormatter = useMemo(() => new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit', hour12: false }), [language]);
  const dateFormatter = useMemo(() => new Intl.DateTimeFormat(language, { year: 'numeric', month: 'short', day: 'numeric' }), [language]);
  
  const isAdmin = currentUser.role === 'admin';
  
  const handleFetchRate = () => {
    fetchExchangeRate();
    setRateJustUpdated(true);
    setTimeout(() => setRateJustUpdated(false), 1000);
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-end items-center gap-3 mb-6 p-2 bg-slate-800/50 rounded-lg border border-slate-700 sticky top-24 z-20">
        <div className="text-sm text-right">
            {rateStatus === 'loading' && <p className="animate-pulse">{t.fetchingRate}</p>}
            {rateStatus === 'error' && <p className="text-red-400">{t.rateFetchError}</p>}
            {(rateStatus === 'success' || rateStatus === 'idle') && (
                <div>
                    <p className="font-semibold text-white">1 USD = <span className={`font-mono transition-all duration-500 ${rateJustUpdated ? 'text-green-300 scale-110' : 'text-cyan-400'}`}>{exchangeRate.toFixed(4)}</span> TRY</p>
                    {rateDate && lastUpdated && <p className="text-xs text-slate-500">{t.rateInfo.replace('{date}', dateFormatter.format(new Date(rateDate))).replace('{time}', timeFormatter.format(lastUpdated))}</p>}
                </div>
            )}
        </div>
        <div className="relative group">
          <button
            onClick={handleFetchRate}
            disabled={rateStatus === 'loading'}
            className="p-2 bg-slate-700 rounded-full hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label={t.refresh}
          >
            <RefreshIcon className={`w-5 h-5 ${rateStatus === 'loading' ? 'animate-spin' : ''}`} />
          </button>
          <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">
              {t.refresh}
          </span>
        </div>
      </div>
          
      <header className="mb-8">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
            {showArchived ? t.archivedProjects : t.activeProjects}
          </h1>
          <p className="mt-2 text-lg text-slate-400">
            {t.selectProject}
          </p>
          <div className="mt-6 flex flex-wrap justify-center items-center gap-4">
            {isAdmin && (
              <button
                onClick={onAddProject}
                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-lg shadow-green-600/20"
              >
                <PlusIcon className="w-5 h-5" />
                {t.addNewProject}
              </button>
            )}
            <button
              onClick={() => setShowArchived(!showArchived)}
              className="inline-flex items-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              {showArchived ? <UnarchiveIcon className="w-5 h-5" /> : <ArchiveIcon className="w-5 h-5" />}
              {showArchived ? t.showActiveProjects : t.showArchivedProjects}
            </button>
          </div>
        </div>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map(project => (
          <ProjectCard
            key={project.id}
            project={project}
            onSelectProject={onSelectProject}
            onDeleteProject={onDeleteProject}
            onToggleArchive={onToggleArchive}
            t={t}
            exchangeRate={exchangeRate}
            currentUser={currentUser}
            numberFormatter={numberFormatter}
          />
        ))}
      </main>

      <footer className="text-center mt-12 text-slate-500 text-sm">
        <p>{t.designedFor}</p>
      </footer>
    </div>
  );
};

export default ProjectDashboard;