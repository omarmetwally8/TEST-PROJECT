
import React, { useState } from 'react';
import { Project, User, Permission, ALL_PERMISSIONS } from '../types';
import { XIcon } from './icons/XIcon';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

interface UserManagementModalProps {
  onClose: () => void;
  project: Project;
  allUsers: User[];
  onInviteUser: (name: string, email: string, password: string) => void;
  onRemoveUser: (userId: string) => void;
  onUpdatePermissions: (userId: string, permissions: Permission[]) => void;
  t: any;
}

const UserManagementModal: React.FC<UserManagementModalProps> = ({ onClose, project, allUsers, onInviteUser, onRemoveUser, onUpdatePermissions, t }) => {
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [initialPassword, setInitialPassword] = useState('');

  const projectUsers = Object.keys(project.users).map(userId => allUsers.find(u => u.id === userId)).filter(Boolean) as User[];

  const handlePermissionChange = (userId: string, permission: Permission, isEnabled: boolean) => {
    let currentPermissions = project.users[userId]?.permissions || [];
    if (isEnabled) {
      if (!currentPermissions.includes(permission)) {
        currentPermissions.push(permission);
      }
    } else {
      currentPermissions = currentPermissions.filter(p => p !== permission);
    }
    onUpdatePermissions(userId, currentPermissions);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUserName.trim() && newUserEmail.trim() && initialPassword.trim()) {
      onInviteUser(newUserName, newUserEmail, initialPassword);
      setNewUserName('');
      setNewUserEmail('');
      setInitialPassword('');
    }
  };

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
        <div className="absolute top-4 ltr:right-4 rtl:left-4 group">
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors" aria-label={t.close}><XIcon className="w-6 h-6" /></button>
        </div>
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">{t.manageUsers}</h2>
        <p className="text-slate-400 mb-6">{t.for} <span className="font-semibold text-slate-300">{project.name}</span></p>

        <form onSubmit={handleInvite} className="flex-shrink-0 bg-slate-900/50 p-4 rounded-lg flex flex-wrap items-end gap-4 mb-6">
          <div className="flex-grow min-w-[150px]">
            <label htmlFor="new-user-name" className="block text-sm font-medium text-slate-300 mb-1">{t.newUserFullName}</label>
            <input 
              id="new-user-name"
              type="text"
              value={newUserName}
              onChange={e => setNewUserName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
              required
            />
          </div>
           <div className="flex-grow min-w-[150px]">
            <label htmlFor="new-user-email" className="block text-sm font-medium text-slate-300 mb-1">{t.newUserEmail}</label>
            <input 
              id="new-user-email"
              type="email"
              value={newUserEmail}
              onChange={e => setNewUserEmail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
              required
            />
          </div>
           <div className="flex-grow min-w-[150px]">
            <label htmlFor="initial-password" className="block text-sm font-medium text-slate-300 mb-1">{t.initialPassword}</label>
            <input 
              id="initial-password"
              type="password"
              value={initialPassword}
              onChange={e => setInitialPassword(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
              required
            />
          </div>
          <button type="submit" className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            <PlusIcon className="w-5 h-5" /> {t.invite}
          </button>
        </form>

        <div className="flex-grow overflow-y-auto pr-2">
          <div className="space-y-4">
            {projectUsers.map(user => (
              <div key={user.id} className="bg-slate-700/50 p-4 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-200">{user.name}</h3>
                    <p className="text-sm text-slate-400">{user.email}</p>
                  </div>
                  {user.role !== 'admin' && (
                    <button onClick={() => onRemoveUser(user.id)} className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2 py-1 rounded-md transition-colors">
                      <TrashIcon className="w-4 h-4" /> {t.removeUser}
                    </button>
                  )}
                </div>
                
                <h4 className="text-sm font-semibold text-slate-300 mb-2">{t.permissions}</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
                  {ALL_PERMISSIONS.map(permission => (
                    <label key={permission} className="flex items-center gap-2 text-sm text-slate-300">
                      <input 
                        type="checkbox"
                        className="w-4 h-4 rounded bg-slate-800 border-slate-600 text-cyan-500 focus:ring-cyan-600 cursor-pointer disabled:cursor-not-allowed"
                        checked={user.role === 'admin' || (project.users[user.id]?.permissions.includes(permission))}
                        onChange={(e) => handlePermissionChange(user.id, permission, e.target.checked)}
                        disabled={user.role === 'admin'}
                      />
                      {t[`permission_${permission}`] || permission}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagementModal;
