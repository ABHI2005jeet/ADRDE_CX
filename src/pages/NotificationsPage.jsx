import { useMemo, useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';

const typeTone = {
  Meeting: 'info',
  Agenda: 'success',
  Action: 'warning',
  Document: 'neutral',
  Letter: 'info',
  Inventory: 'warning',
  User: 'success',
  Update: 'neutral',
};

export default function NotificationsPage() {
  const { addNotification, currentUser, notifications } = useApp();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const searchable = `${item.title} ${item.message} ${item.type}`.toLowerCase();
      return searchable.includes(query.toLowerCase()) && (type === 'All' || item.type === type);
    });
  }, [notifications, query, type]);

  const types = ['All', ...Array.from(new Set(notifications.map((item) => item.type)))];

  const createMockUpdate = () => {
    addNotification('Portal update', `${currentUser.role} reviewed workflow notifications.`, 'Update');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        actions={
          <Button icon="bell" onClick={createMockUpdate} variant="secondary">
            Add Update
          </Button>
        }
        description="Search and review system alerts, updates, and messages."
        eyebrow="Alerts"
        title="Notifications"
      />

      <section className="surface overflow-hidden">
        <div className="grid gap-3 border-b border-slate-200 p-5 dark:border-slate-800 md:grid-cols-[1fr_220px]">
          <label className="relative block">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="field pl-9"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search notifications"
              value={query}
            />
          </label>
          <select className="field" onChange={(event) => setType(event.target.value)} value={type}>
            {types.map((item) => (
              <option key={item} value={item}>
                {item} Type
              </option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {filteredNotifications.map((item) => (
            <article key={item.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-adrde-navy dark:text-slate-100">{item.title}</h2>
                  <Badge tone={typeTone[item.type] || 'neutral'}>{item.type}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{item.message}</p>
              </div>
              <p className="shrink-0 text-xs text-slate-500">{item.time}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
