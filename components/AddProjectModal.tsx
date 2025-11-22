import React, { useState } from 'react';
import { XIcon } from './icons/XIcon';

interface AddProjectModalProps {
  onClose: () => void;
  onSave: (name: string, description: string) => void;
  t: any;
}

const AddProjectModal: React.FC<AddProjectModalProps> = ({ onClose, onSave, t }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Project name is required.'); // Simple validation
      return;
    }
    onSave(name, description);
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
        <h2 className="text-2xl font-bold text-cyan-400 mb-6">{t.addNewProject}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="projectName" className="block text-sm font-medium text-slate-300 mb-1">{t.projectName}</label>
                <input 
                  id="projectName" 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition" 
                  required 
                  autoFocus
                />
            </div>
            <div>
                <label htmlFor="projectDescription" className="block text-sm font-medium text-slate-300 mb-1">{t.projectDescription}</label>
                <textarea 
                  id="projectDescription" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  rows={3}
                  placeholder={t.projectDescriptionPlaceholder}
                  className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition" 
                />
            </div>
            <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={onClose} className="py-2 px-4 rounded-md text-slate-300 hover:bg-slate-700 transition-colors">{t.cancel}</button>
                <button type="submit" className="py-2 px-4 rounded-md bg-green-600 hover:bg-green-500 text-white font-bold transition-colors">{t.saveProject}</button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default AddProjectModal;
