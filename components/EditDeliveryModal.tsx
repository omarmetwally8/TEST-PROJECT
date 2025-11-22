import React, { useState } from 'react';
import { Delivery } from '../types';
import { XIcon } from './icons/XIcon';

interface EditDeliveryModalProps {
  materialName: string;
  delivery: Delivery;
  onClose: () => void;
  onSave: (updatedDelivery: { quantity: number; deliveryDate: Date }, user: string, reason: string) => void;
  t: any;
}

const formatDateForInput = (date: Date) => {
  return date.toISOString().split('T')[0];
};

const EditDeliveryModal: React.FC<EditDeliveryModalProps> = ({ materialName, delivery, onClose, onSave, t }) => {
  const [quantity, setQuantity] = useState<string>(delivery.quantity.toString());
  const [deliveryDate, setDeliveryDate] = useState<string>(formatDateForInput(delivery.deliveryDate));
  const [user, setUser] = useState('');
  const [reason, setReason] = useState('');
  
  const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newQuantity = Math.round(parseFloat(quantity));
    if (isNaN(newQuantity) || newQuantity <= 0) {
      alert(t.validQuantityRequired);
      return;
    }
    onSave({ quantity: newQuantity, deliveryDate: new Date(deliveryDate) }, user, reason);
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
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">{t.editDelivery}</h2>
        <p className="text-slate-400 mb-4">{t.for} <span className="font-semibold text-slate-300">{materialName}</span></p>

        <div className="text-sm bg-slate-700/50 p-3 rounded-lg mb-6 space-y-1">
            <p><strong>{t.originalDeliveryDate}:</strong> {delivery.deliveryDate.toLocaleDateString()}</p>
            <p><strong>{t.originalQuantity}:</strong> {numberFormatter.format(delivery.quantity)}</p>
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

export default EditDeliveryModal;