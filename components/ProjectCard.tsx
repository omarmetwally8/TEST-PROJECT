import React, { useMemo } from 'react';
import { Project, User } from '../types';
import ProgressBar from './ProgressBar';
import { TrashIcon } from './icons/TrashIcon';
import { ArchiveIcon } from './icons/ArchiveIcon';
import { UnarchiveIcon } from './icons/UnarchiveIcon';

interface ProjectCardProps {
  project: Project;
  onSelectProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onToggleArchive: (projectId: string) => void;
  t: any;
  exchangeRate: number;
  currentUser: User;
  numberFormatter: Intl.NumberFormat;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelectProject, onDeleteProject, onToggleArchive, t, exchangeRate, currentUser, numberFormatter }) => {
  const isAdmin = currentUser.role === 'admin';

  const projectStats = useMemo(() => {
    if (!project.materials || project.materials.length === 0) {
      return { overallPercentage: 0 };
    }

    const totalPlannedCost = project.materials.reduce((sum, material) => {
      const plannedUnitCostTRY = material.currency === 'TRY'
        ? material.unitCost
        : material.unitCost * exchangeRate;
      return sum + (material.totalQuantity * plannedUnitCostTRY);
    }, 0);

    const totalActualCost = project.materials.reduce((sum, material) => {
      const materialActualCost = material.entries.reduce((entrySum, entry) => {
        const costInTRY = entry.currency === 'TRY'
          ? entry.unitCost
          : entry.unitCost * entry.exchangeRateApplied;
        return entrySum + (entry.quantity * costInTRY);
      }, 0);
      return sum + materialActualCost;
    }, 0);
    
    const overallPercentage = totalPlannedCost > 0 ? (totalActualCost / totalPlannedCost) * 100 : 0;
    
    return {
      overallPercentage,
    };
  }, [project, exchangeRate]);

  return (
    <div className={`relative bg-slate-800/50 border border-slate-700 rounded-2xl p-6 flex flex-col justify-between ${project.isArchived ? 'opacity-70 hover:opacity-100' : 'hover:border-cyan-500'} transition-all duration-300`}>
      {isAdmin && (
        <div className="absolute top-4 ltr:right-4 rtl:left-4 flex items-center gap-1">
          <div className="relative group">
            <button
              onClick={() => onToggleArchive(project.id)}
              className={`p-2 rounded-full text-slate-400 ${project.isArchived ? 'hover:bg-green-900/50 hover:text-green-400' : 'hover:bg-yellow-900/50 hover:text-yellow-400'} transition-colors`}
              aria-label={project.isArchived ? t.unarchiveProject : t.archiveProject}
            >
              {project.isArchived ? <UnarchiveIcon className="w-5 h-5" /> : <ArchiveIcon className="w-5 h-5" />}
            </button>
            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">
              {project.isArchived ? t.unarchiveProject : t.archiveProject}
            </span>
          </div>
          <div className="relative group">
            <button
              onClick={() => onDeleteProject(project.id)}
              className="p-2 rounded-full text-slate-400 hover:bg-red-900/50 hover:text-red-400 transition-colors"
              aria-label={t.deleteProject}
            >
              <TrashIcon className="w-5 h-5" />
            </button>
            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">
              {t.deleteProject}
            </span>
          </div>
        </div>
      )}
      <div>
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">{project.name}</h2>
        <p className="text-slate-400 text-sm mb-4 min-h-[40px]">{project.description}</p>
      </div>
      
      <div>
        <div className="w-full">
            <div className="flex justify-between items-center mb-1 text-xs text-slate-400">
                <span>{t.overallProgress}</span>
                <span>{numberFormatter.format(projectStats.overallPercentage)}%</span>
            </div>
            <ProgressBar percentage={projectStats.overallPercentage} />
        </div>
        <button
          onClick={() => onSelectProject(project.id)}
          className="w-full mt-4 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
        >
          {t.openProject}
        </button>
      </div>
    </div>
  );
};

export default ProjectCard;