import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MeetingsPage from './pages/MeetingsPage.jsx';
import AgendaPage from './pages/AgendaPage.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import TimelinePage from './pages/TimelinePage.jsx';
import DocumentsPage from './pages/DocumentsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import LettersPage from './pages/LettersPage.jsx';
import InventoryPage from './pages/InventoryPage.jsx';
import UsersPage from './pages/UsersPage.jsx';
import InboxPage from './pages/InboxPage.jsx';
import PortalLayout from './layouts/PortalLayout.jsx';
import ToastHost from './components/ui/ToastHost.jsx';
import { useApp } from './context/AppContext.jsx';

const routes = [
  { path: '/', id: 'dashboard', element: <DashboardPage /> },
  { path: '/meetings', id: 'meetings', element: <MeetingsPage /> },
  { path: '/agendas', id: 'agendas', element: <AgendaPage /> },
  { path: '/calendar', id: 'calendar', element: <CalendarPage /> },
  { path: '/timeline', id: 'timeline', element: <TimelinePage /> },
  { path: '/documents', id: 'documents', element: <DocumentsPage /> },
  { path: '/letters', id: 'letters', element: <LettersPage /> },
  { path: '/inventory', id: 'inventory', element: <InventoryPage /> },
  { path: '/users', id: 'users', element: <UsersPage /> },
  { path: '/reports', id: 'reports', element: <ReportsPage /> },
  { path: '/notifications', id: 'notifications', element: <NotificationsPage /> },
  { path: '/inbox', id: 'inbox', element: <InboxPage /> },
  { path: '/profile', id: 'profile', element: <ProfilePage /> },
];

export default function App() {
  const { currentUser, setActivePage } = useApp();
  const location = useLocation();

  useEffect(() => {
    const match = routes.find((route) => route.path === location.pathname);
    if (match) setActivePage(match.id);
  }, [location.pathname, setActivePage]);

  if (!currentUser) {
    return (
      <>
        <LoginPage />
        <ToastHost />
      </>
    );
  }

  return (
    <>
      <PortalLayout>
        <Routes>
          {routes.map((route) => (
            <Route element={route.element} key={route.path} path={route.path} />
          ))}
          <Route element={<Navigate replace to="/" />} path="*" />
        </Routes>
      </PortalLayout>
      <ToastHost />
    </>
  );
}
