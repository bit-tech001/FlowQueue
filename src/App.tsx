/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Home,
  Menu,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  ApiKeyRecord,
  ExecutionLogEntry,
  JobRecord,
  NavSectionId,
  QueueRecord,
  ScheduleRecord,
  ToastMessage,
  WorkerRecord,
} from './types/flowqueue';
import {
  INITIAL_API_KEYS,
  INITIAL_JOBS,
  INITIAL_LOGS,
  INITIAL_QUEUES,
  INITIAL_SCHEDULES,
  INITIAL_WORKERS,
} from './data/flowqueueData';
import { Sidebar } from './components/Sidebar';
import { JobDetailsDrawer } from './components/JobDetailsDrawer';
import {
  CommandPaletteModal,
  ConfirmActionModal,
  CreateQueueModal,
  CreateScheduleModal,
  LoginScreen,
  SubmitJobModal,
} from './components/Modals';
import { OverviewView } from './components/views/OverviewView';
import { JobsView } from './components/views/JobsView';
import { QueuesView, WorkersView } from './components/views/QueuesWorkersViews';
import {
  AnalyticsView,
  HealthView,
  LogsView,
  SchedulesView,
} from './components/views/OperationsViews';
import { ApiKeysView, DocsView, SettingsView } from './components/views/ConfigViews';
import { LandingPage } from './components/LandingPage';

const SECTION_META: Record<NavSectionId, { title: string; subtitle: string }> = {
  overview: {
    title: 'Overview',
    subtitle: 'Distributed queue metrics, throughput & cluster health',
  },
  jobs: {
    title: 'All Jobs',
    subtitle: 'Inspect submitted background jobs, retries & payloads',
  },
  queues: {
    title: 'Queues',
    subtitle: 'BullMQ queue depth, concurrency limits & waiting times',
  },
  workers: {
    title: 'Workers',
    subtitle: 'Independent worker nodes, heartbeats & resource utilization',
  },
  schedules: {
    title: 'Schedules',
    subtitle: 'Delayed one-time executions & recurring cron triggers',
  },
  failed: {
    title: 'Failed Jobs',
    subtitle: 'Application Dead Letter Queue (DLQ) inspection & replay',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Throughput velocity, latency percentiles & failure analysis',
  },
  logs: {
    title: 'Execution Logs',
    subtitle: 'Structured worker & outbox event stream',
  },
  health: {
    title: 'System Health',
    subtitle: 'Redis, PostgreSQL, Outbox & Socket.IO readiness',
  },
  'api-keys': {
    title: 'API Keys',
    subtitle: 'Scoped bearer tokens for programmatic job submission',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Operator profile, retry policies & retention rules',
  },
  docs: {
    title: 'Documentation',
    subtitle: 'REST API contracts, idempotency & backoff configuration',
  },
};

export default function App() {
  const [viewMode, setViewMode] = useState<'landing' | 'dashboard'>('landing');
  const [signedIn, setSignedIn] = useState(true);
  const [activeNav, setActiveNav] = useState<NavSectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workspaceName, setWorkspaceName] = useState('FlowQueue Prod');

  const [jobs, setJobs] = useState<JobRecord[]>(INITIAL_JOBS);
  const [queues, setQueues] = useState<QueueRecord[]>(INITIAL_QUEUES);
  const [workers, setWorkers] = useState<WorkerRecord[]>(INITIAL_WORKERS);
  const [schedules, setSchedules] = useState<ScheduleRecord[]>(INITIAL_SCHEDULES);
  const [logs, setLogs] = useState<ExecutionLogEntry[]>(INITIAL_LOGS);
  const [apiKeys, setApiKeys] = useState<ApiKeyRecord[]>(INITIAL_API_KEYS);

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [submitJobOpen, setSubmitJobOpen] = useState(false);
  const [createQueueOpen, setCreateQueueOpen] = useState(false);
  const [createScheduleOpen, setCreateScheduleOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    onConfirm: () => {},
  });

  const pushToast = (title: string, description?: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  if (viewMode === 'landing') {
    return (
      <LandingPage
        onOpenDashboard={(section) => {
          if (section) {
            setActiveNav(section);
          }
          setSignedIn(true);
          setViewMode('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  if (!signedIn) {
    return (
      <LoginScreen
        onLogin={() => {
          setSignedIn(true);
          pushToast('Signed in to FlowQueue Prod', 'Session authenticated for Elena Vance');
        }}
      />
    );
  }

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || null;
  const failedCount = jobs.filter((j) => j.status === 'FAILED').length;
  const activeJobsCount = jobs.filter(
    (j) => j.status === 'PROCESSING' || j.status === 'QUEUED'
  ).length;

  const handleCreateJob = (
    draft: Omit<
      JobRecord,
      'id' | 'attempts' | 'durationMs' | 'workerId' | 'createdAt' | 'attemptHistory' | 'events'
    >
  ) => {
    const newId = `job_${Math.random().toString(36).slice(2, 7)}`;
    const nowTime = new Date().toISOString().slice(11, 23) + 'Z';
    const created: JobRecord = {
      ...draft,
      id: newId,
      attempts: 0,
      durationMs: null,
      workerId: null,
      createdAt: 'Just now',
      attemptHistory: [],
      events: [
        {
          id: `ev_${Date.now()}`,
          eventType: 'job:created',
          message: `Persisted with outbox event and queued in ${draft.queue}`,
          timestamp: nowTime,
        },
      ],
    };
    setJobs((prev) => [created, ...prev]);
    setQueues((prev) =>
      prev.map((q) => (q.name === draft.queue ? { ...q, waiting: q.waiting + 1 } : q))
    );
    setLogs((prev) => [
      {
        id: `log_${Date.now()}`,
        timestamp: nowTime.slice(0, 12),
        level: 'INFO',
        event: 'job:created',
        jobId: newId,
        queue: draft.queue,
        message: `Submitted ${draft.name} (priority ${draft.priority})`,
        metadata: { idempotencyKey: draft.idempotencyKey },
      },
      ...prev,
    ]);
    pushToast('Job enqueued', `${draft.name} added to ${draft.queue}`);
  };

  const handleRetryJobs = (ids: string[]) => {
    const nowTime = new Date().toISOString().slice(11, 23) + 'Z';
    setJobs((prev) =>
      prev.map((j) =>
        ids.includes(j.id)
          ? {
              ...j,
              status: 'QUEUED',
              errorReason: undefined,
              inDeadLetterQueue: false,
              createdAt: 'Retried just now',
              events: [
                ...j.events,
                {
                  id: `ev_ret_${Date.now()}`,
                  eventType: 'job:retried',
                  message: 'Manually re-queued for execution from dashboard',
                  timestamp: nowTime,
                },
              ],
            }
          : j
      )
    );
    pushToast(
      ids.length === 1 ? 'Job queued for retry' : `${ids.length} jobs queued for retry`,
      'Outbox dispatcher re-published jobs to Redis'
    );
  };

  const handleCancelJobs = (ids: string[]) => {
    setConfirmState({
      open: true,
      title: `Cancel ${ids.length === 1 ? 'job' : `${ids.length} jobs`}?`,
      description:
        'Pending and active jobs will be aborted and marked as failed. Already completed jobs remain unchanged.',
      confirmLabel: 'Cancel Jobs',
      onConfirm: () => {
        setJobs((prev) =>
          prev.map((j) =>
            ids.includes(j.id)
              ? {
                  ...j,
                  status: 'FAILED',
                  errorReason: 'Cancelled manually by operator',
                }
              : j
          )
        );
        setConfirmState((s) => ({ ...s, open: false }));
        pushToast('Job execution cancelled', `${ids.length} record(s) updated`, 'warning');
      },
    });
  };

  const handleDeleteJobs = (ids: string[]) => {
    setConfirmState({
      open: true,
      title: `Delete ${ids.length === 1 ? 'job record' : `${ids.length} job records`}?`,
      description:
        'This permanently removes the job records, payloads, and attempt history from the workspace view.',
      confirmLabel: 'Delete Permanently',
      onConfirm: () => {
        setJobs((prev) => prev.filter((j) => !ids.includes(j.id)));
        if (selectedJobId && ids.includes(selectedJobId)) {
          setSelectedJobId(null);
        }
        setConfirmState((s) => ({ ...s, open: false }));
        pushToast('Records removed', `${ids.length} job(s) deleted`);
      },
    });
  };

  const handleToggleQueueStatus = (id: string) => {
    setQueues((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, status: q.status === 'Active' ? 'Paused' : 'Active' } : q
      )
    );
    const target = queues.find((q) => q.id === id);
    if (target) {
      pushToast(
        `${target.name} ${target.status === 'Active' ? 'paused' : 'resumed'}`,
        target.status === 'Active'
          ? 'Workers stopped pulling new jobs from this queue'
          : 'Workers resumed processing queued jobs'
      );
    }
  };

  const handleCreateQueue = (name: string, description: string, concurrencyLimit: number) => {
    const newQueue: QueueRecord = {
      id: `q_${Date.now()}`,
      name,
      description: description || 'Custom background processing queue',
      status: 'Active',
      waiting: 0,
      active: 0,
      completed: 0,
      failed: 0,
      throughputPerMin: 0,
      avgWaitMs: 0,
      concurrencyLimit,
    };
    setQueues((prev) => [newQueue, ...prev]);
    pushToast('Queue created', `${name} ready with concurrency limit ${concurrencyLimit}`);
  };

  const handleToggleWorkerPause = (id: string) => {
    setWorkers((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const nextStatus = w.status === 'Offline' || w.status === 'Idle' ? 'Online' : 'Idle';
        return { ...w, status: nextStatus, activeJobs: nextStatus === 'Idle' ? 0 : 4 };
      })
    );
    pushToast('Worker state updated', 'Worker pool status synchronized');
  };

  const handleToggleSchedule = (id: string) => {
    setSchedules((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Paused' : 'Active' } : s
      )
    );
    pushToast('Schedule updated');
  };

  const handleDeleteSchedule = (id: string) => {
    setConfirmState({
      open: true,
      title: 'Delete scheduled job?',
      description: 'Future cron triggers for this schedule will no longer enqueue jobs.',
      confirmLabel: 'Delete Schedule',
      onConfirm: () => {
        setSchedules((prev) => prev.filter((s) => s.id !== id));
        setConfirmState((s) => ({ ...s, open: false }));
        pushToast('Schedule deleted');
      },
    });
  };

  const handleCreateSchedule = (draft: Omit<ScheduleRecord, 'id' | 'lastRun'>) => {
    setSchedules((prev) => [
      { ...draft, id: `sch_${Date.now()}`, lastRun: 'Pending first run' },
      ...prev,
    ]);
    pushToast('Schedule saved', `${draft.name} registered`);
  };

  const handleCreateApiKey = (name: string, scopes: string[]) => {
    const suffix = Math.random().toString(16).slice(2, 6);
    setApiKeys((prev) => [
      {
        id: `key_${Date.now()}`,
        name,
        prefix: `fq_live_${suffix}•••••••9a1f`,
        scopes,
        createdAt: 'Dec 02, 2026',
        lastUsed: 'Never',
        status: 'Active',
      },
      ...prev,
    ]);
    pushToast('API key generated', `${name} is active`);
  };

  const handleRevokeApiKey = (id: string) => {
    setConfirmState({
      open: true,
      title: 'Revoke API key?',
      description: 'Services authenticating with this bearer token will immediately receive 401 Unauthorized.',
      confirmLabel: 'Revoke Key',
      onConfirm: () => {
        setApiKeys((prev) =>
          prev.map((k) => (k.id === id ? { ...k, status: 'Revoked' } : k))
        );
        setConfirmState((s) => ({ ...s, open: false }));
        pushToast('API key revoked', undefined, 'warning');
      },
    });
  };

  const meta = SECTION_META[activeNav];

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] text-[#111315]">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        failedCount={failedCount}
        activeJobsCount={activeJobsCount}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        workspaceName={workspaceName}
        onChangeWorkspace={(ws) => {
          setWorkspaceName(ws);
          pushToast(`Switched to ${ws}`);
        }}
        onSignOut={() => setSignedIn(false)}
      />

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract */}
        <header className="sticky top-0 z-20 bg-[#F6F7F9]/95 backdrop-blur-xs border-b border-[#E6E8EC] px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#374151] hover:bg-[#ECEEF2]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#111315] truncate">
                {meta.title}
              </h1>
              <p className="hidden sm:block text-xs text-[#6B7280] truncate">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewMode('landing');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E6EA] bg-white text-xs font-medium text-[#374151] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0"
            >
              <Home className="w-3.5 h-3.5 text-[#6B7280]" />
              Landing
            </button>
            <button
              type="button"
              onClick={() => pushToast('Cluster metrics synchronized', 'Latest queue & worker snapshots loaded', 'info')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E6EA] bg-white text-xs font-medium text-[#374151] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#6B7280]" />
              Sync
            </button>
            <button
              type="button"
              onClick={() => setSubmitJobOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Submit Job
            </button>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 p-5 sm:p-7 max-w-[1440px] w-full mx-auto">
          {activeNav === 'overview' && (
            <OverviewView
              jobs={jobs}
              queues={queues}
              workers={workers}
              onSelectJob={(job) => setSelectedJobId(job.id)}
              onNavigate={setActiveNav}
            />
          )}

          {activeNav === 'jobs' && (
            <JobsView
              mode="all"
              jobs={jobs}
              queues={queues}
              onSelectJob={(job) => setSelectedJobId(job.id)}
              onOpenSubmitJob={() => setSubmitJobOpen(true)}
              onRetryJobs={handleRetryJobs}
              onCancelJobs={handleCancelJobs}
              onDeleteJobs={handleDeleteJobs}
            />
          )}

          {activeNav === 'failed' && (
            <JobsView
              mode="failed"
              jobs={jobs}
              queues={queues}
              onSelectJob={(job) => setSelectedJobId(job.id)}
              onOpenSubmitJob={() => setSubmitJobOpen(true)}
              onRetryJobs={handleRetryJobs}
              onCancelJobs={handleCancelJobs}
              onDeleteJobs={handleDeleteJobs}
            />
          )}

          {activeNav === 'queues' && (
            <QueuesView
              queues={queues}
              onToggleQueueStatus={handleToggleQueueStatus}
              onOpenCreateQueue={() => setCreateQueueOpen(true)}
              onInspectQueueJobs={() => setActiveNav('jobs')}
            />
          )}

          {activeNav === 'workers' && (
            <WorkersView
              workers={workers}
              onToggleWorkerPause={handleToggleWorkerPause}
            />
          )}

          {activeNav === 'schedules' && (
            <SchedulesView
              schedules={schedules}
              onToggleSchedule={handleToggleSchedule}
              onDeleteSchedule={handleDeleteSchedule}
              onOpenCreateSchedule={() => setCreateScheduleOpen(true)}
            />
          )}

          {activeNav === 'analytics' && (
            <AnalyticsView
              queues={queues}
              onExportReport={() =>
                pushToast('Analytics report exported', 'flowqueue-metrics-2026-12.csv generated')
              }
            />
          )}

          {activeNav === 'logs' && <LogsView logs={logs} />}

          {activeNav === 'health' && <HealthView workers={workers} />}

          {activeNav === 'api-keys' && (
            <ApiKeysView
              apiKeys={apiKeys}
              onCreateKey={handleCreateApiKey}
              onRevokeKey={handleRevokeApiKey}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              onSaveSettings={() =>
                pushToast('Preferences saved', 'Retry and retention policies updated')
              }
            />
          )}

          {activeNav === 'docs' && <DocsView />}
        </main>
      </div>

      {/* Drawers & Modals */}
      <JobDetailsDrawer
        job={selectedJob}
        onClose={() => setSelectedJobId(null)}
        onRetryJob={(id) => handleRetryJobs([id])}
        onCancelJob={(id) => handleCancelJobs([id])}
        onDeleteJob={(id) => handleDeleteJobs([id])}
      />

      <SubmitJobModal
        open={submitJobOpen}
        onClose={() => setSubmitJobOpen(false)}
        queues={queues}
        onSubmit={handleCreateJob}
      />

      <CreateQueueModal
        open={createQueueOpen}
        onClose={() => setCreateQueueOpen(false)}
        onCreate={handleCreateQueue}
      />

      <CreateScheduleModal
        open={createScheduleOpen}
        onClose={() => setCreateScheduleOpen(false)}
        queues={queues}
        onCreate={handleCreateSchedule}
      />

      <CommandPaletteModal
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={setActiveNav}
        onOpenSubmitJob={() => setSubmitJobOpen(true)}
      />

      <ConfirmActionModal
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />

      {/* Toast Stack */}
      <div className="fixed top-4 right-4 z-[70] space-y-2 max-w-xs w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto rounded-xl bg-white border border-[#E5E7EB] shadow-lg px-4 py-3 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  t.tone === 'warning'
                    ? 'text-[#D97706]'
                    : t.tone === 'error'
                      ? 'text-[#DC2626]'
                      : 'text-[#16A34A]'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#111315]">{t.title}</div>
                {t.description && (
                  <div className="text-[11px] text-[#6B7280] mt-0.5">{t.description}</div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="text-[#9CA3AF] hover:text-[#111315]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
