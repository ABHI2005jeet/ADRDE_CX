function addSection(doc, title, lines, y) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(title, 18, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const text = Array.isArray(lines) ? lines : [lines];
  const wrapped = text.flatMap((line) => doc.splitTextToSize(String(line || '-'), 174));
  doc.text(wrapped, 18, y + 8);
  return y + 12 + wrapped.length * 5;
}

export async function downloadMeetingReport({ meeting, attendees = [], agendas = [], summary = '' }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const generatedAt = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  doc.setFillColor(12, 45, 86);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('ADRDE Agra Internal Meeting Report', 18, 17);

  doc.setTextColor(33, 37, 41);
  doc.setFontSize(11);
  doc.text(`Generated: ${generatedAt}`, 18, 38);
  doc.text(`Meeting ID: ${meeting.id}`, 18, 46);
  doc.text(`Title: ${meeting.title}`, 18, 54);
  doc.text(`Date/Time: ${meeting.date} ${meeting.time}`, 18, 62);
  doc.text(`Venue: ${meeting.venue}`, 18, 70);
  doc.text(`Status: ${meeting.status || 'Draft'}`, 18, 78);

  let y = 92;
  y = addSection(doc, 'Participants', attendees.join(', '), y);
  y = addSection(
    doc,
    'Agenda',
    agendas.length ? agendas.map((agenda, index) => `${index + 1}. ${agenda.topic} - ${agenda.status}`) : 'No agenda items attached.',
    y + 4,
  );
  y = addSection(doc, 'Summary', summary || meeting.description || 'No summary entered.', y + 4);
  y = addSection(doc, 'Approval Details', meeting.approvalDetails || 'Workflow data is stored with the meeting record when approvals are completed.', y + 4);

  if (y > 260) {
    doc.addPage();
    y = 24;
  }
  doc.setDrawColor(190, 198, 210);
  doc.line(18, y + 8, 192, y + 8);
  doc.setFontSize(9);
  doc.setTextColor(90, 99, 112);
  doc.text('ADRDE Agra - Internal monitoring and workflow management portal', 18, y + 16);

  doc.save(`${meeting.id || 'meeting'}-report.pdf`);
}
