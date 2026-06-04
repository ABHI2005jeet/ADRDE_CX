import { useState } from 'react';
import ActivityFeed from '../components/dashboard/ActivityFeed.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';
import { tasks } from '../mockData/tasks.js';
import { formatDate } from '../utils/formatters.js';
import { can, permissionLabels, rolePermissions } from '../utils/permissions.js';

export default function ProfilePage() {
  const { addActivity, currentUser, updateProfile } = useApp();
  const [suggestion, setSuggestion] = useState('');
  const [profileForm, setProfileForm] = useState({
    fullName: currentUser.name,
    department: currentUser.department,
    contact: currentUser.contact || currentUser.phone || '',
  });
  const permissions = rolePermissions[currentUser.role] || [];

  const fields = [
    ['Name', currentUser.name],
    ['Employee ID', currentUser.employeeId],
    ['Department', currentUser.department],
    ['Role', currentUser.role],
    ['Email', currentUser.email],
    ['Phone', currentUser.phone],
  ];

  const submitSuggestion = () => {
    if (!suggestion.trim()) return;
    addActivity(`Suggestion submitted: ${suggestion.slice(0, 60)}`, currentUser.role);
    setSuggestion('');
  };

  const submitProfile = async (event) => {
    event.preventDefault();
    const result = await updateProfile(profileForm);
    if (result.ok) {
      addActivity(`Profile updated: ${profileForm.fullName}`, currentUser.role);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader description="Account details, contact information, and role workspace." eyebrow="Account" title="Profile Page" />

      <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <article className="surface p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-adrde-navy text-xl font-bold text-white dark:bg-blue-500">
              {currentUser.name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">{currentUser.name}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{currentUser.employeeId}</p>
            </div>
          </div>

          <dl className="mt-6 space-y-4">
            {fields.map(([label, value]) => (
              <div key={label}>
                <dt className="label mb-1">{label}</dt>
                <dd className="text-sm font-medium text-slate-800 dark:text-slate-100">{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <div className="space-y-6">
          <form className="surface p-6" onSubmit={submitProfile}>
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Edit Profile</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="label mb-2 block">Name</span>
                <input
                  className="field"
                  onChange={(event) => setProfileForm((current) => ({ ...current, fullName: event.target.value }))}
                  value={profileForm.fullName}
                />
              </label>
              <label className="block">
                <span className="label mb-2 block">Department</span>
                <input
                  className="field"
                  onChange={(event) => setProfileForm((current) => ({ ...current, department: event.target.value }))}
                  value={profileForm.department}
                />
              </label>
              <label className="block">
                <span className="label mb-2 block">Contact Info</span>
                <input
                  className="field"
                  onChange={(event) => setProfileForm((current) => ({ ...current, contact: event.target.value }))}
                  value={profileForm.contact}
                />
              </label>
            </div>
            <Button className="mt-4" icon="edit" type="submit">
              Save Profile
            </Button>
          </form>

          <article className="surface p-6">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Access Permissions</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {permissions.map((permission) => (
                <Badge key={permission} tone="success">
                  {permissionLabels[permission] || permission}
                </Badge>
              ))}
            </div>
          </article>

          {can(currentUser, 'manage_tasks') ? (
            <article className="surface p-6">
              <h2 className="text-base font-semibold text-slate-950 dark:text-white">Assigned Tasks</h2>
              <ul className="mt-4 space-y-2">
                {tasks.map((task) => (
                  <li key={task.id} className="rounded-md border border-slate-100 px-3 py-2 dark:border-slate-800">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{task.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Due {formatDate(task.dueDate)} | {task.status}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          ) : null}

          {can(currentUser, 'submit_suggestion') ? (
            <article className="surface p-6">
              <h2 className="text-base font-semibold text-slate-950 dark:text-white">Submit Suggestion</h2>
              <textarea
                className="field mt-4 min-h-28 resize-y"
                onChange={(event) => setSuggestion(event.target.value)}
                placeholder="Share agenda or process suggestions..."
                value={suggestion}
              />
              <Button className="mt-4" onClick={submitSuggestion} variant="primary">
                Submit
              </Button>
            </article>
          ) : null}

          <ActivityFeed limit={8} title="Recent Activity Feed" />
        </div>
      </section>
    </div>
  );
}
