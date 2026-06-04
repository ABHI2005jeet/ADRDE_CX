import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import {
  forgotPassword as forgotPasswordApi,
  loginUser,
  registerUser,
  resetPassword as resetPasswordApi,
  updateUserProfile,
} from '../services/authApi.js';
import { buildRoleProfile, fakeLogin, portalRoles } from '../services/authService.js';
import { disconnectSocket, getSocket } from '../services/socketService.js';
import { fetchPortalState, savePortalState } from '../services/stateApi.js';
import {
  activities as activitySeed,
  agendas as agendaSeed,
  documents as documentSeed,
  inventory as inventorySeed,
  letters as letterSeed,
  messages as messageSeed,
  meetings as meetingSeed,
  notifications as notificationSeed,
  users as userSeed,
} from '../mockData/index.js';

const AppContext = createContext(null);

function normalizeUser(user) {
  if (!user) return null;
  return {
    ...user,
    id: user.id || user._id,
    name: user.name || user.fullName || 'ADRDE User',
    employeeId: user.employeeId || '',
    role: user.role || 'Intern',
    department: user.department || '',
    email: user.email || '',
    phone: user.phone || user.contact || '',
    contact: user.contact || user.phone || '',
  };
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('adrde-theme', 'light');
  const [token, setToken] = useLocalStorage('adrde-token', '');
  const [currentUser, setCurrentUser] = useLocalStorage('adrde-current-user', null);
  const [activePage, setActivePage] = useLocalStorage('adrde-active-page', 'dashboard');
  const [meetings, setMeetingsState] = useLocalStorage('adrde-meetings', meetingSeed);
  const [agendas, setAgendasState] = useLocalStorage('adrde-agendas', agendaSeed);
  const [documents, setDocumentsState] = useLocalStorage('adrde-documents', documentSeed);
  const [letters, setLettersState] = useLocalStorage('adrde-letters', letterSeed);
  const [inventory, setInventoryState] = useLocalStorage('adrde-inventory', inventorySeed);
  const [messages, setMessagesState] = useLocalStorage('adrde-messages', messageSeed);
  const [notifications, setNotificationsState] = useLocalStorage('adrde-notifications', notificationSeed);
  const [activities, setActivitiesState] = useLocalStorage('adrde-activities', activitySeed);
  const [users, setUsersState] = useLocalStorage('adrde-users', userSeed);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    if (currentUser && currentUser.role !== 'Admin' && !portalRoles.includes(currentUser.role)) {
      setCurrentUser(null);
      setToken('');
    }
  }, [currentUser, setCurrentUser, setToken]);

  const pushToast = (message, type = 'info') => {
    const toast = { id: Date.now(), message, type };
    setToasts((items) => [toast, ...items].slice(0, 4));
    window.setTimeout(() => {
      setToasts((items) => items.filter((item) => item.id !== toast.id));
    }, 3500);
  };

  const syncState = async (patch) => {
    if (!token) return;
    try {
      await savePortalState(patch);
    } catch {
      // Local storage remains the offline-safe fallback.
    }
  };

  const makePersistentSetter = (key, setter) => (updater) => {
    setter((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      syncState({ [key]: next });
      return next;
    });
  };

  const setMeetings = makePersistentSetter('meetings', setMeetingsState);
  const setAgendas = makePersistentSetter('agendas', setAgendasState);
  const setDocuments = makePersistentSetter('documents', setDocumentsState);
  const setLetters = makePersistentSetter('letters', setLettersState);
  const setInventory = makePersistentSetter('inventory', setInventoryState);
  const setMessages = makePersistentSetter('messages', setMessagesState);
  const setNotifications = makePersistentSetter('notifications', setNotificationsState);
  const setActivities = makePersistentSetter('activities', setActivitiesState);
  const setUsers = makePersistentSetter('users', setUsersState);

  useEffect(() => {
    if (!token || !currentUser) return;

    let active = true;
    fetchPortalState()
      .then(({ state }) => {
        if (!active || !state) return;
        if (state.meetings) setMeetingsState(state.meetings);
        if (state.agendas) setAgendasState(state.agendas);
        if (state.documents) setDocumentsState(state.documents);
        if (state.letters) setLettersState(state.letters);
        if (state.inventory) setInventoryState(state.inventory);
        if (state.messages) setMessagesState(state.messages);
        if (state.notifications) setNotificationsState(state.notifications);
        if (state.activities) setActivitiesState(state.activities);
        if (state.users) setUsersState(state.users);
      })
      .catch(() => {});

    const socket = getSocket(currentUser.id);
    socket.on('notification', (notification) => {
      const item = {
        id: `N-${Date.now()}`,
        title: notification.title || 'Update',
        message: notification.message || '',
        time: 'Just now',
        type: notification.type || 'Update',
      };
      setNotificationsState((items) => [item, ...items]);
      pushToast(item.title, 'info');
    });
    socket.on('state-updated', (state) => {
      if (state?.notifications) setNotificationsState(state.notifications);
      if (state?.activities) setActivitiesState(state.activities);
    });

    return () => {
      active = false;
      socket.off('notification');
      socket.off('state-updated');
    };
  }, [
    currentUser,
    setActivitiesState,
    setAgendasState,
    setDocumentsState,
    setInventoryState,
    setLettersState,
    setMeetingsState,
    setMessagesState,
    setNotificationsState,
    setUsersState,
    token,
  ]);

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

  const login = async (credentials) => {
    setLoading(true);
    try {
      const response = await loginUser({
        identifier: credentials.employeeId || credentials.email,
        employeeId: credentials.employeeId,
        password: credentials.password,
      });
      window.localStorage.setItem('adrde-token', response.token);
      let user = normalizeUser(response.user);
      if (credentials.displayName && credentials.displayName !== user.name) {
        try {
          const updated = await updateUserProfile({ fullName: credentials.displayName });
          user = normalizeUser(updated.user);
        } catch {
          user = { ...user, name: credentials.displayName };
        }
      }
      setToken(response.token);
      setCurrentUser(user);
      window.localStorage.setItem(
        'adrde-last-login',
        JSON.stringify({ displayName: user.name, employeeId: user.employeeId, role: user.role }),
      );
      setActivePage('dashboard');
      addActivity(`User login activity: ${user.name}`, user.role);
      pushToast(`Welcome ${user.name}`, 'success');
      return { ok: true };
    } catch (error) {
      const fallbackUser = fakeLogin(credentials);
      setCurrentUser(fallbackUser);
      setToken('');
      setActivePage('dashboard');
      addActivity(`Offline login activity: ${fallbackUser.name}`, fallbackUser.role);
      pushToast(error.response?.data?.message || 'Backend offline. Using local mock session.', 'warning');
      return { ok: false, error: error.response?.data?.message || error.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const response = await registerUser(payload);
      const user = normalizeUser(response.user);
      setToken(response.token);
      setCurrentUser(user);
      setActivePage('dashboard');
      pushToast('Registration successful', 'success');
      return { ok: true };
    } catch (error) {
      pushToast(error.response?.data?.message || 'Registration failed', 'error');
      return { ok: false, error: error.response?.data?.message || error.message };
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (payload) => {
    try {
      const response = await forgotPasswordApi(payload);
      pushToast('Reset token generated', 'success');
      return { ok: true, ...response };
    } catch (error) {
      pushToast(error.response?.data?.message || 'Could not generate reset token', 'error');
      return { ok: false, error: error.response?.data?.message || error.message };
    }
  };

  const resetPassword = async (payload) => {
    try {
      const response = await resetPasswordApi(payload);
      pushToast('Password reset successful', 'success');
      return { ok: true, ...response };
    } catch (error) {
      pushToast(error.response?.data?.message || 'Password reset failed', 'error');
      return { ok: false, error: error.response?.data?.message || error.message };
    }
  };

  const updateProfile = async (payload) => {
    try {
      const response = token ? await updateUserProfile(payload) : { user: { ...currentUser, ...payload, name: payload.fullName || currentUser.name } };
      const user = normalizeUser(response.user);
      setCurrentUser(user);
      pushToast('Profile updated', 'success');
      return { ok: true };
    } catch (error) {
      pushToast(error.response?.data?.message || 'Profile update failed', 'error');
      return { ok: false };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setToken('');
    disconnectSocket();
    setActivePage('dashboard');
  };

  const switchRole = (role) => {
    const nextUser = buildRoleProfile(role, currentUser?.employeeId, currentUser?.name);
    setCurrentUser(nextUser);
    addActivity(`Role switched to ${role}`, 'System');
    addNotification('Role switched', `Current mock session changed to ${role}.`, 'User');
  };

  const toggleTheme = () => setTheme((value) => (value === 'dark' ? 'light' : 'dark'));

  const value = useMemo(
    () => ({
      theme,
      token,
      currentUser,
      activePage,
      meetings,
      agendas,
      documents,
      letters,
      inventory,
      messages,
      notifications,
      activities,
      users,
      loading,
      toasts,
      login,
      register,
      forgotPassword,
      resetPassword,
      updateProfile,
      logout,
      toggleTheme,
      setActivePage,
      setMeetings,
      setAgendas,
      setDocuments,
      setLetters,
      setInventory,
      setMessages,
      setNotifications,
      setUsers,
      addActivity,
      addNotification,
      switchRole,
      pushToast,
    }),
    [theme, token, currentUser, activePage, meetings, agendas, documents, letters, inventory, messages, notifications, activities, users, loading, toasts],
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
