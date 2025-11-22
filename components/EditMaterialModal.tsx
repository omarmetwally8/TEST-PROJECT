import React, { useState } from 'react';
import { Material } from '../types';
import { XIcon } from './icons/XIcon';

interface EditMaterialModalProps {
  material: Material;
  onClose: () => void;
  onSave: (updatedData: { name: string; description: string; unit: string; totalQuantity: number; unitCost: number; currency: 'TRY' | 'USD' }, user: string, reason: string) => void;
  t: any;
}

const EditMaterialModal: React.FC<EditMaterialModalProps> = ({ material, onClose, onSave, t }) => {
  const [name, setName] = useState(material.name);
  const [description, setDescription] = useState(material.description || '');
  const [unit, setUnit] = useState(material.unit);
  const [totalQuantity, setTotalQuantity] = useState(material.totalQuantity.toString());
  const [unitCost, setUnitCost] = useState(material.unitCost.toString());
  const [currency, setCurrency] = useState(material.currency);
  const [user, setUser] = useState('');
  const [reason, setReason] = useState('');

  const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const tryFormatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });
  const usdFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTotalQuantity = Math.round(parseFloat(totalQuantity));
    const newUnitCost = parseFloat(unitCost);

    if (isNaN(newTotalQuantity) || newTotalQuantity < 0 || isNaN(newUnitCost) || newUnitCost < 0 || !name.trim() || !unit.trim()) {
      alert(t.validQuantityRequired);
      return;
    }

    onSave({
      name,
      description,
      unit,
      totalQuantity: newTotalQuantity,
      unitCost: newUnitCost,
      currency,
    }, user, reason);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-slate-800 border border-slate-700 rounded-2xl shadow-xl w-full max-w-lg p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-4 ltr:right-4 rtl:left-4 group">
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors" aria-label={t.close}>
            <XIcon className="w-6 h-6" />
          </button>
           <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg border border-slate-700 z-10">
              {t.close}
          </span>
        </div>
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">{t.editMaterial}</h2>
        <p className="text-slate-400 mb-6">{t.for} <span className="font-semibold text-slate-300">{material.name}</span></p>

        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">{t.materialName}</label>
                    <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition" required />
                </div>
                 <div>
                    <label htmlFor="unit" className="block text-sm font-medium text-slate-300 mb-1">{t.unit}</label>
                    <input id="unit" type="text" value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition" required />
                </div>
            </div>

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-1">{t.description}</label>
                <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition" />
            </div>

             <div className="text-sm bg-slate-700/50 p-3 rounded-lg my-2 space-y-1">
                <p><strong>{t.originalTotalQuantity}:</strong> {numberFormatter.format(material.totalQuantity)} {material.unit}</p>
                <p><strong>{t.originalUnitCostAndCurrency}:</strong> {material.currency === 'TRY' ? tryFormatter.format(material.unitCost) : usdFormatter.format(material.unitCost)}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="totalQuantity" className="block text-sm font-medium text-slate-300 mb-1">{t.totalQuantity}</label>
                    <input id="totalQuantity" type="number" step="1" value={totalQuantity} onChange={(e) => setTotalQuantity(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition" required />
                </div>
                 <div>
                    <label htmlFor="unitCost" className="block text-sm font-medium text-slate-300 mb-1">{t.unitCost}</label>
                    <input id="unitCost" type="number" step="any" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition" required />
                </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">{t.currency}</label>
              <div className="flex gap-2 p-1 bg-slate-900 rounded-lg w-full border border-slate-600">
                <button type="button" onClick={() => setCurrency('TRY')} className={`w-full px-4 py-1 text-sm rounded-md transition-colors ${currency === 'TRY' ? 'bg-cyan-500 text-white' : 'hover:bg-slate-700'}`}>{t.try}</button>
                <button type="button" onClick={() => setCurrency('USD')} className={`w-full px-4 py-1 text-sm rounded-md transition-colors ${currency === 'USD' ? 'bg-cyan-500 text-white' : 'hover:bg-slate-700'}`}>{t.usd}</button>
              </div>
            </div>

          <hr className="border-slate-600 my-4"/>
          <div>
            <label htmlFor="user" className="block text-sm font-medium text-slate-300 mb-1">{t.yourName}</label>
            <input id="user" type="text" value={user} onChange={(e) => setUser(e.target.value)} placeholder={t.yourNamePlaceholder} className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition" required />
          </div>
          <div>
            <label htmlFor="reason" className="block text-sm font-medium text-slate-300 mb-1">{t.reasonForChange}</label>
            <textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t.reasonForMaterialChangePlaceholder} rows={2} className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition" required />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="py-2 px-4 rounded-md text-slate-300 hover:bg-slate-700 transition-colors">{t.cancel}</button>
            <button type="submit" className="py-2 px-4 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors">{t.saveChanges}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMaterialModal;
