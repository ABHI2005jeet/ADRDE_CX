import { useMemo, useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PermissionNotice from '../components/ui/PermissionNotice.jsx';
import { useApp } from '../context/AppContext.jsx';
import { formatDate } from '../utils/formatters.js';
import { can } from '../utils/permissions.js';

const emptyLetter = {
  subject: '',
  type: 'Incoming',
  department: 'Systems Research',
  status: 'Draft',
};

const statusTone = {
  Approved: 'success',
  Pending: 'warning',
  Draft: 'neutral',
};

export default function LettersPage() {
  const { addActivity, addNotification, currentUser, letters, setLetters } = useApp();
  const [form, setForm] = useState(emptyLetter);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [status, setStatus] = useState('All');
  const canCreate = can(currentUser, 'create_letter');
  const canApprove = can(currentUser, 'approve_letter');

  const filteredLetters = useMemo(() => {
    return letters.filter((letter) => {
      const searchable = `${letter.id} ${letter.subject} ${letter.department} ${letter.owner}`.toLowerCase();
      return (
        searchable.includes(query.toLowerCase()) &&
        (type === 'All' || letter.type === type) &&
        (status === 'All' || letter.status === status)
      );
    });
  }, [letters, query, status, type]);

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const createLetter = (event) => {
    event.preventDefault();
    if (!canCreate) return;

    const letter = {
      id: `LTR-${Date.now().toString().slice(-3)}`,
      ...form,
      date: new Date().toISOString().slice(0, 10),
      owner: currentUser.role,
    };

    setLetters((items) => [letter, ...items]);
    addActivity(`Letter created: ${letter.id}`, currentUser.role);
    addNotification('Letter created', `${letter.subject} added to the letters register.`, 'Letter');
    setForm(emptyLetter);
  };

  const approveLetter = (letterId) => {
    setLetters((items) => items.map((letter) => (letter.id === letterId ? { ...letter, status: 'Approved' } : letter)));
    addActivity(`Letter approved: ${letterId}`, currentUser.role);
    addNotification('Letter approved', `${letterId} approved by ${currentUser.role}.`, 'Letter');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        description="Create, track, search, and approve incoming, outgoing, and draft letters."
        eyebrow="Correspondence"
        title="Letters"
      />

      {!canCreate ? <PermissionNotice>Letter creation is available to Para Head, Scientist, Technical Engineer, and Staff roles.</PermissionNotice> : null}

      <section className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <form className="surface p-5" onSubmit={createLetter}>
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">Create Letter</h2>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="label mb-2 block">Subject</span>
              <input
                className="field"
                disabled={!canCreate}
                onChange={(event) => updateField('subject', event.target.value)}
                required
                value={form.subject}
              />
            </label>
            <label className="block">
              <span className="label mb-2 block">Type</span>
              <select className="field" disabled={!canCreate} onChange={(event) => updateField('type', event.target.value)} value={form.type}>
                {['Incoming', 'Outgoing', 'Draft'].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label mb-2 block">Department</span>
              <input
                className="field"
                disabled={!canCreate}
                onChange={(event) => updateField('department', event.target.value)}
                required
                value={form.department}
              />
            </label>
            <label className="block">
              <span className="label mb-2 block">Status</span>
              <select className="field" disabled={!canCreate} onChange={(event) => updateField('status', event.target.value)} value={form.status}>
                {['Draft', 'Pending', 'Approved'].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <Button className="w-full" disabled={!canCreate} icon="plus" type="submit">
              Create Letter
            </Button>
          </div>
        </form>

        <section className="surface overflow-hidden">
          <div className="grid gap-3 border-b border-slate-200 p-5 dark:border-slate-800 md:grid-cols-[1fr_160px_160px]">
            <label className="relative block">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="field pl-9" onChange={(event) => setQuery(event.target.value)} placeholder="Search letters" value={query} />
            </label>
            <select className="field" onChange={(event) => setType(event.target.value)} value={type}>
              {['All', 'Incoming', 'Outgoing', 'Draft'].map((item) => (
                <option key={item} value={item}>
                  {item} Type
                </option>
              ))}
            </select>
            <select className="field" onChange={(event) => setStatus(event.target.value)} value={status}>
              {['All', 'Draft', 'Pending', 'Approved'].map((item) => (
                <option key={item} value={item}>
                  {item} Status
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Letter ID</th>
                  <th className="px-5 py-3">Subject</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredLetters.map((letter) => (
                  <tr key={letter.id}>
                    <td className="px-5 py-4 text-sm font-semibold text-slate-900 dark:text-white">{letter.id}</td>
                    <td className="max-w-sm px-5 py-4 text-sm text-slate-700 dark:text-slate-200">{letter.subject}</td>
                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{letter.type}</td>
                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{letter.department}</td>
                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{formatDate(letter.date)}</td>
                    <td className="px-5 py-4">
                      <Badge tone={statusTone[letter.status] || 'neutral'}>{letter.status}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Button disabled={!canApprove || letter.status === 'Approved'} onClick={() => approveLetter(letter.id)} size="sm" variant="secondary">
                        Approve
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </div>
  );
}
