
import React, { useState, useCallback, useEffect } from 'react';
import { INITIAL_PROJECTS } from './constants';
import { Project, Material, Entry, ChangeLog, Delivery, User, Permission, ALL_PERMISSIONS } from './types';
import { translations } from './utils/translations';
import { hasPermission } from './utils/permissions';
import { fetchDailyUsdToTryRate } from './utils/tcmbApi';
import ProjectDashboard from './components/ProjectDashboard';
import ProjectView from './components/ProjectView';
import AddProjectModal from './components/AddProjectModal';
import ConfirmationModal from './components/ConfirmationModal';
import SignUpScreen from './components/SignUpScreen';
import SignInScreen from './components/SignInScreen';
import AppHeader from './components/AppHeader';
import RecentlyDeletedModal from './components/RecentlyDeletedModal';

export type Language = 'en' | 'tr' | 'ar';

const deserializeDates = (projects: Project[]): Project[] => {
  return projects.map(p => ({
    ...p,
    deletedAt: p.deletedAt ? new Date(p.deletedAt) : undefined,
    materials: p.materials.map(m => ({
      ...m,
      deletedAt: m.deletedAt ? new Date(m.deletedAt) : undefined,
      entries: m.entries.map(e => ({...e, entryDate: new Date(e.entryDate), deliveryDate: new Date(e.deliveryDate), deletedAt: e.deletedAt ? new Date(e.deletedAt) : undefined})),
      deliveries: m.deliveries.map(d => ({...d, deliveryDate: new Date(d.deliveryDate), deletedAt: d.deletedAt ? new Date(d.deletedAt) : undefined})),
      history: m.history?.map(h => ({...h, timestamp: new Date(h.timestamp)}))
    }))
  }));
}

function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isAddingProject, setIsAddingProject] = useState<boolean>(false);
  const [language, setLanguage] = useState<Language>('en');
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [authScreen, setAuthScreen] = useState<'signin' | 'signup'>('signin');
  const [isRecentlyDeletedVisible, setIsRecentlyDeletedVisible] = useState(false);
  
  const [exchangeRate, setExchangeRate] = useState<number>(32.5);
  const [rateStatus, setRateStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [rateDate, setRateDate] = useState<string | null>(null);
  
  const t = translations[language];

  // Load from localStorage on initial render
  useEffect(() => {
    try {
      const storedProjects = localStorage.getItem('projects');
      const storedUsers = localStorage.getItem('users');

      if (storedProjects) { // No need to check for users here, if no users, it defaults to signup.
        setProjects(deserializeDates(JSON.parse(storedProjects)));
        if (storedUsers) {
          setUsers(JSON.parse(storedUsers));
        }
      } else {
        setProjects(INITIAL_PROJECTS);
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
      setProjects(INITIAL_PROJECTS);
    }
    setIsInitialized(true);
  }, []);
  
  // Auto-purge items deleted more than 30 days ago
  useEffect(() => {
    if (isInitialized) {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const isRecent = (item: { isDeleted?: boolean; deletedAt?: Date }) => {
        return !item.isDeleted || (item.deletedAt && item.deletedAt > thirtyDaysAgo);
      };

      const purgedProjects = projects.filter(isRecent).map(p => ({
        ...p,
        materials: p.materials.filter(isRecent).map(m => ({
          ...m,
          entries: m.entries.filter(isRecent),
          deliveries: m.deliveries.filter(isRecent),
        })),
      }));

      // Only update state if something was actually purged
      if (JSON.stringify(purgedProjects) !== JSON.stringify(projects)) {
        setProjects(purgedProjects);
      }
    }
  }, [isInitialized]); // Runs once after initialization

  // Save to localStorage whenever projects or users change
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('projects', JSON.stringify(projects));
      localStorage.setItem('users', JSON.stringify(users));
    }
  }, [projects, users, isInitialized]);


  const fetchExchangeRate = useCallback(async () => {
    setRateStatus('loading');
    try {
      const response = await fetchDailyUsdToTryRate();
      setExchangeRate(response.rate);
      setRateDate(response.date);
      setLastUpdated(new Date());
      setRateStatus('success');
    } catch (error) {
      console.error("Failed to fetch exchange rate:", error);
      setRateStatus('error');
    }
  }, []);

  useEffect(() => {
    fetchExchangeRate();
    const intervalId = setInterval(fetchExchangeRate, 10000);
    return () => clearInterval(intervalId);
  }, [fetchExchangeRate]);

  const updateProject = (projectId: string, updateFn: (project: Project) => Project) => {
    setProjects(prevProjects => prevProjects.map(p => p.id === projectId ? updateFn(p) : p));
  };

  const handleInitialAdminSignUp = (name: string, email: string, password: string): User => {
    const newAdmin: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      password,
      role: 'admin',
    };
    setUsers([newAdmin]);
    // Assign admin to all initial projects
    setProjects(prevProjects => prevProjects.map(p => ({
      ...p,
      users: {
        [newAdmin.id]: {
          permissions: ALL_PERMISSIONS
        }
      }
    })));
    setAuthScreen('signin');
    return newAdmin;
  };

  const handleRegularSignUp = (name: string, email: string, password: string): User | null => {
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      alert(t.emailInUseError);
      return null;
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      password,
      role: 'user',
    };
    setUsers(prev => [...prev, newUser]);
    // After signing up, switch to sign-in view to prompt login
    setAuthScreen('signin');
    return newUser;
  };

  const handleSignIn = (email: string, password: string):boolean => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user && user.password === password) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedProjectId(null);
  };
  
  const handleAddProject = (name: string, description: string) => {
    if (currentUser?.role !== 'admin') return;
    const newProject: Project = {
      id: `project-${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      name,
      description,
      materials: [],
      isArchived: false,
      users: { [currentUser.id]: { permissions: ALL_PERMISSIONS } }
    };
    setProjects(prev => [...prev, newProject]);
    setIsAddingProject(false);
  };

  const handleDeleteProjectRequest = (projectId: string) => {
    if (currentUser?.role !== 'admin') return;
    const project = projects.find(p => p.id === projectId);
    if (project) {
      setProjectToDelete(project);
    }
  };

  const handleConfirmDeleteProject = () => {
    if (projectToDelete && currentUser?.role === 'admin') {
      setProjects(prev => prev.map(p => p.id === projectToDelete.id ? { ...p, isDeleted: true, deletedAt: new Date() } : p));
      setProjectToDelete(null);
    }
  };

  const handleToggleArchiveProject = (projectId: string) => {
    if (currentUser?.role !== 'admin') return;
    setProjects(prevProjects =>
      prevProjects.map(p =>
        p.id === projectId ? { ...p, isArchived: !p.isArchived } : p
      )
    );
  };
  
  const handleInviteUserToProject = (projectId: string, name: string, email: string, password: string) => {
    const projectToUpdate = projects.find(p => p.id === projectId);
    if (!projectToUpdate) return;

    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user) {
      // User exists globally. Check if they're already in this project.
      if (projectToUpdate.users[user.id]) {
        alert(t.userAlreadyInProject.replace('{userName}', user.name));
        return;
      }

      // Add the existing global user to the project.
      console.log(`Adding existing user ${user.name} (${user.email}) to project.`);
      updateProject(projectId, project => ({
        ...project,
        users: { ...project.users, [user.id]: { permissions: ['viewProject'] } }
      }));

    } else {
      // User does not exist globally, so create them.
      const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        password,
        role: 'user'
      };
      setUsers(prev => [...prev, newUser]);
      
      // And add them to the project.
      updateProject(projectId, project => ({
        ...project,
        users: { ...project.users, [newUser.id]: { permissions: ['viewProject'] } }
      }));

      // Simulate sending an email for the new user.
      console.log(`
        --- SIMULATED EMAIL ---
        To: ${email}
        From: admin@material-tracker.app
        Subject: You've been invited to the "${projectToUpdate.name}" project!

        Hello ${name},

        You have been invited by ${currentUser?.name} to collaborate on the project: "${projectToUpdate.name}".

        You can sign in using your email and the following temporary password:
        Password: ${password}

        Access the project here: ${window.location.href}
        --- END SIMULATED EMAIL ---
      `);
    }
  };

  const handleRemoveUserFromProject = (projectId: string, userId: string) => {
    updateProject(projectId, project => {
      const newUsers = { ...project.users };
      delete newUsers[userId];
      return { ...project, users: newUsers };
    });
  };

  const handleUpdateUserPermissions = (projectId: string, userId: string, permissions: Permission[]) => {
    updateProject(projectId, project => ({
      ...project,
      users: { ...project.users, [userId]: { ...project.users[userId], permissions } }
    }));
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);
  const canPerformAction = (permission: Permission) => {
    if (!currentUser || !selectedProject) return false;
    return hasPermission(currentUser, selectedProject, permission);
  };
  
  const handleAddEntry = useCallback((projectId: string, materialId: string, newEntryData: { quantity: number; deliveryDate: Date; unitCost: number; currency: 'TRY' | 'USD' }) => {
    if (!canPerformAction('addEntries')) return;
    updateProject(projectId, project => ({
      ...project,
      materials: project.materials.map(material => {
        if (material.id === materialId) {
          const newEntry: Entry = {
            id: `entry-${Date.now()}-${Math.random()}`,
            quantity: newEntryData.quantity,
            deliveryDate: newEntryData.deliveryDate,
            unitCost: newEntryData.unitCost,
            currency: newEntryData.currency,
            exchangeRateApplied: exchangeRate,
            entryDate: new Date(),
            history: [],
          };
          return { ...material, entries: [...material.entries, newEntry] };
        }
        return material;
      })
    }));
  }, [exchangeRate, currentUser, selectedProject]);

  const handleLogDelivery = useCallback((projectId: string, materialId: string, newDeliveryData: { quantity: number; deliveryDate: Date; }) => {
    if (!canPerformAction('addDeliveries')) return;
     updateProject(projectId, project => ({
      ...project,
      materials: project.materials.map(material => {
        if (material.id === materialId) {
          const newDelivery: Delivery = { id: `delivery-${Date.now()}-${Math.random()}`, history: [], ...newDeliveryData };
          return { ...material, deliveries: [...material.deliveries, newDelivery] };
        }
        return material;
      })
    }));
  }, [currentUser, selectedProject]);

  const handleEditEntry = (projectId: string, materialId: string, entryId: string, updatedEntry: { quantity: number; deliveryDate: Date; unitCost: number; currency: 'TRY' | 'USD' }, user: string, reason: string) => {
    if (!canPerformAction('addEntries')) return; // Same perm as add for now
    updateProject(projectId, project => ({
      ...project,
      materials: project.materials.map(material => 
        material.id === materialId ? {
          ...material,
          entries: material.entries.map(entry => {
            if (entry.id === entryId) {
              const newLog: ChangeLog = { user, reason, timestamp: new Date(), previousQuantity: entry.quantity, newQuantity: updatedEntry.quantity };
              return { ...entry, ...updatedEntry, exchangeRateApplied: exchangeRate, history: [...(entry.history || []), newLog] };
            }
            return entry;
          })
        } : material
      )
    }));
  };

  const handleEditDelivery = (projectId: string, materialId: string, deliveryId: string, updatedDelivery: { quantity: number; deliveryDate: Date }, user: string, reason: string) => {
    if (!canPerformAction('editDeliveries')) return;
    updateProject(projectId, project => ({
      ...project,
      materials: project.materials.map(material => 
        material.id === materialId ? {
          ...material,
          deliveries: material.deliveries.map(delivery => {
            if (delivery.id === deliveryId) {
              const newLog: ChangeLog = { user, reason, timestamp: new Date(), previousQuantity: delivery.quantity, newQuantity: updatedDelivery.quantity };
              return { ...delivery, ...updatedDelivery, history: [...(delivery.history || []), newLog] };
            }
            return delivery;
          })
        } : material
      )
    }));
  };
  
  const handleEditMaterial = (projectId: string, materialId: string, updatedData: { name: string; description: string; unit: string; totalQuantity: number; unitCost: number; currency: 'TRY' | 'USD' }, user: string, reason: string) => {
    if (!canPerformAction('editMaterials')) return;
    updateProject(projectId, project => ({
      ...project,
      materials: project.materials.map(material => {
        if (material.id === materialId) {
          const newHistory = [...(material.history || [])];
          if (material.totalQuantity !== updatedData.totalQuantity) {
            newHistory.push({ user, reason, timestamp: new Date(), previousQuantity: material.totalQuantity, newQuantity: updatedData.totalQuantity });
          }
          return { ...material, ...updatedData, history: newHistory };
        }
        return material;
      })
    }));
  };

  const handleAddNewMaterial = useCallback((projectId: string, newMaterialData: { name: string; description: string; unit: string; totalQuantity: number; unitCost: number; currency: 'TRY' | 'USD' }) => {
    if (!canPerformAction('editMaterials')) return;
    updateProject(projectId, project => ({
      ...project,
      materials: [...project.materials, {
        id: `material-${newMaterialData.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
        ...newMaterialData,
        entries: [],
        deliveries: [],
        history: [],
      }]
    }));
  }, [currentUser, selectedProject]);

  const handleDeleteEntry = (projectId: string, materialId: string, entryId: string) => {
    if (!canPerformAction('deleteEntries')) return;
    updateProject(projectId, p => ({ ...p, materials: p.materials.map(m => m.id === materialId ? { ...m, entries: m.entries.map(e => e.id === entryId ? { ...e, isDeleted: true, deletedAt: new Date() } : e) } : m) }));
  };

  const handleDeleteDelivery = (projectId: string, materialId: string, deliveryId: string) => {
    if (!canPerformAction('deleteDeliveries')) return;
    updateProject(projectId, p => ({ ...p, materials: p.materials.map(m => m.id === materialId ? { ...m, deliveries: m.deliveries.map(d => d.id === deliveryId ? { ...d, isDeleted: true, deletedAt: new Date() } : d) } : m) }));
  };

  const handleDeleteMaterial = (projectId: string, materialId: string) => {
    if (!canPerformAction('deleteMaterials')) return;
    updateProject(projectId, p => ({ ...p, materials: p.materials.map(m => m.id === materialId ? { ...m, isDeleted: true, deletedAt: new Date() } : m) }));
  };

  const handleRestoreItem = (itemType: 'project' | 'material' | 'entry' | 'delivery', ids: { projectId: string; materialId?: string; itemId?: string }) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== ids.projectId) return p;
      if (itemType === 'project') return { ...p, isDeleted: false, deletedAt: undefined };
      
      return {
        ...p,
        materials: p.materials.map(m => {
          if (m.id !== ids.materialId) return m;
          if (itemType === 'material') return { ...m, isDeleted: false, deletedAt: undefined };

          return {
            ...m,
            entries: m.entries.map(e => (itemType === 'entry' && e.id === ids.itemId) ? { ...e, isDeleted: false, deletedAt: undefined } : e),
            deliveries: m.deliveries.map(d => (itemType === 'delivery' && d.id === ids.itemId) ? { ...d, isDeleted: false, deletedAt: undefined } : d),
          };
        }),
      };
    }));
  };

  const handlePermanentlyDeleteItem = (itemType: 'project' | 'material' | 'entry' | 'delivery', ids: { projectId: string; materialId?: string; itemId?: string }) => {
    setProjects(prev => {
      if (itemType === 'project') return prev.filter(p => p.id !== ids.projectId);
      
      return prev.map(p => {
        if (p.id !== ids.projectId) return p;
        if (itemType === 'material') return { ...p, materials: p.materials.filter(m => m.id !== ids.materialId) };

        return {
          ...p,
          materials: p.materials.map(m => {
            if (m.id !== ids.materialId) return m;
            return {
              ...m,
              entries: m.entries.filter(e => e.id !== ids.itemId),
              deliveries: m.deliveries.filter(d => d.id !== ids.itemId),
            };
          }),
        };
      });
    });
  };
  
  if (!isInitialized) {
    return <div className="min-h-screen bg-slate-900" />; // Or a loading spinner
  }

  if (!currentUser) {
    // If no users exist, force admin sign-up. Otherwise default to sign-in.
    if (users.length === 0) {
      return (
        <SignUpScreen 
          onSignUp={handleInitialAdminSignUp} 
          t={t} 
          isInitialAdminSetup={true}
        />
      );
    }
    
    if (authScreen === 'signup') {
      return (
        <SignUpScreen 
          onSignUp={handleRegularSignUp} 
          t={t} 
          isInitialAdminSetup={false}
          onNavigateToSignIn={() => setAuthScreen('signin')}
        />
      );
    }

    return <SignInScreen onSignIn={handleSignIn} t={t} onNavigateToSignUp={() => setAuthScreen('signup')} />;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <AppHeader 
        currentUser={currentUser}
        onLogout={handleLogout}
        language={language}
        setLanguage={setLanguage}
        onOpenRecentlyDeleted={() => setIsRecentlyDeletedVisible(true)}
        t={t}
      />
      
      <main className="p-4 sm:p-6 lg:p-8 pt-24">
        {!selectedProject ? (
          <ProjectDashboard
            projects={projects}
            onSelectProject={setSelectedProjectId}
            onAddProject={() => setIsAddingProject(true)}
            onDeleteProject={handleDeleteProjectRequest}
            onToggleArchive={handleToggleArchiveProject}
            t={t}
            exchangeRate={exchangeRate}
            rateStatus={rateStatus}
            lastUpdated={lastUpdated}
            rateDate={rateDate}
            fetchExchangeRate={fetchExchangeRate}
            currentUser={currentUser}
            language={language}
          />
        ) : (
          <ProjectView
            project={selectedProject}
            onBackToDashboard={() => setSelectedProjectId(null)}
            exchangeRate={exchangeRate}
            rateStatus={rateStatus}
            lastUpdated={lastUpdated}
            rateDate={rateDate}
            fetchExchangeRate={fetchExchangeRate}
            t={t}
            currentUser={currentUser}
            allUsers={users}
            onInviteUser={(name, email, password) => handleInviteUserToProject(selectedProject.id, name, email, password)}
            onRemoveUser={handleRemoveUserFromProject}
            onUpdatePermissions={handleUpdateUserPermissions}
            // Pass handlers with projectId pre-filled
            onAddEntry={(materialId, data) => handleAddEntry(selectedProject.id, materialId, data)}
            onLogDelivery={(materialId, data) => handleLogDelivery(selectedProject.id, materialId, data)}
            onEditEntry={(materialId, entryId, data, user, reason) => handleEditEntry(selectedProject.id, materialId, entryId, data, user, reason)}
            onEditDelivery={(materialId, deliveryId, data, user, reason) => handleEditDelivery(selectedProject.id, materialId, deliveryId, data, user, reason)}
            onEditMaterial={(materialId, data, user, reason) => handleEditMaterial(selectedProject.id, materialId, data, user, reason)}
            onAddNewMaterial={(data) => handleAddNewMaterial(selectedProject.id, data)}
            onDeleteEntry={(materialId, entryId) => handleDeleteEntry(selectedProject.id, materialId, entryId)}
            onDeleteDelivery={(materialId, deliveryId) => handleDeleteDelivery(selectedProject.id, materialId, deliveryId)}
            onDeleteMaterial={(materialId) => handleDeleteMaterial(selectedProject.id, materialId)}
          />
        )}
      </main>

      {isAddingProject && (
        <AddProjectModal
          onClose={() => setIsAddingProject(false)}
          onSave={handleAddProject}
          t={t}
        />
      )}

      {projectToDelete && (
        <ConfirmationModal
          onClose={() => setProjectToDelete(null)}
          onConfirm={handleConfirmDeleteProject}
          title={t.deleteProject}
          message={t.deleteProjectConfirm.replace('{projectName}', projectToDelete.name || '')}
          t={t}
        />
      )}

      {isRecentlyDeletedVisible && (
        <RecentlyDeletedModal
          projects={projects}
          currentUser={currentUser}
          onClose={() => setIsRecentlyDeletedVisible(false)}
          onRestoreItem={handleRestoreItem}
          onPermanentlyDeleteItem={handlePermanentlyDeleteItem}
          t={t}
        />
      )}
    </div>
  );
}

export default App;