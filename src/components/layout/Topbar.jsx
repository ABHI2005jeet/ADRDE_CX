import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import adrdeLogo from '../../assets/adrde-logo-real.png';
import drdoLogo from '../../assets/drdo-logo.svg';
import { useApp } from '../../context/AppContext.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';

const navItems = [
  {
    id: 'dashboard',
    label: 'Home',
    page: 'dashboard',
    items: [
      { label: 'Portal Home', page: 'dashboard' },
      { label: 'Activity Feed', page: 'dashboard' },
      { label: 'Profile', page: 'profile' },
    ],
  },
  {
    id: 'meetings',
    label: 'Meetings',
    page: 'meetings',
    items: [
      { label: 'Create Meeting', page: 'meetings' },
      { label: 'Upcoming Meetings', page: 'meetings' },
      { label: 'Calendar View', page: 'calendar' },
      { label: 'Timeline View', page: 'timeline' },
      { label: 'Meeting Reports', page: 'reports' },
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    page: 'documents',
    items: [
      { label: 'Upload Documents', page: 'documents' },
      { label: 'View Documents', page: 'documents' },
      { label: 'Archive', page: 'documents' },
    ],
  },
  {
    id: 'letters',
    label: 'Letters',
    page: 'letters',
    items: [
      { label: 'Incoming Letters', page: 'letters' },
      { label: 'Outgoing Letters', page: 'letters' },
      { label: 'Draft Letters', page: 'letters' },
    ],
  },
  {
    id: 'inventory',
    label: 'Inventory',
    page: 'inventory',
    items: [
      { label: 'Assets', page: 'inventory' },
      { label: 'Equipment', page: 'inventory' },
      { label: 'Requests', page: 'inventory' },
      { label: 'Tracking', page: 'inventory' },
    ],
  },
  {
    id: 'users',
    label: 'Users',
    page: 'users',
    items: [
      { label: 'User Management', page: 'users' },
      { label: 'Roles', page: 'users' },
      { label: 'Permissions', page: 'users' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    page: 'reports',
    items: [
      { label: 'Monthly Reports', page: 'reports' },
      { label: 'Activity Reports', page: 'reports' },
      { label: 'Download Reports', page: 'reports' },
    ],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    page: 'notifications',
    items: [
      { label: 'Alerts', page: 'notifications' },
      { label: 'Updates', page: 'notifications' },
      { label: 'Messages', page: 'notifications' },
    ],
  },
  {
    id: 'inbox',
    label: 'Inbox',
    page: 'inbox',
    items: [
      { label: 'Internal Mail', page: 'inbox' },
      { label: 'Chats', page: 'inbox' },
      { label: 'Team Messages', page: 'inbox' },
    ],
  },
];

const activeGroups = {
  dashboard: ['dashboard', 'profile'],
  meetings: ['meetings', 'calendar', 'timeline'],
  documents: ['documents'],
  letters: ['letters'],
  inventory: ['inventory'],
  users: ['users', 'access'],
  reports: ['reports'],
  notifications: ['notifications'],
  inbox: ['inbox'],
};

const pagePaths = {
  dashboard: '/',
  meetings: '/meetings',
  agendas: '/agendas',
  calendar: '/calendar',
  timeline: '/timeline',
  documents: '/documents',
  letters: '/letters',
  inventory: '/inventory',
  users: '/users',
  access: '/users',
  reports: '/reports',
  notifications: '/notifications',
  inbox: '/inbox',
  profile: '/profile',
};

const portalTargets = [
  { label: 'Dashboard Home', page: 'dashboard' },
  { label: 'Create Meeting', page: 'meetings' },
  { label: 'Upcoming Meetings', page: 'meetings' },
  { label: 'Calendar View', page: 'calendar' },
  { label: 'Timeline View', page: 'timeline' },
  { label: 'Upload Documents', page: 'documents' },
  { label: 'View Documents', page: 'documents' },
  { label: 'Incoming Letters', page: 'letters' },
  { label: 'Outgoing Letters', page: 'letters' },
  { label: 'Draft Letters', page: 'letters' },
  { label: 'Inventory Assets', page: 'inventory' },
  { label: 'Inventory Requests', page: 'inventory' },
  { label: 'User Management', page: 'users' },
  { label: 'Roles and Permissions', page: 'users' },
  { label: 'Reports', page: 'reports' },
  { label: 'Notifications', page: 'notifications' },
  { label: 'Internal Mail', page: 'inbox' },
  { label: 'Chats', page: 'inbox' },
  { label: 'Team Messages', page: 'inbox' },
  { label: 'Profile', page: 'profile' },
];

export default function Topbar() {
  const { activePage, currentUser, logout, setActivePage, theme, toggleTheme } = useApp();
  const routerNavigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return portalTargets.slice(0, 5);
    return portalTargets
      .filter((target) => target.label.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 6);
  }, [searchQuery]);

  const navigate = (page) => {
    setActivePage(page);
    setOpenMenu(null);
    setSearchOpen(false);
    routerNavigate(pagePaths[page] || '/');
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const [target] = searchResults;
    if (target) {
      navigate(target.page);
      setSearchQuery(target.label);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-20 flex-col gap-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <button className="flex min-w-0 items-center gap-3 text-left" onClick={() => navigate('dashboard')} type="button">
            <img src={drdoLogo} alt="DRDO logo placeholder" className="h-11 w-11 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900" />
            <img src={adrdeLogo} alt="ADRDE logo" className="h-11 w-16 rounded-lg border border-slate-200 bg-white object-contain p-1 dark:border-slate-700 dark:bg-slate-900" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold uppercase tracking-wide text-adrde-navy dark:text-white">
                ADRDE Agra Internal Dashboard Portal
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">DRDO inspired internal workflow portal</p>
            </div>
          </button>

          <form className="relative w-full max-w-xl lg:flex-1" onSubmit={submitSearch}>
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="field h-11 pl-9 pr-28"
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Search portal"
              value={searchQuery}
            />
            <button
              className="absolute right-1 top-1 rounded-md bg-adrde-navy px-3 py-2 text-xs font-semibold text-white transition hover:bg-adrde-blue dark:bg-blue-500 dark:hover:bg-blue-400"
              type="submit"
            >
              Search Portal
            </button>
            {searchOpen ? (
              <div className="absolute left-0 right-0 top-12 z-50 rounded-lg border border-slate-200 bg-white p-2 shadow-soft dark:border-slate-700 dark:bg-slate-900">
                {searchResults.length ? (
                  searchResults.map((target) => (
                    <button
                      className="block w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      key={target.label}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setSearchQuery(target.label);
                        navigate(target.page);
                      }}
                      type="button"
                    >
                      {target.label}
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">No portal section found.</p>
                )}
              </div>
            ) : null}
          </form>

          <div className="flex items-center gap-2 self-end lg:self-auto">
            <Button icon={theme === 'dark' ? 'sun' : 'moon'} iconOnly onClick={toggleTheme} size="icon" variant="secondary">
              Toggle theme
            </Button>
            <div className="relative">
              <button
                className="flex items-center gap-3 rounded-md border border-slate-200 bg-white px-3 py-2 text-left text-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                onClick={() => setProfileOpen((value) => !value)}
                type="button"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-adrde-navy text-xs font-bold text-white dark:bg-blue-500">
                  {currentUser.name
                    .split(' ')
                    .map((part) => part[0])
                    .join('')
                    .slice(0, 2)}
                </span>
                <span className="hidden sm:block">
                  <span className="block font-semibold text-slate-900 dark:text-white">{currentUser.name}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{currentUser.role}</span>
                </span>
                <Icon name="chevronRight" className={`h-4 w-4 transition ${profileOpen ? 'rotate-90' : ''}`} />
              </button>
              {profileOpen ? (
                <div className="absolute right-0 mt-2 w-72 rounded-lg border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">{currentUser.name}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{currentUser.role}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{currentUser.department}</p>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <Button onClick={() => { setProfileOpen(false); navigate('profile'); }} size="sm" variant="secondary">
                      Profile
                    </Button>
                    <Button onClick={() => { setProfileOpen(false); navigate('profile'); }} size="sm" variant="secondary">
                      Settings
                    </Button>
                    <Button icon="logout" onClick={logout} size="sm" variant="ghost">
                      Logout
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <nav className="flex flex-wrap gap-1 border-t border-slate-100 py-2 dark:border-slate-800">
          {navItems.map((item) => {
            const active = activeGroups[item.id]?.includes(activePage);
            const open = openMenu === item.id;
            return (
              <div key={item.id} className="relative shrink-0">
                <button
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${
                    active
                      ? 'bg-adrde-navy text-white dark:bg-blue-500'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'
                  }`}
                  onClick={() => setOpenMenu(open ? null : item.id)}
                  type="button"
                >
                  {item.label}
                  <Icon name="chevronRight" className={`h-3.5 w-3.5 transition ${open ? 'rotate-90' : ''}`} />
                </button>
                {open ? (
                  <div className="absolute left-0 top-11 z-40 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-soft dark:border-slate-700 dark:bg-slate-900">
                    {item.items.map((child) => (
                      <button
                        className="block w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        key={child.label}
                        onClick={() => navigate(child.page)}
                        type="button"
                      >
                        {child.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
