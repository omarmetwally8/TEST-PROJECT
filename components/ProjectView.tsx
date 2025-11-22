

import React, { useState } from 'react';
import { Project, Material, Entry, Delivery, User, Permission } from '../types';
import { hasPermission } from '../utils/permissions';
import MaterialCard from './MaterialCard';
import AddEntryModal from './AddEntryModal';
import EditEntryModal from './EditEntryModal';
import EditDeliveryModal from './EditDeliveryModal';
import EditMaterialModal from './EditMaterialModal';
import ReportModal from './ReportModal';
import LogDeliveryModal from './LogDeliveryModal';
import ConfirmationModal from './ConfirmationModal';
import UserManagementModal from './UserManagementModal';
import { PrintIcon } from './icons/PrintIcon';
import { RefreshIcon } from './icons/RefreshIcon';
import { PlusIcon } from './icons/PlusIcon';
import { UsersIcon } from './icons/UsersIcon';
import AddMaterialModal from './AddMaterialModal';
import { ArrowLeftIcon } from './icons/ArrowLeftIcon';
import { FolderPlusIcon } from './icons/FolderPlusIcon';

interface ProjectViewProps {
  project: Project;
  onBackToDashboard: () => void;
  exchangeRate: number;
  rateStatus: 'idle' | 'loading' | 'success' | 'error';
  lastUpdated: Date | null;
  rateDate: string | null;
  fetchExchangeRate: () => void;
  t: any;
  currentUser: User;
  allUsers: User[];
  onInviteUser: (name: string, email: string, password: string) => void;
  onRemoveUser: (projectId: string, userId: string) => void;
  onUpdatePermissions: (projectId: string, userId: string, permissions: Permission[]) => void;
  onAddEntry: (materialId: string, newEntryData: { quantity: number; deliveryDate: Date; unitCost: number; currency: 'TRY' | 'USD' }) => void;
  onLogDelivery: (materialId: string, newDeliveryData: { quantity: number; deliveryDate: Date; }) => void;
  onEditEntry: (materialId: string, entryId: string, updatedEntry: { quantity: number; deliveryDate: Date; unitCost: number; currency: 'TRY' | 'USD' }, user: string, reason: string) => void;
  onEditDelivery: (materialId: string, deliveryId: string, updatedDelivery: { quantity: number; deliveryDate: Date }, user: string, reason: string) => void;
  onEditMaterial: (materialId: string, updatedData: { name: string; description: string; unit: string; totalQuantity: number; unitCost: number; currency: 'TRY' | 'USD' }, user: string, reason: string) => void;
  onAddNewMaterial: (newMaterialData: { name: string; description: string; unit: string; totalQuantity: number; unitCost: number; currency: 'TRY' | 'USD' }) => void;
  onDeleteEntry: (materialId: string, entryId: string) => void;
  onDeleteDelivery: (materialId: string, deliveryId: string) => void;
  onDeleteMaterial: (materialId: string) => void;
}

const ProjectView: React.FC<ProjectViewProps> = (props) => {
  const { 
    project, onBackToDashboard, exchangeRate, rateStatus, lastUpdated, rateDate, 
    fetchExchangeRate, t, currentUser, allUsers, onInviteUser, onRemoveUser, 
    onUpdatePermissions, onAddEntry, onLogDelivery, onEditEntry, onEditDelivery,
    onEditMaterial, onAddNewMaterial, onDeleteEntry, onDeleteDelivery, onDeleteMaterial
  } = props;
  
  const [addingMaterial, setAddingMaterial] = useState<Material | null>(null);
  const [loggingDeliveryFor, setLoggingDeliveryFor] = useState<Material | null>(null);
  const [editingEntry, setEditingEntry] = useState<{ materialId: string; entry: Entry } | null>(null);
  const [editingDelivery, setEditingDelivery] = useState<{ materialId: string; delivery: Delivery } | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [isReportVisible, setIsReportVisible] = useState(false);
  const [isAddingNewMaterial, setIsAddingNewMaterial] = useState(false);
  const [isUserManagementVisible, setIsUserManagementVisible] = useState(false);
  const [rateJustUpdated, setRateJustUpdated] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    type: 'entry' | 'delivery' | 'material';
    materialId: string;
    itemId: string;
    message: string;
  } | null>(null);
  
  const userPermissions = project.users[currentUser.id]?.permissions || [];
  const can = (permission: Permission) => hasPermission(currentUser, project, permission);

  const timeFormatter = new Intl.DateTimeFormat(t.locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateFormatter = new Intl.DateTimeFormat(t.locale, { year: 'numeric', month: 'short', day: 'numeric' });
  
  const handleFetchRate = () => {
    fetchExchangeRate();
    setRateJustUpdated(true);
    setTimeout(() => setRateJustUpdated(false), 1000);
  }

  const handleAddEntryCallback = (materialId: string, newEntryData: { quantity: number; deliveryDate: Date; unitCost: number; currency: 'TRY' | 'USD' }) => {
    onAddEntry(materialId, newEntryData);
    setAddingMaterial(null);
  };
  
  const handleLogDeliveryCallback = (materialId: string, newDeliveryData: { quantity: number; deliveryDate: Date; }) => {
    onLogDelivery(materialId, newDeliveryData);
    setLoggingDeliveryFor(null);
  };

  const handleEditEntryCallback = (materialId: string, entryId: string, updatedEntry: { quantity: number; deliveryDate: Date; unitCost: number; currency: 'TRY' | 'USD' }, user: string, reason: string) => {
    onEditEntry(materialId, entryId, updatedEntry, user, reason);
    setEditingEntry(null);
  };

  const handleEditDeliveryCallback = (materialId: string, deliveryId: string, updatedDelivery: { quantity: number; deliveryDate: Date }, user: string, reason: string) => {
    onEditDelivery(materialId, deliveryId, updatedDelivery, user, reason);
    setEditingDelivery(null);
  };

  const handleEditMaterialCallback = (materialId: string, updatedData: { name: string; description: string; unit: string; totalQuantity: number; unitCost: number; currency: 'TRY' | 'USD' }, user: string, reason: string) => {
    onEditMaterial(materialId, updatedData, user, reason);
    setEditingMaterial(null);
  };
  
  const handleAddNewMaterialCallback = (newMaterialData: { name: string; description: string; unit: string; totalQuantity: number; unitCost: number; currency: 'TRY' | 'USD' }) => {
    onAddNewMaterial(newMaterialData);
    setIsAddingNewMaterial(false);
  };

  const handleDeleteRequest = (type: 'entry' | 'delivery' | 'material', materialId: string, itemId: string, name?: string) => {
    const message = 
        type === 'entry' ? t.deleteEntryConfirm : 
        type === 'delivery' ? t.deleteDeliveryConfirm :
        t.deleteMaterialConfirm.replace('{materialName}', name || '');
    setDeleteConfirmation({ type, materialId, itemId, message });
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmation) return;
    const { type, materialId, itemId } = deleteConfirmation;
    if (type === 'entry') {
      onDeleteEntry(materialId, itemId);
    } else if (type === 'delivery') {
      onDeleteDelivery(materialId, itemId);
    } else if (type === 'material') {
      onDeleteMaterial(itemId);
    }
    setDeleteConfirmation(null);
  };

  const handleOpenAddModal = (material: Material) => setAddingMaterial(material);
  const handleOpenLogDeliveryModal = (material: Material) => setLoggingDeliveryFor(material);
  const handleOpenEditModal = (materialId: string, entry: Entry) => setEditingEntry({ materialId, entry });
  const handleOpenEditDeliveryModal = (materialId: string, delivery: Delivery) => setEditingDelivery({ materialId, delivery });
  const handleOpenEditMaterialModal = (material: Material) => setEditingMaterial(material);

  const activeMaterials = project.materials.filter(m => !m.isDeleted);
  
  return (
    <div className="max-w-7xl mx-auto">
       <div className="flex justify-between items-center mb-6 flex-wrap gap-4 p-2 bg-slate-800/50 rounded-lg border border-slate-700 sticky top-24 z-20">
        <button onClick={onBackToDashboard} className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-cyan-400 bg-slate-700/50 px-4 py-2 rounded-lg border border-slate-600 transition-colors">
            <ArrowLeftIcon className="w-5 h-5" />
            {t.backToDashboard}
        </button>
        <div className="flex items-center gap-3">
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
      </div>
      
      <header className="mb-8 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
          {project.name}
        </h1>
        <p className="mt-2 text-lg text-slate-400">
          {t.appDescription}
        </p>
        <div className="mt-6 flex flex-wrap justify-center items-center gap-4">
          {can('generateReport') && (
            <button
                onClick={() => setIsReportVisible(true)}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-lg shadow-blue-600/20"
              >
                <PrintIcon className="w-5 h-5" />
                {t.generateReport}
            </button>
          )}
          {can('editMaterials') && (
            <button
              onClick={() => setIsAddingNewMaterial(true)}
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-lg shadow-green-600/20"
            >
              <PlusIcon className="w-5 h-5" />
              {t.addNewMaterial}
            </button>
          )}
          {can('manageUsers') && (
              <button
                onClick={() => setIsUserManagementVisible(true)}
                className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-lg shadow-purple-600/20"
              >
                <UsersIcon className="w-5 h-5" />
                {t.manageUsers}
            </button>
          )}
        </div>
      </header>

      <main className="mt-8">
        {activeMaterials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeMaterials.map(material => (
              <MaterialCard
                key={material.id}
                material={material}
                onOpenAddModal={() => handleOpenAddModal(material)}
                onOpenLogDeliveryModal={() => handleOpenLogDeliveryModal(material)}
                onEditEntry={handleOpenEditModal}
                onEditDelivery={handleOpenEditDeliveryModal}
                onEditMaterial={handleOpenEditMaterialModal}
                onDeleteEntry={(materialId, entryId) => handleDeleteRequest('entry', materialId, entryId)}
                onDeleteDelivery={(materialId, deliveryId) => handleDeleteRequest('delivery', materialId, deliveryId)}
                onDeleteMaterial={(materialId, materialName) => handleDeleteRequest('material', materialId, materialId, materialName)}
                t={t}
                language={t.locale.substring(0,2)}
                exchangeRate={exchangeRate}
                permissions={userPermissions}
              />
            ))}
          </div>
        ) : (
          <div className="relative text-center py-20 px-6 bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-2xl overflow-hidden">
            <FolderPlusIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 text-slate-700/50" />
            <div className="relative">
              <h2 className="text-3xl font-bold text-slate-300">{t.projectIsEmpty.replace('{projectName}', project.name)}</h2>
              <p className="mt-3 text-lg text-slate-400 max-w-xl mx-auto">{t.getStartedByAddingMaterial}</p>
              {can('editMaterials') && (
                <button
                  onClick={() => setIsAddingNewMaterial(true)}
                  className="mt-8 inline-flex items-center gap-3 bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105 shadow-lg shadow-green-600/20 text-lg"
                >
                  <PlusIcon className="w-6 h-6" />
                  {t.addNewMaterial}
                </button>
              )}
            </div>
          </div>
        )}
      </main>
      
      {addingMaterial && (
          <AddEntryModal
              material={addingMaterial}
              onClose={() => setAddingMaterial(null)}
              onSave={(newEntryData) => handleAddEntryCallback(addingMaterial.id, newEntryData)}
              t={t}
              exchangeRate={exchangeRate}
          />
      )}

      {loggingDeliveryFor && (
          <LogDeliveryModal
              material={loggingDeliveryFor}
              onClose={() => setLoggingDeliveryFor(null)}
              onSave={(newDeliveryData) => handleLogDeliveryCallback(loggingDeliveryFor.id, newDeliveryData)}
              t={t}
          />
      )}

      {editingEntry && (
          <EditEntryModal 
              materialName={project.materials.find(m => m.id === editingEntry.materialId)?.name || ''}
              entry={editingEntry.entry}
              onClose={() => setEditingEntry(null)}
              onSave={(updatedEntry, user, reason) => {
                if (!user.trim() || !reason.trim()) {
                  alert(t.userReasonRequired);
                  return;
                }
                handleEditEntryCallback(editingEntry.materialId, editingEntry.entry.id, updatedEntry, user, reason);
              }}
              t={t}
              exchangeRate={exchangeRate}
          />
      )}

      {editingDelivery && (
        <EditDeliveryModal
          materialName={project.materials.find(m => m.id === editingDelivery.materialId)?.name || ''}
          delivery={editingDelivery.delivery}
          onClose={() => setEditingDelivery(null)}
          onSave={(updatedDelivery, user, reason) => {
            if (!user.trim() || !reason.trim()) {
              alert(t.userReasonRequired);
              return;
            }
            handleEditDeliveryCallback(editingDelivery.materialId, editingDelivery.delivery.id, updatedDelivery, user, reason);
          }}
          t={t}
        />
      )}

      {editingMaterial && (
        <EditMaterialModal
          material={editingMaterial}
          onClose={() => setEditingMaterial(null)}
          onSave={(updatedData, user, reason) => {
            if (!user.trim() || !reason.trim()) {
              alert(t.userReasonRequired);
              return;
            }
            handleEditMaterialCallback(editingMaterial.id, updatedData, user, reason);
          }}
          t={t}
        />
      )}

      {isAddingNewMaterial && (
          <AddMaterialModal
              onClose={() => setIsAddingNewMaterial(false)}
              onSave={handleAddNewMaterialCallback}
              t={t}
          />
      )}
      
      {isUserManagementVisible && (
        <UserManagementModal
          onClose={() => setIsUserManagementVisible(false)}
          project={project}
          allUsers={allUsers}
          onInviteUser={(name, email, password) => onInviteUser(name, email, password)}
          onRemoveUser={(userId) => onRemoveUser(project.id, userId)}
          onUpdatePermissions={(userId, permissions) => onUpdatePermissions(project.id, userId, permissions)}
          t={t}
        />
      )}

      {isReportVisible && (
          <ReportModal
              materials={project.materials}
              onClose={() => setIsReportVisible(false)}
              t={t}
              language={t.locale.substring(0,2)}
              exchangeRate={exchangeRate}
          />
      )}

      {deleteConfirmation && (
        <ConfirmationModal
          onClose={() => setDeleteConfirmation(null)}
          onConfirm={handleConfirmDelete}
          title={
            deleteConfirmation.type === 'entry' ? t.deleteEntry :
            deleteConfirmation.type === 'delivery' ? t.deleteDelivery :
            t.deleteMaterial
          }
          message={deleteConfirmation.message}
          t={t}
        />
      )}

      <footer className="text-center mt-12 text-slate-500 text-sm">
          <p>{t.designedFor}</p>
      </footer>
    </div>
  );
};

export default ProjectView;