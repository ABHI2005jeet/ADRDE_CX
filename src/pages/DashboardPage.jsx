import ActivityFeed from '../components/dashboard/ActivityFeed.jsx';
import BarChart from '../components/dashboard/BarChart.jsx';
import DonutChart from '../components/dashboard/DonutChart.jsx';
import ParticipationChart from '../components/dashboard/ParticipationChart.jsx';
import Badge from '../components/ui/Badge.jsx';
import ChartCard from '../components/ui/ChartCard.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import StatCard from '../components/ui/StatCard.jsx';
import { useApp } from '../context/AppContext.jsx';
import { departmentParticipation, monthlyMeetingTrend } from '../mockData/index.js';
import { can, permissionLabels, rolePermissions } from '../utils/permissions.js';

export default function DashboardPage() {
  const { activities, agendas, currentUser, documents, inventory, letters, meetings, notifications, setActivePage } = useApp();
  const today = new Date('2026-05-23T00:00:00');
  const upcomingMeetings = meetings.filter((meeting) => new Date(`${meeting.date}T00:00:00`) >= today).length;
  const participants = new Set(meetings.flatMap((meeting) => meeting.attendees)).size;
  const pendingActions =
    agendas.filter((agenda) => agenda.status === 'Pending').length +
    documents.filter((document) => document.status !== 'Approved').length +
    letters.filter((letter) => letter.status === 'Pending' || letter.status === 'Draft').length +
    inventory.filter((item) => item.status === 'Requested').length;
  const completedAgendas = agendas.filter((agenda) => agenda.status === 'Completed').length;
  const completion = Math.round((completedAgendas / agendas.length) * 100);
  const permissions = rolePermissions[currentUser.role] || [];

  return (
    <div className="animate-fade-in">
      <PageHeader
        description="Internal monitoring and workflow management portal"
        eyebrow="Internal portal"
        title="ADRDE Agra Internal Dashboard"
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard helper="Scheduled from mock data" icon="calendar" label="Upcoming Meetings" tone="navy" value={upcomingMeetings} />
        <StatCard helper="Across all active workflows" icon="agenda" label="Agendas" tone="blue" value={agendas.length} />
        <StatCard helper="Unique departments and groups" icon="users" label="Participants" tone="green" value={participants} />
        <StatCard helper="PDF, DOC, image records" icon="document" label="Documents" tone="slate" value={documents.length} />
        <StatCard helper="Workflow items needing review" icon="bell" label="Pending Actions" tone="amber" value={pendingActions} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <ChartCard subtitle="Weekly distribution for the current mock month" title="Meetings This Month">
          <BarChart data={monthlyMeetingTrend} />
        </ChartCard>
        <ChartCard subtitle="Completed agendas against total agenda pool" title="Agenda Completion">
          <DonutChart label="Completed" value={completion} />
        </ChartCard>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <ChartCard subtitle="Department participation statistics" title="Participation by Department">
          <ParticipationChart data={departmentParticipation} />
        </ChartCard>

        <div className="surface p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Notifications</h2>
            <button
              className="text-sm font-semibold text-adrde-blue hover:underline dark:text-blue-300"
              onClick={() => setActivePage('notifications')}
            >
              View all
            </button>
          </div>
          <div className="space-y-4">
            {notifications.slice(0, 3).map((notification) => (
              <div key={notification.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{notification.title}</p>
                  <Badge tone="info">{notification.type}</Badge>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{notification.message}</p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{notification.time}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="surface p-5">
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">Role Workspace</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{currentUser.role} permissions</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {permissions.map((permission) => (
              <Badge key={permission} tone={can(currentUser, permission) ? 'success' : 'neutral'}>
                {permissionLabels[permission] || permission}
              </Badge>
            ))}
          </div>
        </div>
        <ActivityFeed activities={activities.slice(0, 5)} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="surface p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Calendar Snapshot</h2>
            <button
              className="text-sm font-semibold text-adrde-blue hover:underline dark:text-blue-300"
              onClick={() => setActivePage('calendar')}
            >
              Open calendar
            </button>
          </div>
          <div className="space-y-3">
            {meetings.slice(0, 3).map((meeting) => (
              <div key={meeting.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{meeting.title}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {meeting.date} | {meeting.time} | {meeting.venue}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Workflow Timeline</h2>
            <button
              className="text-sm font-semibold text-adrde-blue hover:underline dark:text-blue-300"
              onClick={() => setActivePage('timeline')}
            >
              View timeline
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-5">
            {['Created', 'Uploaded', 'Approval', 'Conducted', 'Report'].map((step, index) => (
              <div key={step} className="rounded-lg border border-slate-200 p-3 text-center dark:border-slate-800">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-adrde-navy text-xs font-bold text-white dark:bg-blue-500">
                  {index + 1}
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
