import React, { useState, useEffect } from 'react';
import { Entry } from '../types';
import { XIcon } from './icons/XIcon';

interface EditEntryModalProps {
  materialName: string;
  entry: Entry;
  onClose: () => void;
  onSave: (updatedEntry: { quantity: number; deliveryDate: Date; unitCost: number; currency: 'TRY' | 'USD' }, user: string, reason: string) => void;
  t: any;
  exchangeRate: number;
}

const formatDateForInput = (date: Date) => {
  return date.toISOString().split('T')[0];
};

const EditEntryModal: React.FC<EditEntryModalProps> = ({ materialName, entry, onClose, onSave, t, exchangeRate }) => {
  const [quantity, setQuantity] = useState<string>(entry.quantity.toString());
  const [deliveryDate, setDeliveryDate] = useState<string>(formatDateForInput(entry.deliveryDate));
  const [user, setUser] = useState('');
  const [reason, setReason] = useState('');
  
  const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const tryFormatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });
  const usdFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  // New state logic for live currency conversion
  const [unitCostInput, setUnitCostInput] = useState<string>(() => entry.unitCost.toFixed(4));
  const [displayCurrency, setDisplayCurrency] = useState<'TRY' | 'USD'>(entry.currency);
  const [canonicalCost, setCanonicalCost] = useState({ value: entry.unitCost, currency: entry.currency });

  const handleUnitCostChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newCostValueStr = e.target.value;
    setUnitCostInput(newCostValueStr);
    
    const parsedValue = parseFloat(newCostValueStr);
    if (!isNaN(parsedValue)) {
      setCanonicalCost({ value: parsedValue, currency: displayCurrency });
    }
  };

  const handleCurrencyChange = (newCurrency: 'TRY' | 'USD') => {
    if (newCurrency === displayCurrency) return;
    setDisplayCurrency(newCurrency);
  };

  useEffect(() => {
    let newDisplayedCost: number;

    if (displayCurrency === canonicalCost.currency) {
      newDisplayedCost = canonicalCost.value;
    } else {
      if (displayCurrency === 'TRY') { // and canonical is USD
        newDisplayedCost = canonicalCost.value * exchangeRate;
      } else { // display is USD and canonical is TRY
        newDisplayedCost = canonicalCost.value / exchangeRate;
      }
    }
    
    const costInput = document.getElementById('unitCost-edit');
    if (document.activeElement !== costInput) {
       setUnitCostInput(newDisplayedCost.toFixed(4));
    }
  }, [canonicalCost, displayCurrency, exchangeRate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newQuantity = Math.round(parseFloat(quantity));
    const newUnitCost = parseFloat(unitCostInput);
    if (isNaN(newQuantity) || newQuantity <= 0 || isNaN(newUnitCost) || newUnitCost < 0) {
      alert(t.validQuantityRequired);
      return;
    }
    onSave({ quantity: newQuantity, deliveryDate: new Date(deliveryDate), unitCost: newUnitCost, currency: displayCurrency }, user, reason);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-slate-800 border border-slate-700 rounded-2xl shadow-xl w-full max-w-md p-6 relative"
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
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">{t.editEntry}</h2>
        <p className="text-slate-400 mb-4">{t.for} <span className="font-semibold text-slate-300">{materialName}</span></p>

        <div className="text-sm bg-slate-700/50 p-3 rounded-lg mb-6 space-y-1">
            <p><strong>{t.originalDeliveryDate}:</strong> {entry.deliveryDate.toLocaleDateString()}</p>
            <p><strong>{t.originalQuantity}:</strong> {numberFormatter.format(entry.quantity)}</p>
            <p><strong>{t.originalUnitCostAndCurrency}:</strong> {entry.currency === 'TRY' ? tryFormatter.format(entry.unitCost) : usdFormatter.format(entry.unitCost)}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-slate-300 mb-1">{t.newQuantity}</label>
            <input
              id="quantity"
              type="number"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
              required
            />
          </div>
          <div>
            <label htmlFor="deliveryDate" className="block text-sm font-medium text-slate-300 mb-1">{t.deliveryDate}</label>
            <input
              id="deliveryDate"
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
              required
            />
          </div>
           <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">{t.currency}</label>
            <div className="flex gap-2 p-1 bg-slate-900 rounded-lg w-full border border-slate-600">
              <button type="button" onClick={() => handleCurrencyChange('TRY')} className={`w-full px-4 py-1 text-sm rounded-md transition-colors ${displayCurrency === 'TRY' ? 'bg-cyan-500 text-white' : 'hover:bg-slate-700'}`}>{t.try}</button>
              <button type="button" onClick={() => handleCurrencyChange('USD')} className={`w-full px-4 py-1 text-sm rounded-md transition-colors ${displayCurrency === 'USD' ? 'bg-cyan-500 text-white' : 'hover:bg-slate-700'}`}>{t.usd}</button>
            </div>
          </div>
          <div>
            <label htmlFor="unitCost-edit" className="block text-sm font-medium text-slate-300 mb-1">{t.unitCost}</label>
            <input
              id="unitCost-edit"
              type="number"
              step="any"
              value={unitCostInput}
              onChange={handleUnitCostChange}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
              required
            />
          </div>
          <hr className="border-slate-600"/>
          <div>
            <label htmlFor="user" className="block text-sm font-medium text-slate-300 mb-1">{t.yourName}</label>
            <input
              id="user"
              type="text"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              placeholder={t.yourNamePlaceholder}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
              required
            />
          </div>
          <div>
            <label htmlFor="reason" className="block text-sm font-medium text-slate-300 mb-1">{t.reasonForChange}</label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t.reasonPlaceholder}
              rows={2}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
              required
            />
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

export default EditEntryModal;