import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { buildRoleProfile, fakeLogin, portalRoles } from '../services/authService.js';
import {
  activities as activitySeed,
  agendas as agendaSeed,
  documents as documentSeed,
  inventory as inventorySeed,
  letters as letterSeed,
  meetings as meetingSeed,
  notifications as notificationSeed,
  users as userSeed,
} from '../mockData/index.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('adrde-theme', 'light');
  const [currentUser, setCurrentUser] = useLocalStorage('adrde-current-user', null);
  const [activePage, setActivePage] = useLocalStorage('adrde-active-page', 'dashboard');
  const [meetings, setMeetings] = useLocalStorage('adrde-meetings', meetingSeed);
  const [agendas, setAgendas] = useLocalStorage('adrde-agendas', agendaSeed);
  const [documents, setDocuments] = useLocalStorage('adrde-documents', documentSeed);
  const [letters, setLetters] = useLocalStorage('adrde-letters', letterSeed);
  const [inventory, setInventory] = useLocalStorage('adrde-inventory', inventorySeed);
  const [notifications, setNotifications] = useLocalStorage('adrde-notifications', notificationSeed);
  const [activities, setActivities] = useLocalStorage('adrde-activities', activitySeed);
  const [users] = useState(userSeed);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    if (currentUser && !portalRoles.includes(currentUser.role)) {
      setCurrentUser(null);
    }
  }, [currentUser, setCurrentUser]);

  const login = (credentials) => {
    const user = fakeLogin(credentials);
    setCurrentUser(user);
    window.localStorage.setItem(
      'adrde-last-login',
      JSON.stringify({
        displayName: user.name,
        employeeId: user.employeeId,
        role: user.role,
      }),
    );
    setActivePage('dashboard');
    addActivity(`User login activity: ${user.name}`, user.role);
  };

  const logout = () => {
    setCurrentUser(null);
    setActivePage('dashboard');
  };

  const toggleTheme = () => setTheme((value) => (value === 'dark' ? 'light' : 'dark'));

  const addNotification = (title, message, type = 'Update') => {
    setNotifications((items) => [
      {
        id: `N-${Date.now()}`,
        title,
        message,
        time: 'Just now',
        type,
      },
      ...items,
    ]);
  };

  const addActivity = (text, actor = currentUser?.role || 'System') => {
    setActivities((items) => [
      {
        id: `A-${Date.now()}`,
        text,
        actor,
        time: new Intl.DateTimeFormat('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date()),
      },
      ...items,
    ]);
  };

  const switchRole = (role) => {
    setCurrentUser(buildRoleProfile(role, currentUser?.employeeId, currentUser?.name));
    addActivity(`Role switched to ${role}`, 'System');
    addNotification('Role switched', `Current mock session changed to ${role}.`, 'User');
  };

  const value = useMemo(
    () => ({
      theme,
      currentUser,
      activePage,
      meetings,
      agendas,
      documents,
      letters,
      inventory,
      notifications,
      activities,
      users,
      login,
      logout,
      toggleTheme,
      setActivePage,
      setMeetings,
      setAgendas,
      setDocuments,
      setLetters,
      setInventory,
      setNotifications,
      addActivity,
      addNotification,
      switchRole,
    }),
    [theme, currentUser, activePage, meetings, agendas, documents, letters, inventory, notifications, activities, users],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return context;
}
