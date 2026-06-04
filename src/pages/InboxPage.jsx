import { useMemo, useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function InboxPage() {
  const { addActivity, addNotification, currentUser, messages, setMessages } = useApp();
  const [query, setQuery] = useState('');
  const [channel, setChannel] = useState('All');
  const [form, setForm] = useState({
    channel: 'Internal Mail',
    subject: '',
    body: '',
  });

  const filteredMessages = useMemo(() => {
    return messages.filter((message) => {
      const searchable = `${message.channel} ${message.subject} ${message.body} ${message.sender}`.toLowerCase();
      return searchable.includes(query.toLowerCase()) && (channel === 'All' || message.channel === channel);
    });
  }, [channel, messages, query]);

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const sendMessage = (event) => {
    event.preventDefault();
    const message = {
      id: `MSG-${Date.now().toString().slice(-4)}`,
      ...form,
      sender: currentUser.role,
      time: 'Just now',
    };
    setMessages((items) => [message, ...items]);
    addActivity(`New internal message sent: ${message.subject}`, currentUser.role);
    addNotification('New internal message received', `${message.subject} from ${currentUser.role}.`, 'Message');
    setForm({ channel: 'Internal Mail', subject: '', body: '' });
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        description="Internal mail, chats, and team messages with realtime-ready notifications."
        eyebrow="Communication"
        title="Inbox"
      />

      <section className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <form className="surface p-5" onSubmit={sendMessage}>
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">Send Message</h2>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="label mb-2 block">Channel</span>
              <select className="field" onChange={(event) => updateForm('channel', event.target.value)} value={form.channel}>
                {['Internal Mail', 'Chat', 'Team Message'].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label mb-2 block">Subject</span>
              <input className="field" onChange={(event) => updateForm('subject', event.target.value)} required value={form.subject} />
            </label>
            <label className="block">
              <span className="label mb-2 block">Message</span>
              <textarea className="field min-h-28 resize-y" onChange={(event) => updateForm('body', event.target.value)} required value={form.body} />
            </label>
            <Button className="w-full" icon="plus" type="submit">
              Send Message
            </Button>
          </div>
        </form>

        <section className="surface overflow-hidden">
          <div className="grid gap-3 border-b border-slate-200 p-5 dark:border-slate-800 md:grid-cols-[1fr_180px]">
            <label className="relative block">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="field pl-9" onChange={(event) => setQuery(event.target.value)} placeholder="Search inbox" value={query} />
            </label>
            <select className="field" onChange={(event) => setChannel(event.target.value)} value={channel}>
              {['All', 'Internal Mail', 'Chat', 'Team Message'].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredMessages.map((message) => (
              <article className="p-5" key={message.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-slate-950 dark:text-white">{message.subject}</h2>
                  <Badge tone="info">{message.channel}</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message.body}</p>
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  {message.sender} | {message.time}
                </p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
