import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Search,
  X,
} from 'lucide-react';
import { JobRecord, JobType, NavSectionId, QueueRecord, ScheduleRecord } from '../types/flowqueue';

export function SubmitJobModal({
  open,
  onClose,
  queues,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  queues: QueueRecord[];
  onSubmit: (job: Omit<JobRecord, 'id' | 'attempts' | 'durationMs' | 'workerId' | 'createdAt' | 'attemptHistory' | 'events'>) => void;
}) {
  const [name, setName] = useState('Generate Monthly Customer Statement');
  const [type, setType] = useState<JobType>('report');
  const [queue, setQueue] = useState(queues[0]?.name || 'report-queue');
  const [priority, setPriority] = useState(2);
  const [maxAttempts, setMaxAttempts] = useState(4);
  const [backoffType, setBackoffType] = useState<'exponential' | 'fixed'>('exponential');
  const [backoffDelayMs, setBackoffDelayMs] = useState(5000);
  const [idempotencyKey, setIdempotencyKey] = useState(`fq-${Math.floor(10000 + Math.random() * 90000)}`);
  const [payloadText, setPayloadText] = useState(
    JSON.stringify({ reportType: 'monthly', format: 'pdf', notifyOnFinish: true }, null, 2)
  );
  const [payloadError, setPayloadError] = useState('');

  if (!open) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(payloadText);
      setPayloadError('');
      onSubmit({
        name: name.trim() || 'Untitled Background Job',
        type,
        queue,
        status: 'QUEUED',
        priority,
        maxAttempts,
        backoffType,
        backoffDelayMs,
        idempotencyKey: idempotencyKey.trim() || `fq-${Date.now()}`,
        submittedBy: 'dashboard-ui',
        payload: parsed,
      });
      onClose();
    } catch {
      setPayloadError('Payload must be valid JSON.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-[540px] rounded-2xl bg-white border border-[#E5E7EB] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ECEEF2] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#111315]">Submit Background Job</h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Enqueue an asynchronous task with retry and idempotency policies
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F4F5F7]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              Job Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm text-[#111315] focus:outline-none focus:border-[#141416]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Target Queue
              </label>
              <select
                value={queue}
                onChange={(e) => setQueue(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] bg-white text-sm text-[#111315] focus:outline-none focus:border-[#141416]"
              >
                {queues.map((q) => (
                  <option key={q.id} value={q.name}>
                    {q.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Job Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as JobType)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] bg-white text-sm text-[#111315] focus:outline-none focus:border-[#141416]"
              >
                <option value="email">Email Delivery</option>
                <option value="report">PDF Report</option>
                <option value="file">File Processing</option>
                <option value="notification">Notification</option>
                <option value="image">Image Transcoding</option>
                <option value="webhook">Webhook Dispatch</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Priority (1–10)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm tabular-nums focus:outline-none focus:border-[#141416]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Max Retries
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={maxAttempts}
                onChange={(e) => setMaxAttempts(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm tabular-nums focus:outline-none focus:border-[#141416]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Backoff (ms)
              </label>
              <input
                type="number"
                min={500}
                step={500}
                value={backoffDelayMs}
                onChange={(e) => setBackoffDelayMs(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm tabular-nums focus:outline-none focus:border-[#141416]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Backoff Strategy
              </label>
              <select
                value={backoffType}
                onChange={(e) => setBackoffType(e.target.value as 'exponential' | 'fixed')}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] bg-white text-sm text-[#111315] focus:outline-none focus:border-[#141416]"
              >
                <option value="exponential">Exponential</option>
                <option value="fixed">Fixed Interval</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Idempotency Key
              </label>
              <input
                type="text"
                value={idempotencyKey}
                onChange={(e) => setIdempotencyKey(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] font-mono text-xs text-[#111315] focus:outline-none focus:border-[#141416]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              JSON Payload
            </label>
            <textarea
              rows={4}
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] bg-[#F9FAFB] font-mono text-xs text-[#111315] focus:outline-none focus:border-[#141416]"
            />
            {payloadError && <p className="text-xs text-[#DC2626] mt-1">{payloadError}</p>}
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F5F6F8] whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A] whitespace-nowrap"
            >
              Enqueue Job
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateQueueModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string, concurrencyLimit: number) => void;
}) {
  const [name, setName] = useState('billing-sync-queue');
  const [description, setDescription] = useState('Invoice reconciliation & ledger webhooks');
  const [concurrency, setConcurrency] = useState(12);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim().toLowerCase().replace(/\s+/g, '-'), description.trim(), concurrency);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-[440px] rounded-2xl bg-white border border-[#E5E7EB] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ECEEF2] flex items-center justify-between">
          <h2 className="text-base font-bold text-[#111315]">Create Queue</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F4F5F7]">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">Queue Identifier</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] font-mono text-xs text-[#111315] focus:outline-none focus:border-[#141416]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm text-[#111315] focus:outline-none focus:border-[#141416]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">Concurrency Limit</label>
            <input
              type="number"
              min={1}
              max={100}
              value={concurrency}
              onChange={(e) => setConcurrency(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm tabular-nums focus:outline-none focus:border-[#141416]"
            />
          </div>
          <div className="pt-2 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F5F6F8]">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A]">
              Create Queue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateScheduleModal({
  open,
  onClose,
  queues,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  queues: QueueRecord[];
  onCreate: (schedule: Omit<ScheduleRecord, 'id' | 'lastRun'>) => void;
}) {
  const [name, setName] = useState('Nightly Warehouse Sync');
  const [queue, setQueue] = useState(queues[0]?.name || 'file-queue');
  const [mode, setMode] = useState<'Recurring' | 'One-time'>('Recurring');
  const [cronOrTime, setCronOrTime] = useState('0 3 * * *');
  const [timezone, setTimezone] = useState('UTC');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({
      name: name.trim() || 'Scheduled Job',
      queue,
      jobType: 'file',
      mode,
      cronOrTime,
      timezone,
      nextRun: mode === 'Recurring' ? 'Tomorrow, 03:00 UTC' : cronOrTime,
      status: 'Active',
      payload: { source: 'scheduler' },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-[460px] rounded-2xl bg-white border border-[#E5E7EB] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ECEEF2] flex items-center justify-between">
          <h2 className="text-base font-bold text-[#111315]">New Scheduled Job</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F4F5F7]">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">Schedule Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm focus:outline-none focus:border-[#141416]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">Queue</label>
              <select
                value={queue}
                onChange={(e) => setQueue(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] bg-white text-sm"
              >
                {queues.map((q) => (
                  <option key={q.id} value={q.name}>{q.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">Execution Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as 'Recurring' | 'One-time')}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] bg-white text-sm"
              >
                <option value="Recurring">Recurring (Cron)</option>
                <option value="One-time">One-time Delayed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {mode === 'Recurring' ? 'Cron Expression' : 'Run At'}
              </label>
              <input
                type="text"
                value={cronOrTime}
                onChange={(e) => setCronOrTime(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] bg-white text-sm"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="America/Los_Angeles">America/Los_Angeles</option>
                <option value="Europe/Berlin">Europe/Berlin</option>
              </select>
            </div>
          </div>
          <div className="pt-2 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F5F6F8]">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A]">
              Save Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ConfirmActionModal({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-[400px] rounded-2xl bg-white border border-[#E5E7EB] shadow-2xl p-6">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#111315]">{title}</h3>
            <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F5F6F8] whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-3.5 py-2 rounded-lg bg-[#DC2626] text-xs font-medium text-white hover:bg-[#B91C1C] whitespace-nowrap"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CommandPaletteModal({
  open,
  onClose,
  onNavigate,
  onOpenSubmitJob,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: NavSectionId) => void;
  onOpenSubmitJob: () => void;
}) {
  const [query, setQuery] = useState('');
  if (!open) return null;

  const actions: { label: string; category: string; run: () => void }[] = [
    { label: 'Submit new background job', category: 'Action', run: () => { onClose(); onOpenSubmitJob(); } },
    { label: 'Go to Overview Dashboard', category: 'Workspace', run: () => { onNavigate('overview'); onClose(); } },
    { label: 'Inspect All Jobs table', category: 'Workspace', run: () => { onNavigate('jobs'); onClose(); } },
    { label: 'Manage Queues & Concurrency', category: 'Workspace', run: () => { onNavigate('queues'); onClose(); } },
    { label: 'View Worker Cluster Health', category: 'Workspace', run: () => { onNavigate('workers'); onClose(); } },
    { label: 'Review Dead Letter Queue (Failed Jobs)', category: 'Workspace', run: () => { onNavigate('failed'); onClose(); } },
    { label: 'Open Throughput & Latency Analytics', category: 'Observability', run: () => { onNavigate('analytics'); onClose(); } },
    { label: 'View Live Execution Logs', category: 'Observability', run: () => { onNavigate('logs'); onClose(); } },
    { label: 'Inspect API Documentation', category: 'Configuration', run: () => { onNavigate('docs'); onClose(); } },
  ];

  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase()) ||
    a.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] p-4">
      <div className="fixed inset-0 bg-black/25 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-[500px] rounded-2xl bg-white border border-[#E5E7EB] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#ECEEF2]">
          <Search className="w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to view or trigger action..."
            className="flex-1 text-sm text-[#111315] placeholder:text-[#9CA3AF] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#F4F5F7] text-[#6B7280] border border-[#E5E7EB]"
          >
            ESC
          </button>
        </div>
        <div className="max-h-[300px] overflow-y-auto p-2 space-y-0.5">
          {filtered.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.run}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-[#F5F6F8] transition-colors"
            >
              <div>
                <div className="text-xs font-medium text-[#111315]">{item.label}</div>
                <div className="text-[11px] text-[#71717A]">{item.category}</div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF]" />
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-xs text-[#71717A]">
              No matching commands found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('elena@flowqueue.dev');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 4) {
      setError('Enter a valid workspace email and password.');
      return;
    }
    setError('');
    onLogin();
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] flex items-center justify-center p-6">
      <div className="w-full max-w-[400px] rounded-2xl bg-white border border-[#E6E8EC] shadow-sm p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <span className="w-8 h-8 rounded-lg bg-[#141416] text-white flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 4.5H10.5M3 8H13M3 11.5H8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="12.5" cy="4.5" r="1.5" fill="#84CC16" />
              <circle cx="11.5" cy="11.5" r="1.5" fill="#22C55E" />
            </svg>
          </span>
          <span className="font-display font-bold text-lg text-[#111315]">FlowQueue</span>
        </div>

        <h1 className="text-xl font-bold text-[#111315]">Sign in to workspace</h1>
        <p className="text-xs text-[#6B7280] mt-1 mb-6">
          Access distributed queues, worker telemetry, and job logs
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              Work Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm text-[#111315] focus:outline-none focus:border-[#141416]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm text-[#111315] focus:outline-none focus:border-[#141416]"
            />
          </div>
          {error && <p className="text-xs text-[#DC2626]">{error}</p>}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#141416] text-xs font-semibold text-white hover:bg-[#27272A] transition-colors"
          >
            Sign in to FlowQueue
          </button>
        </form>
      </div>
    </div>
  );
}
