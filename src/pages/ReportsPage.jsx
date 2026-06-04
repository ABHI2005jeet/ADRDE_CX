import { useMemo, useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PermissionNotice from '../components/ui/PermissionNotice.jsx';
import { useApp } from '../context/AppContext.jsx';
import { downloadMeetingReport } from '../services/reportService.js';
import { formatDate } from '../utils/formatters.js';
import { can } from '../utils/permissions.js';

export default function ReportsPage() {
  const { agendas, currentUser, meetings } = useApp();
  const [meetingId, setMeetingId] = useState(meetings[0]?.id || '');
  const canViewReports = can(currentUser, 'view_reports');
  const canDownloadReports = can(currentUser, 'download_reports');
  const selectedMeeting = meetings.find((meeting) => meeting.id === meetingId) || meetings[0];
  const meetingAgendas = useMemo(
    () => agendas.filter((agenda) => agenda.meetingId === selectedMeeting?.id),
    [agendas, selectedMeeting],
  );
  const summary =
    'The meeting reviewed pending agenda items, department action ownership, document status, and reporting milestones for the internal workflow.';

  const downloadReport = async () => {
    await downloadMeetingReport({
      meeting: selectedMeeting,
      attendees: selectedMeeting.attendees,
      agendas: meetingAgendas,
      summary,
    });
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        description="Generate a downloadable meeting report using mock meeting, attendee, agenda, and summary data."
        eyebrow="Reports"
        title="Downloadable Report System"
      />

      {!canViewReports ? <PermissionNotice>Reports are available to Para Head, Scientist, Technical Engineer, and Staff roles.</PermissionNotice> : null}

      {canViewReports && selectedMeeting ? (
        <section className="mt-6 grid gap-6 xl:grid-cols-[360px_1fr]">
          <aside className="surface p-5">
            <label className="block">
              <span className="label mb-2 block">Meeting</span>
              <select className="field" onChange={(event) => setMeetingId(event.target.value)} value={meetingId}>
                {meetings.map((meeting) => (
                  <option key={meeting.id} value={meeting.id}>
                    {meeting.id} - {meeting.title}
                  </option>
                ))}
              </select>
            </label>
            <Button
              className="mt-5 w-full"
              disabled={!canDownloadReports}
              icon="download"
              onClick={downloadReport}
              variant="primary"
            >
              Download PDF
            </Button>
          </aside>

          <article className="surface p-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="label mb-2">{selectedMeeting.id}</p>
                <h2 className="text-2xl font-bold text-slate-950 dark:text-white">{selectedMeeting.title}</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {formatDate(selectedMeeting.date)} | {selectedMeeting.time} | {selectedMeeting.venue}
                </p>
              </div>
              <Badge tone="info">Mock PDF Report</Badge>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <section>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Attendees</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedMeeting.attendees.map((attendee) => (
                    <Badge key={attendee} tone="neutral">
                      {attendee}
                    </Badge>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Agenda</h3>
                <div className="mt-3 space-y-3">
                  {meetingAgendas.map((agenda) => (
                    <div key={agenda.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{agenda.topic}</p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {agenda.department} | {agenda.status}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section className="mt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Summary</h3>
              <p className="mt-3 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-700 dark:bg-slate-950 dark:text-slate-200">
                {summary}
              </p>
            </section>
          </article>
        </section>
      ) : null}
    </div>
  );
}
