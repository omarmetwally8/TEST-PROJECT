import React, { useState, useMemo } from 'react';
import { Material } from '../types';
import { XIcon } from './icons/XIcon';
import { PrintIcon } from './icons/PrintIcon';
import ProgressBar from './ProgressBar';

type ReportType = 'summary' | 'detailed';

interface ReportModalProps {
  materials: Material[];
  onClose: () => void;
  t: any;
  language: string;
  exchangeRate: number;
}

const ReportModal: React.FC<ReportModalProps> = ({ materials, onClose, t, language, exchangeRate }) => {
  const [reportType, setReportType] = useState<ReportType>('summary');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const numberFormatter = useMemo(() => new Intl.NumberFormat(language, { maximumFractionDigits: 0 }), [language]);
  const usdFormatter = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);
  const tryFormatter = useMemo(() => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }), []);
  const dateFormatter = useMemo(() => new Intl.DateTimeFormat(language, { dateStyle: 'medium' }), [language]);
  const dateTimeFormatter = useMemo(() => new Intl.DateTimeFormat(language, { dateStyle: 'short', timeStyle: 'short' }), [language]);
  
  const filteredMaterials = useMemo(() => {
    const start = startDate ? new Date(startDate) : null;
    if (start) start.setHours(0, 0, 0, 0);
    const end = endDate ? new Date(endDate) : null;
    if (end) end.setHours(23, 59, 59, 999);
    
    // First, filter out deleted materials
    const visibleMaterials = materials.filter(m => !m.isDeleted);

    return visibleMaterials.map(material => ({
      ...material,
      // Then, filter entries/deliveries for date range AND deletion status
      entries: material.entries.filter(entry => {
        if (entry.isDeleted) return false;
        const entryDate = entry.deliveryDate;
        if (start && entryDate < start) return false;
        if (end && entryDate > end) return false;
        return true;
      }),
      deliveries: material.deliveries.filter(delivery => {
        if (delivery.isDeleted) return false;
        const deliveryDate = delivery.deliveryDate;
        if (start && deliveryDate < start) return false;
        if (end && deliveryDate > end) return false;
        return true;
      }),
    }));
  }, [materials, startDate, endDate]);

  const handleClearFilter = () => {
    setStartDate('');
    setEndDate('');
  };

  const handlePrint = () => {
    window.print();
  };
  
  return (
    <div 
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 p-4 sm:p-6 lg:p-8 flex justify-center items-center"
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-5xl h-full flex flex-col printable-area">
          <header className="flex-shrink-0 p-6 border-b border-slate-600 no-print">
            <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-cyan-400">{t.statusReport}</h1>
                  <p className="text-sm text-slate-400">{t.issueDate}: {new Date().toLocaleDateString(language)}</p>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={handlePrint} className="flex items-center gap-2 py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors">
                        <PrintIcon className="w-5 h-5"/>
                        {t.printOrSave}
                    </button>
                    <button onClick={onClose} className="p-2 rounded-full bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 hover:text-white transition-colors" aria-label={t.close}>
                        <XIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
             <div className="mt-6 flex flex-wrap justify-between items-end gap-4">
              <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">{t.reportType}</label>
                  <div className="flex gap-2 p-1 bg-slate-700/50 rounded-lg w-min">
                      <button onClick={() => setReportType('summary')} className={`px-4 py-1 text-sm rounded-md transition-colors ${reportType === 'summary' ? 'bg-cyan-500 text-white' : 'hover:bg-slate-600'}`}>{t.summary}</button>
                      <button onClick={() => setReportType('detailed')} className={`px-4 py-1 text-sm rounded-md transition-colors ${reportType === 'detailed' ? 'bg-cyan-500 text-white' : 'hover:bg-slate-600'}`}>{t.detailed}</button>
                  </div>
              </div>
               <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2 ltr:text-right rtl:text-left">{t.filterByDateRange}</label>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                      <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="bg-slate-900 border border-slate-600 rounded-md px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition text-sm"
                          aria-label={t.startDate}
                      />
                      <span className="text-slate-400">-</span>
                      <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          min={startDate}
                          className="bg-slate-900 border border-slate-600 rounded-md px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition text-sm"
                          aria-label={t.endDate}
                      />
                      {(startDate || endDate) && 
                        <button onClick={handleClearFilter} className="px-3 py-1.5 text-sm rounded-md bg-slate-600 hover:bg-slate-500 transition-colors">{t.clearFilter}</button>
                      }
                  </div>
              </div>
          </div>
          </header>

          <main className="flex-grow p-6 overflow-y-auto">
            <div className="print-header" style={{ display: 'none' }}>
              <h1>{t.appName}</h1>
              <h2>{t.statusReport}</h2>
              <p>
                {t.issueDate}: {new Date().toLocaleDateString(language)}
                {(startDate || endDate) && ` | ${t.filterByDateRange}: ${startDate || 'N/A'} - ${endDate || 'N/A'}`}
              </p>
              <hr />
            </div>
            <div className="space-y-8">
              {filteredMaterials.map(material => {
                const consumed = material.entries.reduce((sum, entry) => sum + entry.quantity, 0);
                const remaining = material.totalQuantity - consumed;
                const percentage = material.totalQuantity > 0 ? (consumed / material.totalQuantity) * 100 : 0;
                
                const plannedUnitCostInTRY = material.currency === 'TRY' ? material.unitCost : material.unitCost * exchangeRate;
                const plannedCost = material.totalQuantity * plannedUnitCostInTRY;
                
                const actualCost = material.entries.reduce((sum, entry) => {
                    const costInTRY = entry.currency === 'TRY'
                        ? entry.unitCost
                        : entry.unitCost * entry.exchangeRateApplied;
                    return sum + (entry.quantity * costInTRY);
                }, 0);

                const remainingCost = plannedCost - actualCost;
                const totalDelivered = material.deliveries.reduce((sum, d) => sum + d.quantity, 0);
                const onSiteStock = totalDelivered - consumed;
                const noDeliveriesMessage = (startDate || endDate) ? t.noDeliveriesInRange : t.noDeliveries;
                const noEntriesMessage = (startDate || endDate) ? t.noEntriesInRange : t.noEntries;

                return (
                  <section key={material.id} className="p-4 bg-slate-700/30 rounded-lg">
                    <h2 className="text-2xl font-semibold text-slate-100 mb-4">{material.name}</h2>
                    
                    {reportType === 'summary' && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-center">
                            <div className="bg-slate-900/50 p-3 rounded-md"><p className="text-sm text-slate-400">{t.total}</p><p className="font-bold">{numberFormatter.format(material.totalQuantity)} {material.unit}</p></div>
                            <div className="bg-slate-900/50 p-3 rounded-md">
                                <p className="text-sm text-slate-400">{t.consumed}</p>
                                <p className="font-bold text-green-400">
                                    {numberFormatter.format(consumed)} {material.unit}
                                    <span className="font-normal text-slate-500 ml-1">({numberFormatter.format(percentage)}%)</span>
                                </p>
                            </div>
                            <div className="bg-slate-900/50 p-3 rounded-md">
                                <p className="text-sm text-slate-400">{t.remaining}</p>
                                <p className="font-bold text-yellow-400">
                                    {numberFormatter.format(remaining)} {material.unit}
                                    <span className="font-normal text-slate-500 ml-1">({numberFormatter.format(100 - percentage)}%)</span>
                                </p>
                            </div>
                        </div>
                        <ProgressBar percentage={percentage} warning={percentage >= 90} />
                        
                        {material.id !== 'labor' && (
                          <>
                            <h3 className="text-lg font-semibold mt-6 mb-2 text-slate-200">{t.siteInventory}</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 text-center">
                                <div className="bg-slate-900/50 p-3 rounded-md"><p className="text-sm text-slate-400">{t.totalDelivered}</p><p className="font-bold text-sky-400">{numberFormatter.format(totalDelivered)} {material.unit}</p></div>
                                <div className="bg-slate-900/50 p-3 rounded-md"><p className="text-sm text-slate-400">{t.onSiteStock}</p><p className="font-bold text-lime-400">{numberFormatter.format(onSiteStock)} {material.unit}</p></div>
                            </div>
                          </>
                        )}

                         <h3 className="text-lg font-semibold mt-6 mb-2 text-slate-200">{t.financialOverview}</h3>
                         <div className="space-y-1 text-sm bg-slate-900/50 p-3 rounded-md">
                            <div className="flex justify-between"><span className="text-slate-400">{t.plannedCost}:</span> <span className="font-mono">{tryFormatter.format(plannedCost)} / {usdFormatter.format(plannedCost / exchangeRate)}</span></div>
                            <div className="flex justify-between"><span className="text-slate-400">{t.actualCost}:</span> <span className="font-mono text-green-400">{tryFormatter.format(actualCost)} / {usdFormatter.format(actualCost / exchangeRate)}</span></div>
                             <div className="flex justify-between"><span className="text-slate-400">{t.remainingCost}:</span> <span className={`font-mono ${remainingCost < 0 ? 'text-red-400' : 'text-yellow-400'}`}>{tryFormatter.format(remainingCost)} / {usdFormatter.format(remainingCost / exchangeRate)}</span></div>
                         </div>
                      </>
                    )}

                    {reportType === 'detailed' && (
                      <>
                      {material.id !== 'labor' && (
                        <div>
                          <h3 className="text-lg font-semibold mt-6 mb-2 text-slate-200">{t.deliveriesLog}</h3>
                          <div className="overflow-x-auto">
                              <table className="w-full text-sm text-left">
                                  <thead className="bg-slate-700 text-xs text-slate-300 uppercase">
                                      <tr>
                                          <th className="px-4 py-2">{t.deliveryDate}</th>
                                          <th className="px-4 py-2">{t.quantity} ({material.unit})</th>
                                          <th className="px-4 py-2">{t.changeHistory}</th>
                                      </tr>
                                  </thead>
                                  <tbody>
                                      {material.deliveries.length > 0 ? [...material.deliveries].reverse().map(delivery => (
                                        <tr key={delivery.id} className="border-b border-slate-700 even:bg-slate-700/50">
                                            <td className="px-4 py-2">{dateFormatter.format(delivery.deliveryDate)}</td>
                                            <td className="px-4 py-2 font-mono">{numberFormatter.format(delivery.quantity)}</td>
                                            <td className="px-4 py-2 text-xs">
                                                {delivery.history && delivery.history.length > 0 ? (
                                                <ul className="space-y-1">
                                                    {[...delivery.history].reverse().slice(0, 1).map((log, i) => (<li key={i}><p>{t.byUserOnDate.replace('{user}', log.user).replace('{date}', dateTimeFormatter.format(log.timestamp))}</p><p className="italic text-slate-400">"{log.reason}"</p></li>))}
                                                    {delivery.history.length > 1 && <li className="text-slate-500">{t.andOtherChanges.replace('{count}', (delivery.history.length-1).toString())}</li>}
                                                </ul>
                                                ) : <span className="text-slate-500">{t.noChanges}</span>}
                                            </td>
                                        </tr>
                                      )) : (
                                          <tr><td colSpan={3} className="text-center py-4 text-slate-500">{noDeliveriesMessage}</td></tr>
                                      )}
                                  </tbody>
                              </table>
                          </div>
                        </div>
                      )}

                      <div>
                        <h3 className="text-lg font-semibold mt-6 mb-2 text-slate-200">{t.entriesLog}</h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-slate-700 text-xs text-slate-300 uppercase">
                              <tr>
                                <th className="px-4 py-2">{t.deliveryDate}</th>
                                <th className="px-4 py-2">{t.quantity} ({material.unit})</th>
                                <th className="px-4 py-2">{t.unitCost}</th>
                                <th className="px-4 py-2">{t.costTRY}</th>
                                <th className="px-4 py-2">{t.costUSD}</th>
                                <th className="px-4 py-2">{t.changeHistory}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {material.entries.length > 0 ? [...material.entries].reverse().map(entry => {
                                const entryCostInTRY = (entry.currency === 'TRY'
                                    ? entry.unitCost
                                    : entry.unitCost * entry.exchangeRateApplied) * entry.quantity;
                                return (
                                <tr key={entry.id} className="border-b border-slate-700 even:bg-slate-700/50">
                                  <td className="px-4 py-2">{dateFormatter.format(entry.deliveryDate)}</td>
                                  <td className="px-4 py-2 font-mono">{numberFormatter.format(entry.quantity)}</td>
                                  <td className="px-4 py-2 font-mono">{entry.currency === 'TRY' ? tryFormatter.format(entry.unitCost) : usdFormatter.format(entry.unitCost)}</td>
                                  <td className="px-4 py-2 font-mono">{tryFormatter.format(entryCostInTRY)}</td>
                                  <td className="px-4 py-2 font-mono">{usdFormatter.format(entryCostInTRY / exchangeRate)}</td>
                                  <td className="px-4 py-2 text-xs">
                                    {entry.history && entry.history.length > 0 ? (
                                      <ul className="space-y-1">
                                        {[...entry.history].reverse().slice(0, 1).map((log, i) => (<li key={i}><p>{t.byUserOnDate.replace('{user}', log.user).replace('{date}', dateTimeFormatter.format(log.timestamp))}</p><p className="italic text-slate-400">"{log.reason}"</p></li>))}
                                        {entry.history.length > 1 && <li className="text-slate-500">{t.andOtherChanges.replace('{count}', (entry.history.length-1).toString())}</li>}
                                      </ul>
                                    ) : <span className="text-slate-500">{t.noChanges}</span>}
                                  </td>
                                </tr>
                              )}) : (
                                  <tr><td colSpan={6} className="text-center py-4 text-slate-500">{noEntriesMessage}</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                      </>
                    )}
                  </section>
                )
              })}
            </div>
          </main>
      </div>
    </div>
  );
};

export default ReportModal;