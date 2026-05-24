import Badge from '../components/ui/Badge.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PermissionNotice from '../components/ui/PermissionNotice.jsx';
import { useApp } from '../context/AppContext.jsx';
import { can, permissionLabels, rolePermissions } from '../utils/permissions.js';

const roles = ['Admin', 'Para Head', 'Staff', 'Employee'];
const permissions = Object.keys(permissionLabels);

export default function AccessPage() {
  const { currentUser, users } = useApp();
  const canManageUsers = can(currentUser, 'manage_users');

  return (
    <div className="animate-fade-in">
      <PageHeader
        description="Mock permission matrix for Admin, Para Head, Staff, and Employee roles."
        eyebrow="Governance"
        title="Role Based Access"
      />

      {!canManageUsers ? <PermissionNotice>User management is available to Admin users in this prototype.</PermissionNotice> : null}

      <section className="mt-6 grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className="surface overflow-hidden">
          <div className="border-b border-slate-200 p-5 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Access Matrix</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Permission</th>
                  {roles.map((role) => (
                    <th key={role} className="px-5 py-3">
                      {role}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {permissions.map((permission) => (
                  <tr key={permission}>
                    <td className="px-5 py-4 text-sm font-semibold text-slate-900 dark:text-white">
                      {permissionLabels[permission]}
                    </td>
                    {roles.map((role) => (
                      <td key={role} className="px-5 py-4">
                        {rolePermissions[role]?.includes(permission) ? (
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

        <aside className="surface p-5">
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">Mock Users</h2>
          <div className="mt-5 space-y-3">
            {users.map((user) => (
              <article key={user.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-950 dark:text-white">{user.name}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{user.department}</p>
                  </div>
                  <Badge tone={user.role === 'Admin' ? 'info' : 'neutral'}>{user.role}</Badge>
                </div>
                <p className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-300">{user.status}</p>
              </article>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}
