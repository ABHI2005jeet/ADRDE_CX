import { useMemo, useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PermissionNotice from '../components/ui/PermissionNotice.jsx';
import { useApp } from '../context/AppContext.jsx';
import { portalRoles } from '../services/authService.js';
import { can, permissionLabels, rolePermissions } from '../utils/permissions.js';

export default function UsersPage() {
  const { currentUser, switchRole, users } = useApp();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('All');
  const canManage = can(currentUser, 'manage_users');
  const canSwitch = can(currentUser, 'switch_roles');
  const permissions = Object.keys(permissionLabels);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchable = `${user.id} ${user.name} ${user.role} ${user.department}`.toLowerCase();
      return searchable.includes(query.toLowerCase()) && (role === 'All' || user.role === role);
    });
  }, [query, role, users]);

  return (
    <div className="animate-fade-in">
      <PageHeader
        description="Mock user management, role switching, and permission matrix for portal access."
        eyebrow="Access"
        title="Users"
      />

      {!canManage ? <PermissionNotice>User management is restricted to Para Head in this prototype. The table is still visible for review.</PermissionNotice> : null}

      <section className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <aside className="space-y-6">
          <div className="surface p-5">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Current Session</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="label mb-1">Name</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">{currentUser.name}</dd>
              </div>
              <div>
                <dt className="label mb-1">Role</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">{currentUser.role}</dd>
              </div>
              <div>
                <dt className="label mb-1">Department</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">{currentUser.department}</dd>
              </div>
            </dl>

            <label className="mt-5 block">
              <span className="label mb-2 block">Role Switching</span>
              <select className="field" disabled={!canSwitch} onChange={(event) => switchRole(event.target.value)} value={currentUser.role}>
                {portalRoles.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            {!canSwitch ? <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Role switching is restricted for this session.</p> : null}
          </div>

          <div className="surface p-5">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Current Permissions</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {(rolePermissions[currentUser.role] || []).map((permission) => (
                <Badge key={permission} tone="success">
                  {permissionLabels[permission]}
                </Badge>
              ))}
            </div>
          </div>
        </aside>

        <section className="space-y-6">
          <div className="surface overflow-hidden">
            <div className="grid gap-3 border-b border-slate-200 p-5 dark:border-slate-800 md:grid-cols-[1fr_220px]">
              <label className="relative block">
                <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className="field pl-9" onChange={(event) => setQuery(event.target.value)} placeholder="Search users" value={query} />
              </label>
              <select className="field" onChange={(event) => setRole(event.target.value)} value={role}>
                {['All', ...portalRoles].map((item) => (
                  <option key={item} value={item}>
                    {item} Role
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left dark:divide-slate-800">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Department</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="px-5 py-4 text-sm font-semibold text-slate-900 dark:text-white">{user.name}</td>
                      <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{user.role}</td>
                      <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{user.department}</td>
                      <td className="px-5 py-4">
                        <Badge tone="success">{user.status}</Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Button disabled={!canSwitch} onClick={() => switchRole(user.role)} size="sm" variant="secondary">
                          Switch
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="surface overflow-hidden">
            <div className="border-b border-slate-200 p-5 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-950 dark:text-white">Permission Matrix</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
                <thead className="bg-slate-50 uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Permission</th>
                    {portalRoles.map((item) => (
                      <th key={item} className="px-4 py-3">
                        {item}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {permissions.map((permission) => (
                    <tr key={permission}>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{permissionLabels[permission]}</td>
                      {portalRoles.map((item) => (
                        <td key={item} className="px-4 py-3">
                          {rolePermissions[item]?.includes(permission) ? (
                            <Badge tone="success">Allowed</Badge>
                          ) : (
                            <Badge tone="neutral">Restricted</Badge>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </section>
    </div>
  );
}
