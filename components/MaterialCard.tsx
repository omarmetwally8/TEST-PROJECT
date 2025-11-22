import React, { useMemo } from 'react';
import { Material, Entry, Delivery, Permission } from '../types';
import ProgressBar from './ProgressBar';
import { PlusIcon } from './icons/PlusIcon';
import { EditIcon } from './icons/EditIcon';
import { HistoryIcon } from './icons/HistoryIcon';
import { WarningIcon } from './icons/WarningIcon';
import { TrashIcon } from './icons/TrashIcon';
import { TruckIcon } from './icons/TruckIcon';


interface MaterialCardProps {
  material: Material;
  onOpenAddModal: () => void;
  onOpenLogDeliveryModal: () => void;
  onEditEntry: (materialId: string, entry: Entry) => void;
  onEditMaterial: (material: Material) => void;
  onEditDelivery: (materialId: string, delivery: Delivery) => void;
  onDeleteEntry: (materialId: string, entryId: string) => void;
  onDeleteDelivery: (materialId: string, deliveryId: string) => void;
  onDeleteMaterial: (materialId: string, materialName: string) => void;
  t: any;
  language: string;
  exchangeRate: number;
  permissions: Permission[];
}

const MaterialCard: React.FC<MaterialCardProps> = ({ material, onOpenAddModal, onOpenLogDeliveryModal, onEditEntry, onEditMaterial, onEditDelivery, onDeleteEntry, onDeleteDelivery, onDeleteMaterial, t, language, exchangeRate, permissions }) => {

  const can = (p: Permission) => permissions.includes(p);

  const materialStats = useMemo(() => {
    const activeEntries = material.entries.filter(e => !e.isDeleted);
    const activeDeliveries = material.deliveries.filter(d => !d.isDeleted);
    
    // Quantity stats
    const consumed = activeEntries.reduce((sum, entry) => sum + entry.quantity, 0);
    const remaining = material.totalQuantity - consumed;
    const percentage = material.totalQuantity > 0 ? (consumed / material.totalQuantity) * 100 : 0;

    // Inventory stats
    const totalDelivered = activeDeliveries.reduce((sum, d) => sum + d.quantity, 0);
    const onSiteStock = totalDelivered - consumed;

    // Financial stats
    const plannedUnitCostTRY = material.currency === 'TRY'
      ? material.unitCost
      : material.unitCost * exchangeRate;
    const plannedUnitCostUSD = material.currency === 'USD'
      ? material.unitCost
      : material.unitCost / exchangeRate;
      
    const plannedCostTRY = material.totalQuantity * plannedUnitCostTRY;
    const plannedCostUSD = plannedCostTRY / exchangeRate;

    const actualCostTRY = activeEntries.reduce((sum, entry) => {
      const costInTRY = entry.currency === 'TRY'
        ? entry.unitCost
        : entry.unitCost * entry.exchangeRateApplied;
      return sum + (entry.quantity * costInTRY);
    }, 0);
    const actualCostUSD = actualCostTRY / exchangeRate;

    const remainingCostTRY = plannedCostTRY - actualCostTRY;
    const remainingCostUSD = remainingCostTRY / exchangeRate;

    return {
      consumed,
      remaining,
      percentage,
      totalDelivered,
      onSiteStock,
      plannedUnitCostTRY,
      plannedUnitCostUSD,
      plannedCostTRY,
      plannedCostUSD,
      actualCostTRY,
      actualCostUSD,
      remainingCostTRY,
      remainingCostUSD,
    };
  }, [material, exchangeRate]);

  const isWarning = materialStats.percentage >= 90;
  
  const activeEntries = material.entries.filter(e => !e.isDeleted);
  const activeDeliveries = material.deliveries.filter(d => !d.isDeleted);

  const numberFormatter = useMemo(() => new Intl.NumberFormat(language, { maximumFractionDigits: 0 }), [language]);
  const usdFormatter = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);
  const tryFormatter = useMemo(() => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }), []);
  const dateTimeFormatter = useMemo(() => new Intl.DateTimeFormat(language, { dateStyle: 'short', timeStyle: 'short' }), [language]);

  return (
    <div className={`bg-slate-800/50 backdrop-blur-sm border rounded-2xl shadow-lg p-4 sm:p-6 flex flex-col h-full transition-colors duration-300 ${isWarning ? 'border-orange-500 hover:border-red-500' : 'border-slate-700 hover:border-cyan-500'}`}>
      <div className="flex-grow">
        <div className="flex justify-between items-center mb-1">
           <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-cyan-400">{material.name}</h2>
              {material.history && material.history.length > 0 && (
                 <div className="relative group">
                    <HistoryIcon className="w-5 h-5 text-slate-400 cursor-pointer" />
                     <div className="absolute bottom-full mb-2 ltr:-right-4 rtl:-left-4 w-64 bg-slate-900 border border-slate-600 rounded-lg p-3 text-xs text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg"><h4 className="font-bold mb-2 text-slate-100 border-b border-slate-700 pb-1">{t.changeLog}</h4><ul className="space-y-2 mt-2">{[...material.history].reverse().slice(0, 3).map((log, i) => (<li key={i} className="leading-snug"><p><strong>{log.user}:</strong> {numberFormatter.format(log.previousQuantity)} &rarr; {numberFormatter.format(log.newQuantity)}</p><p className="text-slate-400 italic">"{log.reason}"</p><p className="text-slate-500 text-right text-[10px]">{dateTimeFormatter.format(log.timestamp)}</p></li>))}</ul></div>
                </div>
              )}
              {can('editMaterials') && (
                <div className="relative group">
                  <button onClick={() => onEditMaterial(material)} className="text-slate-400 hover:text-cyan-400 transition-colors" aria-label={t.editMaterial}>
                      <EditIcon className="w-5 h-5" />
                  </button>
                  <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">{t.editMaterial}</span>
                </div>
              )}
              {can('deleteMaterials') && (
                <div className="relative group">
                  <button onClick={() => onDeleteMaterial(material.id, material.name)} className="text-slate-400 hover:text-red-400 transition-colors" aria-label={t.deleteMaterial}>
                      <TrashIcon className="w-5 h-5" />
                  </button>
                  <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">{t.deleteMaterial}</span>
                </div>
              )}
          </div>
          {isWarning && (
            <div className="flex items-center gap-1.5 text-yellow-300 bg-yellow-400/10 px-2 py-1 rounded-full text-xs font-semibold">
              <WarningIcon className="w-4 h-4" />
              <span>{t.over90PercentUsed}</span>
            </div>
          )}
        </div>
        {material.description && <p className="text-xs text-slate-400 mb-3 italic">{material.description}</p>}
        <p className="text-sm text-slate-400 mb-4">{t.unit}: {material.unit}</p>

        <div className="my-4">
          <div className="flex justify-between items-end mb-1 text-slate-300">
            <span className="font-medium">{t.progress}</span>
            <span className="text-sm font-mono">{numberFormatter.format(materialStats.consumed)} / {numberFormatter.format(material.totalQuantity)}</span>
          </div>
          <ProgressBar percentage={materialStats.percentage} warning={isWarning} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-center my-6">
          <div className="bg-slate-700/50 p-3 rounded-lg">
            <p className="text-xs text-slate-400 uppercase">{t.consumed}</p>
            <p className="text-xl font-semibold text-green-400">
              {numberFormatter.format(materialStats.consumed)}
              <span className="text-sm font-normal text-slate-400 ml-1">({numberFormatter.format(materialStats.percentage)}%)</span>
            </p>
          </div>
          <div className="bg-slate-700/50 p-3 rounded-lg">
            <p className="text-xs text-slate-400 uppercase">{t.remaining}</p>
            <p className="text-xl font-semibold text-yellow-400">
              {numberFormatter.format(materialStats.remaining)}
              <span className="text-sm font-normal text-slate-400 ml-1">({numberFormatter.format(100 - materialStats.percentage)}%)</span>
            </p>
          </div>
        </div>

        <div className="my-6">
          <h3 className="text-slate-300 font-semibold mb-2">{t.financialOverview}</h3>
          <div className="space-y-2 text-sm bg-slate-700/30 p-3 rounded-lg">
            <div className="flex justify-between">
              <span className="text-slate-400">{t.unitCost} ({t.default}):</span>
              <span className="font-mono">{tryFormatter.format(materialStats.plannedUnitCostTRY)} / {usdFormatter.format(materialStats.plannedUnitCostUSD)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.plannedCost}:</span>
              <span className="font-mono">{tryFormatter.format(materialStats.plannedCostTRY)} / {usdFormatter.format(materialStats.plannedCostUSD)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.actualCost}:</span>
              <span className="font-mono text-green-400">{tryFormatter.format(materialStats.actualCostTRY)} / {usdFormatter.format(materialStats.actualCostUSD)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.remainingCost}:</span>
              <span className={`font-mono ${materialStats.remainingCostTRY < 0 ? 'text-red-400' : 'text-yellow-400'}`}>{tryFormatter.format(materialStats.remainingCostTRY)} / {usdFormatter.format(materialStats.remainingCostUSD)}</span>
            </div>
          </div>
        </div>
        
        {['concrete', 'steel'].includes(material.id) && (
          <div className="my-6">
            <h3 className="text-slate-300 font-semibold mb-2">{t.siteInventory}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-center">
              <div className="bg-slate-700/50 p-3 rounded-lg">
                <p className="text-xs text-slate-400 uppercase">{t.onSiteStock}</p>
                <p className="text-xl font-semibold text-lime-400">{numberFormatter.format(materialStats.onSiteStock)}</p>
              </div>
              <div className="bg-slate-700/50 p-3 rounded-lg">
                <p className="text-xs text-slate-400 uppercase">{t.consumed}</p>
                <p className="text-xl font-semibold text-sky-400">{numberFormatter.format(materialStats.consumed)}</p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-4 flex flex-col space-y-2">
        {material.id !== 'labor' && can('addDeliveries') && (
          <button onClick={onOpenLogDeliveryModal} className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold p-3 rounded-md transition-colors">
              <TruckIcon className="w-5 h-5" />
              {t.logDelivery}
          </button>
        )}
        {can('addEntries') && (
          <button onClick={onOpenAddModal} className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold p-3 rounded-md transition-colors">
            <PlusIcon className="w-5 h-5" />
            {t.addEntry}
          </button>
        )}
      </div>

      <div className="mt-6">
        <h3 className="text-slate-300 font-semibold mb-2">{t.recentEntries}</h3>
        <div className="max-h-32 overflow-y-auto pr-2">
          {activeEntries.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">{t.noEntries}</p>
          ) : (
            <ul className="space-y-2">
              {[...activeEntries].reverse().slice(0, 5).map(entry => (
                <li key={entry.id} className="text-sm flex justify-between items-center bg-slate-700/30 p-2 rounded-md">
                   <div><span className="font-mono text-slate-300">{numberFormatter.format(entry.quantity)} {material.unit}</span><span className="text-xs text-slate-500 mx-2">{entry.deliveryDate.toLocaleDateString(language)}</span></div>
                  <div className="flex items-center gap-3">
                    {entry.history && entry.history.length > 0 && (
                       <div className="relative group">
                          <HistoryIcon className="w-4 h-4 text-slate-400 cursor-pointer" />
                          <div className="absolute bottom-full mb-2 ltr:-right-4 rtl:-left-4 w-64 bg-slate-900 border border-slate-600 rounded-lg p-3 text-xs text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg"><h4 className="font-bold mb-2 text-slate-100 border-b border-slate-700 pb-1">{t.changeLog}</h4><ul className="space-y-2 mt-2">{[...entry.history].reverse().slice(0, 3).map((log, i) => (<li key={i} className="leading-snug"><p><strong>{log.user}:</strong> {numberFormatter.format(log.previousQuantity)} &rarr; {numberFormatter.format(log.newQuantity)}</p><p className="text-slate-400 italic">"{log.reason}"</p><p className="text-slate-500 text-right text-[10px]">{dateTimeFormatter.format(log.timestamp)}</p></li>))}</ul></div>
                      </div>
                    )}
                    {can('addEntries') && (
                      <div className="relative group">
                        <button onClick={() => onEditEntry(material.id, entry)} className="text-slate-400 hover:text-cyan-400 transition-colors" aria-label={t.editEntry}><EditIcon className="w-4 h-4" /></button>
                        <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">{t.editEntry}</span>
                      </div>
                    )}
                    {can('deleteEntries') && (
                      <div className="relative group">
                        <button onClick={() => onDeleteEntry(material.id, entry.id)} className="text-slate-400 hover:text-red-400 transition-colors" aria-label={t.deleteEntry}><TrashIcon className="w-4 h-4" /></button>
                        <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">{t.deleteEntry}</span>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
       {material.id !== 'labor' && (
        <div className="mt-6">
            <h3 className="text-slate-300 font-semibold mb-2">{t.recentDeliveries}</h3>
            <div className="max-h-32 overflow-y-auto pr-2">
            {activeDeliveries.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">{t.noDeliveries}</p>
            ) : (
                <ul className="space-y-2">
                {[...activeDeliveries].reverse().slice(0, 5).map(delivery => (
                    <li key={delivery.id} className="text-sm flex justify-between items-center bg-slate-700/30 p-2 rounded-md">
                        <div>
                            <span className="font-mono text-slate-300">{numberFormatter.format(delivery.quantity)} {material.unit}</span>
                            <span className="text-xs text-slate-500 mx-2">{delivery.deliveryDate.toLocaleDateString(language)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            {delivery.history && delivery.history.length > 0 && (
                                <div className="relative group">
                                    <HistoryIcon className="w-4 h-4 text-slate-400 cursor-pointer" />
                                     <div className="absolute bottom-full mb-2 ltr:-right-4 rtl:-left-4 w-64 bg-slate-900 border border-slate-600 rounded-lg p-3 text-xs text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg"><h4 className="font-bold mb-2 text-slate-100 border-b border-slate-700 pb-1">{t.changeLog}</h4><ul className="space-y-2 mt-2">{[...delivery.history].reverse().slice(0, 3).map((log, i) => (<li key={i} className="leading-snug"><p><strong>{log.user}:</strong> {numberFormatter.format(log.previousQuantity)} &rarr; {numberFormatter.format(log.newQuantity)}</p><p className="text-slate-400 italic">"{log.reason}"</p><p className="text-slate-500 text-right text-[10px]">{dateTimeFormatter.format(log.timestamp)}</p></li>))}</ul></div>
                                </div>
                            )}
                            {can('editDeliveries') && (
                              <div className="relative group">
                                <button onClick={() => onEditDelivery(material.id, delivery)} className="text-slate-400 hover:text-cyan-400 transition-colors" aria-label={t.editDelivery}><EditIcon className="w-4 h-4" /></button>
                                <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">{t.editDelivery}</span>
                              </div>
                            )}
                            {can('deleteDeliveries') && (
                              <div className="relative group">
                                <button onClick={() => onDeleteDelivery(material.id, delivery.id)} className="text-slate-400 hover:text-red-400 transition-colors" aria-label={t.deleteDelivery}><TrashIcon className="w-4 h-4" /></button>
                                <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">{t.deleteDelivery}</span>
                              </div>
                            )}
                        </div>
                    </li>
                ))}
                </ul>
            )}
            </div>
        </div>
       )}
    </div>
  );
};

export default MaterialCard;