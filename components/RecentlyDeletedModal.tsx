import React, { useMemo } from 'react';
import { Project, User } from '../types';
import { hasPermission } from '../utils/permissions';
import { XIcon } from './icons/XIcon';
import { RestoreIcon } from './icons/RestoreIcon';
import { TrashIcon } from './icons/TrashIcon';

type ItemType = 'project' | 'material' | 'entry' | 'delivery';
interface DeletedItem {
  type: ItemType;
  name: string;
  deletedAt: Date;
  daysRemaining: number;
  parentName: string;
  ids: {
    projectId: string;
    materialId?: string;
    itemId?: string;
  };
}

interface RecentlyDeletedModalProps {
  projects: Project[];
  currentUser: User;
  onClose: () => void;
  onRestoreItem: (itemType: ItemType, ids: DeletedItem['ids']) => void;
  onPermanentlyDeleteItem: (itemType: ItemType, ids: DeletedItem['ids']) => void;
  t: any;
}

const RecentlyDeletedModal: React.FC<RecentlyDeletedModalProps> = ({ projects, currentUser, onClose, onRestoreItem, onPermanentlyDeleteItem, t }) => {

  const deletedItems = useMemo(() => {
    const items: DeletedItem[] = [];
    const now = new Date().getTime();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    projects.forEach(p => {
      // Check for deleted projects
      if (p.isDeleted && p.deletedAt) {
        if (!hasPermission(currentUser, p, 'deleteDeliveries')) return; // Simple permission check, admin will pass
        const deletedTime = p.deletedAt.getTime();
        items.push({
          type: 'project',
          name: p.name,
          deletedAt: p.deletedAt,
          daysRemaining: Math.ceil((deletedTime + thirtyDaysMs - now) / (1000 * 60 * 60 * 24)),
          parentName: '',
          ids: { projectId: p.id },
        });
      }

      // Check for deleted materials within visible projects
      if (!p.isDeleted) {
        p.materials.forEach(m => {
          if (m.isDeleted && m.deletedAt) {
             if (!hasPermission(currentUser, p, 'deleteMaterials')) return;
            const deletedTime = m.deletedAt.getTime();
            items.push({
              type: 'material',
              name: m.name,
              deletedAt: m.deletedAt,
              daysRemaining: Math.ceil((deletedTime + thirtyDaysMs - now) / (1000 * 60 * 60 * 24)),
              parentName: p.name,
              ids: { projectId: p.id, materialId: m.id, itemId: m.id },
            });
          }

          // Check for deleted entries/deliveries within visible materials
          if (!m.isDeleted) {
            m.entries.forEach(e => {
              if (e.isDeleted && e.deletedAt) {
                 if (!hasPermission(currentUser, p, 'deleteEntries')) return;
                const deletedTime = e.deletedAt.getTime();
                items.push({
                  type: 'entry',
                  name: `${t.itemTypeEntry} (${e.quantity} ${m.unit})`,
                  deletedAt: e.deletedAt,
                  daysRemaining: Math.ceil((deletedTime + thirtyDaysMs - now) / (1000 * 60 * 60 * 24)),
                  parentName: `${p.name} / ${m.name}`,
                  ids: { projectId: p.id, materialId: m.id, itemId: e.id },
                });
              }
            });
            m.deliveries.forEach(d => {
              if (d.isDeleted && d.deletedAt) {
                 if (!hasPermission(currentUser, p, 'deleteDeliveries')) return;
                const deletedTime = d.deletedAt.getTime();
                items.push({
                  type: 'delivery',
                  name: `${t.itemTypeDelivery} (${d.quantity} ${m.unit})`,
                  deletedAt: d.deletedAt,
                  daysRemaining: Math.ceil((deletedTime + thirtyDaysMs - now) / (1000 * 60 * 60 * 24)),
                  parentName: `${p.name} / ${m.name}`,
                  ids: { projectId: p.id, materialId: m.id, itemId: d.id },
                });
              }
            });
          }
        });
      }
    });

    return items.sort((a, b) => b.deletedAt.getTime() - a.deletedAt.getTime());
  }, [projects, currentUser]);
  
  const dateFormatter = useMemo(() => new Intl.DateTimeFormat(t.locale, { dateStyle: 'medium' }), [t.locale]);

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-slate-800 border border-slate-700 rounded-2xl shadow-xl w-full max-w-4xl p-6 relative flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex-shrink-0 pb-4 border-b border-slate-700">
           <div className="absolute top-4 ltr:right-4 rtl:left-4 group">
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors" aria-label={t.close}><XIcon className="w-6 h-6" /></button>
          </div>
          <h2 className="text-2xl font-bold text-cyan-400">{t.recentlyDeleted}</h2>
          <p className="text-sm text-slate-400 mt-1">{t.recentlyDeletedInfo}</p>
        </header>

        <main className="flex-grow overflow-y-auto mt-4 pr-2">
          {deletedItems.length === 0 ? (
            <div className="flex justify-center items-center h-full">
              <p className="text-slate-500">{t.noRecentlyDeletedItems}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {deletedItems.map((item) => (
                <div key={`${item.type}-${item.ids.itemId || item.ids.materialId || item.ids.projectId}`} className="bg-slate-900/50 p-3 rounded-lg flex items-center justify-between gap-4">
                  <div className="flex-grow">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full ${
                        item.type === 'project' ? 'bg-red-500/20 text-red-300' :
                        item.type === 'material' ? 'bg-cyan-500/20 text-cyan-300' :
                        'bg-slate-500/20 text-slate-300'
                      }`}>{t[`itemType${item.type.charAt(0).toUpperCase() + item.type.slice(1)}`]}</span>
                      <h3 className="font-semibold text-slate-200">{item.name}</h3>
                    </div>
                    {item.parentName && <p className="text-xs text-slate-500 mt-1 ltr:pl-2 rtl:pr-2 border-l-2 rtl:border-r-2 rtl:border-l-0 border-slate-700">{item.parentName}</p>}
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className={`text-sm font-semibold ${item.daysRemaining < 7 ? 'text-red-400' : 'text-yellow-400'}`}>{t.daysRemaining.replace('{days}', item.daysRemaining)}</p>
                    <p className="text-xs text-slate-500">{t.deletedOn.replace('{date}', dateFormatter.format(item.deletedAt))}</p>
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-2">
                    <button 
                      onClick={() => onRestoreItem(item.type, item.ids)} 
                      className="flex items-center gap-1.5 p-2 bg-green-600/20 hover:bg-green-600/40 text-green-300 rounded-md transition-colors"
                      aria-label={t.restore}
                    >
                      <RestoreIcon className="w-4 h-4" />
                      <span className="hidden sm:inline text-sm font-semibold">{t.restore}</span>
                    </button>
                    <button 
                      onClick={() => onPermanentlyDeleteItem(item.type, item.ids)} 
                      className="flex items-center gap-1.5 p-2 bg-red-600/20 hover:bg-red-600/40 text-red-300 rounded-md transition-colors"
                      aria-label={t.deletePermanently}
                    >
                      <TrashIcon className="w-4 h-4" />
                       <span className="hidden sm:inline text-sm font-semibold">{t.deletePermanently}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default RecentlyDeletedModal;
