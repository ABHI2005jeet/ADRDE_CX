import { useMemo, useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PermissionNotice from '../components/ui/PermissionNotice.jsx';
import { useApp } from '../context/AppContext.jsx';
import { formatDate, priorityTone } from '../utils/formatters.js';
import { can } from '../utils/permissions.js';

const emptyForm = {
  id: '',
  title: '',
  date: '',
  time: '',
  venue: '',
  priority: 'Medium',
  description: '',
};

export default function MeetingsPage() {
  const { addActivity, addNotification, currentUser, meetings, setMeetings } = useApp();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const canCreate = can(currentUser, 'create_meeting');
  const canEdit = can(currentUser, 'edit_meeting');
  const canDelete = can(currentUser, 'delete_meeting');

  const sortedMeetings = useMemo(
    () =>
      [...meetings]
        .filter((meeting) => {
          const searchable = `${meeting.id} ${meeting.title} ${meeting.venue} ${meeting.description}`.toLowerCase();
          return searchable.includes(query.toLowerCase()) && (priorityFilter === 'All' || meeting.priority === priorityFilter);
        })
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)),
    [meetings, priorityFilter, query],
  );

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!canCreate && !editingId) return;
    if (!canEdit && editingId) return;

    if (editingId) {
      setMeetings((items) => items.map((meeting) => (meeting.id === editingId ? { ...meeting, ...form } : meeting)));
      addActivity(`Meeting ${editingId} updated`);
      addNotification('Meeting modified', `${editingId} was updated by ${currentUser.role}.`, 'Meeting');
    } else {
      setMeetings((items) => [
        {
          ...form,
          attendees: ['Portal Secretariat', currentUser.department],
        },
        ...items,
      ]);
      addActivity(`Meeting ${form.id} created`);
      addNotification('Meeting created', `${form.id} scheduled by ${currentUser.role}.`, 'Meeting');
    }

    resetForm();
  };

  const startEdit = (meeting) => {
    setEditingId(meeting.id);
    setForm({
      id: meeting.id,
      title: meeting.title,
      date: meeting.date,
      time: meeting.time,
      venue: meeting.venue,
      priority: meeting.priority,
      description: meeting.description,
    });
  };

  const deleteMeeting = (meetingId) => {
    setMeetings((items) => items.filter((meeting) => meeting.id !== meetingId));
    addActivity(`Meeting ${meetingId} deleted`);
    addNotification('Meeting deleted', `${meetingId} removed from the schedule.`, 'Meeting');
    if (editingId === meetingId) resetForm();
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        description="Create, update, and maintain internal meeting schedules with priority and venue details."
        eyebrow="Scheduling"
        title="Meeting Management"
      />

      {!canCreate ? <PermissionNotice>Meeting creation is available to Para Head, Scientist, and Technical Engineer roles.</PermissionNotice> : null}

      <section className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <form className="surface p-5" onSubmit={handleSubmit}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">
              {editingId ? 'Edit Meeting' : 'Create Meeting'}
            </h2>
            {editingId ? (
              <Button onClick={resetForm} size="sm" type="button" variant="secondary">
                Cancel
              </Button>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label mb-2 block">Meeting ID</span>
              <input className="field" onChange={(event) => updateField('id', event.target.value)} required value={form.id} />
            </label>
            <label className="block">
              <span className="label mb-2 block">Priority</span>
              <select className="field" onChange={(event) => updateField('priority', event.target.value)} value={form.priority}>
                {['Critical', 'High', 'Medium', 'Low'].map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="label mb-2 block">Meeting Title</span>
              <input className="field" onChange={(event) => updateField('title', event.target.value)} required value={form.title} />
            </label>
            <label className="block">
              <span className="label mb-2 block">Date</span>
              <input className="field" onChange={(event) => updateField('date', event.target.value)} required type="date" value={form.date} />
            </label>
            <label className="block">
              <span className="label mb-2 block">Time</span>
              <input className="field" onChange={(event) => updateField('time', event.target.value)} required type="time" value={form.time} />
            </label>
            <label className="block sm:col-span-2">
              <span className="label mb-2 block">Venue</span>
              <input className="field" onChange={(event) => updateField('venue', event.target.value)} required value={form.venue} />
            </label>
            <label className="block sm:col-span-2">
              <span className="label mb-2 block">Description</span>
              <textarea
                className="field min-h-28 resize-y"
                onChange={(event) => updateField('description', event.target.value)}
                required
                value={form.description}
              />
            </label>
          </div>

          <Button
            className="mt-5 w-full sm:w-auto"
            disabled={editingId ? !canEdit : !canCreate}
            icon={editingId ? 'edit' : 'plus'}
            type="submit"
          >
            {editingId ? 'Update' : 'Create'}
          </Button>
        </form>

        <section className="space-y-4">
          <div className="surface grid gap-3 p-4 md:grid-cols-[1fr_180px]">
            <label className="relative block">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="field pl-9" onChange={(event) => setQuery(event.target.value)} placeholder="Search meetings" value={query} />
            </label>
            <select className="field" onChange={(event) => setPriorityFilter(event.target.value)} value={priorityFilter}>
              {['All', 'Critical', 'High', 'Medium', 'Low'].map((priority) => (
                <option key={priority} value={priority}>
                  {priority} Priority
                </option>
              ))}
            </select>
          </div>

          {sortedMeetings.map((meeting) => (
            <article key={meeting.id} className="surface p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge tone={priorityTone(meeting.priority)}>{meeting.priority}</Badge>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{meeting.id}</span>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-950 dark:text-white">{meeting.title}</h2>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{meeting.description}</p>
                  <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                    {formatDate(meeting.date)} | {meeting.time} | {meeting.venue}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button disabled={!canEdit} icon="edit" onClick={() => startEdit(meeting)} size="sm" variant="secondary">
                    Edit
                  </Button>
                  <Button disabled={!canDelete} icon="trash" onClick={() => deleteMeeting(meeting.id)} size="sm" variant="danger">
                    Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </section>
      </section>
    </div>
  );
}
