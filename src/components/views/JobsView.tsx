import React, { useMemo, useState } from 'react';
import {
  Check,
  Columns3,
  Filter,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { JobRecord, JobStatus, QueueRecord } from '../../types/flowqueue';
import { JobStatusBadge, SparklineChart, TickRulerGauge } from '../VisualWidgets';

interface JobsViewProps {
  mode: 'all' | 'failed';
  jobs: JobRecord[];
  queues: QueueRecord[];
  onSelectJob: (job: JobRecord) => void;
  onOpenSubmitJob: () => void;
  onRetryJobs: (ids: string[]) => void;
  onCancelJobs: (ids: string[]) => void;
  onDeleteJobs: (ids: string[]) => void;
}

export function JobsView({
  mode,
  jobs,
  queues,
  onSelectJob,
  onOpenSubmitJob,
  onRetryJobs,
  onCancelJobs,
  onDeleteJobs,
}: JobsViewProps) {
  const [activeTab, setActiveTab] = useState<'default' | 'priority' | 'processing'>('default');
  const [search, setSearch] = useState('');
  const [queueFilter, setQueueFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [visibleCols, setVisibleCols] = useState({
    queue: true,
    worker: true,
    attempts: true,
    duration: true,
    status: true,
  });
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const baseJobs = useMemo(() => {
    if (mode === 'failed') {
      return jobs.filter((j) => j.status === 'FAILED');
    }
    return jobs;
  }, [jobs, mode]);

  const filteredJobs = useMemo(() => {
    return baseJobs.filter((j) => {
      if (mode === 'all') {
        if (activeTab === 'priority' && j.priority > 2) return false;
        if (activeTab === 'processing' && j.status !== 'PROCESSING' && j.status !== 'QUEUED')
          return false;
      }
      if (queueFilter !== 'all' && j.queue !== queueFilter) return false;
      if (statusFilter !== 'all' && j.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          j.name.toLowerCase().includes(q) ||
          j.id.toLowerCase().includes(q) ||
          j.queue.toLowerCase().includes(q) ||
          (j.workerId || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [baseJobs, mode, activeTab, queueFilter, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const pagedJobs = filteredJobs.slice((page - 1) * pageSize, page * pageSize);

  const allOnPageSelected =
    pagedJobs.length > 0 && pagedJobs.every((j) => selectedIds.includes(j.id));

  const toggleAllOnPage = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pagedJobs.some((j) => j.id === id)));
    } else {
      const next = new Set(selectedIds);
      pagedJobs.forEach((j) => next.add(j.id));
      setSelectedIds(Array.from(next));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const completedCount = baseJobs.filter((j) => j.status === 'COMPLETED').length;
  const activeCount = baseJobs.filter((j) => j.status === 'PROCESSING' || j.status === 'QUEUED').length;
  const failedCount = baseJobs.filter((j) => j.status === 'FAILED').length;
  const healthPct = Math.round(
    ((baseJobs.length - failedCount) / Math.max(1, baseJobs.length)) * 100
  );

  return (
    <div className="rounded-2xl bg-white border border-[#E6E8EC] overflow-hidden relative">
      {/* Top View Tabs Row (Image 1 signature) */}
      <div className="px-6 pt-4 border-b border-[#ECEEF2] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          {mode === 'all' ? (
            <>
              <button
                type="button"
                onClick={() => { setActiveTab('default'); setPage(1); }}
                className={`pb-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'default'
                    ? 'border-[#141416] text-[#111315]'
                    : 'border-transparent text-[#6B7280] hover:text-[#111315]'
                }`}
              >
                Default
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('priority'); setPage(1); }}
                className={`pb-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'priority'
                    ? 'border-[#141416] text-[#111315]'
                    : 'border-transparent text-[#6B7280] hover:text-[#111315]'
                }`}
              >
                High priority
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('processing'); setPage(1); }}
                className={`pb-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'processing'
                    ? 'border-[#141416] text-[#111315]'
                    : 'border-transparent text-[#6B7280] hover:text-[#111315]'
                }`}
              >
                Active &amp; Queued
              </button>
            </>
          ) : (
            <div className="pb-3 text-xs font-semibold border-b-2 border-[#141416] text-[#111315]">
              Dead Letter Queue ({baseJobs.length})
            </div>
          )}
        </div>

        <div className="pb-2.5 flex items-center gap-2">
          {mode === 'failed' && baseJobs.length > 0 && (
            <button
              type="button"
              onClick={() => onRetryJobs(baseJobs.map((j) => j.id))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#111315] hover:bg-[#F5F6F8] whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry All Failed
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSubmitJob}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A] transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Submit Job
          </button>
        </div>
      </div>

      {/* 5-Column Sparkline & Tick-Ruler KPI Strip (Image 1 signature) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-[#ECEEF2] border-b border-[#ECEEF2]">
        <div className="px-6 py-4">
          <div className="text-xs text-[#6B7280]">
            {mode === 'failed' ? 'DLQ Records' : 'Tracked Jobs'}
          </div>
          <div className="mt-1 text-2xl font-bold text-[#111315] tabular-nums">
            {baseJobs.length}
          </div>
          <div className="mt-2">
            <SparklineChart data={[9, 10, 11, 10, 12, 13, 14]} color="#18181B" />
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="text-xs text-[#6B7280]">Completed</div>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold text-[#111315]">{completedCount}</span>
            <span className="text-xs text-[#16A34A]">
              {Math.round((completedCount / Math.max(1, baseJobs.length)) * 100)}%
            </span>
          </div>
          <div className="mt-2">
            <SparklineChart data={[4, 5, 5, 6, 7, 7, 8]} color="#16A34A" />
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="text-xs text-[#6B7280]">In-flight / Waiting</div>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold text-[#111315]">{activeCount}</span>
            <span className="text-xs text-[#6B7280]">Live</span>
          </div>
          <div className="mt-2">
            <TickRulerGauge percent={Math.max(12, Math.round((activeCount / Math.max(1, baseJobs.length)) * 100))} />
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="text-xs text-[#6B7280]">Avg Execution</div>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold text-[#111315]">0.42s</span>
            <span className="text-xs text-[#6B7280]">Normal</span>
          </div>
          <div className="mt-2">
            <TickRulerGauge percent={48} />
          </div>
        </div>

        <div className="px-6 py-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-[#6B7280]">Queue Health</div>
          <div className="mt-1 text-2xl font-bold text-[#111315] tabular-nums">
            {healthPct}%
          </div>
          <div className="mt-2">
            <TickRulerGauge percent={healthPct} />
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar (Image 1 signature) */}
      <div className="px-6 py-3 border-b border-[#ECEEF2] flex flex-wrap items-center justify-between gap-3 bg-[#FCFCFD]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              showFilters || queueFilter !== 'all' || statusFilter !== 'all'
                ? 'bg-[#141416] text-white border-[#141416]'
                : 'bg-white text-[#374151] border-[#E5E7EB] hover:bg-[#F5F6F8]'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            Filters
          </button>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search jobs, IDs, workers..."
              className="pl-8 pr-3 py-1.5 w-60 sm:w-72 rounded-lg border border-[#E5E7EB] bg-white text-xs text-[#111315] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#141416]"
            />
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowCustomize((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#374151] hover:bg-[#F5F6F8]"
          >
            <Columns3 className="w-3.5 h-3.5" />
            Customize
          </button>

          {showCustomize && (
            <div className="absolute right-0 top-10 z-30 w-48 rounded-xl bg-white border border-[#E5E7EB] shadow-lg p-2 space-y-1">
              <div className="px-2 py-1 text-[11px] font-medium text-[#71717A]">
                Visible columns
              </div>
              {(Object.keys(visibleCols) as (keyof typeof visibleCols)[]).map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() =>
                    setVisibleCols((prev) => ({ ...prev, [col]: !prev[col] }))
                  }
                  className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs text-[#374151] hover:bg-[#F5F6F8] capitalize"
                >
                  <span>{col}</span>
                  {visibleCols[col] && <Check className="w-3.5 h-3.5 text-[#16A34A]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Expandable Filter Strip */}
      {showFilters && (
        <div className="px-6 py-3 border-b border-[#ECEEF2] bg-[#F8F9FA] flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[#6B7280]">Queue:</span>
            <select
              value={queueFilter}
              onChange={(e) => { setQueueFilter(e.target.value); setPage(1); }}
              className="px-2.5 py-1 rounded-md border border-[#E5E7EB] bg-white text-xs text-[#111315]"
            >
              <option value="all">All queues</option>
              {queues.map((q) => (
                <option key={q.id} value={q.name}>{q.name}</option>
              ))}
            </select>
          </div>
          {mode === 'all' && (
            <div className="flex items-center gap-2">
              <span className="text-[#6B7280]">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value as JobStatus | 'all'); setPage(1); }}
                className="px-2.5 py-1 rounded-md border border-[#E5E7EB] bg-white text-xs text-[#111315]"
              >
                <option value="all">All statuses</option>
                <option value="COMPLETED">Completed</option>
                <option value="PROCESSING">Processing</option>
                <option value="QUEUED">Queued</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
          )}
          {(queueFilter !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => { setQueueFilter('all'); setStatusFilter('all'); }}
              className="text-xs font-medium text-[#111315] underline"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* High-Density Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#ECEEF2] text-[11px] font-medium text-[#71717A] uppercase tracking-wider bg-[#FCFCFD]">
              <th className="py-3 pl-6 pr-3 w-10">
                <input
                  type="checkbox"
                  checked={allOnPageSelected}
                  onChange={toggleAllOnPage}
                  aria-label="Select all jobs on page"
                  className="w-4 h-4 rounded border-[#D4D4D8] accent-[#141416] cursor-pointer"
                />
              </th>
              <th className="py-3 px-3">Job</th>
              {visibleCols.queue && <th className="py-3 px-3">Queue</th>}
              {visibleCols.worker && <th className="py-3 px-3">Worker</th>}
              {visibleCols.attempts && <th className="py-3 px-3">Attempts</th>}
              {visibleCols.duration && <th className="py-3 px-3 text-right">Duration</th>}
              {visibleCols.status && <th className="py-3 px-3">Status</th>}
              <th className="py-3 pl-3 pr-6 text-right">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F2F4] text-[13px]">
            {pagedJobs.map((job) => {
              const isChecked = selectedIds.includes(job.id);
              const initials = job.type.slice(0, 2).toUpperCase();
              return (
                <tr
                  key={job.id}
                  className={`transition-colors ${
                    isChecked ? 'bg-[#F4F5F7]' : 'hover:bg-[#FAFBFB]'
                  }`}
                >
                  <td className="py-3 pl-6 pr-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleRow(job.id)}
                      aria-label={`Select ${job.name}`}
                      className="w-4 h-4 rounded border-[#D4D4D8] accent-[#141416] cursor-pointer"
                    />
                  </td>
                  <td
                    onClick={() => onSelectJob(job)}
                    className="py-3 px-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-md bg-[#F4F5F7] border border-[#E5E7EB] text-[10px] font-mono font-semibold text-[#525866] flex items-center justify-center shrink-0">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <div className="font-medium text-[#111315] hover:underline truncate max-w-[260px]">
                          {job.name}
                        </div>
                        <div className="text-[11px] font-mono text-[#71717A] tabular-nums">
                          {job.id} · P{job.priority}
                        </div>
                      </div>
                    </div>
                  </td>
                  {visibleCols.queue && (
                    <td
                      onClick={() => onSelectJob(job)}
                      className="py-3 px-3 font-mono text-xs text-[#374151] cursor-pointer whitespace-nowrap"
                    >
                      {job.queue}
                    </td>
                  )}
                  {visibleCols.worker && (
                    <td
                      onClick={() => onSelectJob(job)}
                      className="py-3 px-3 font-mono text-xs text-[#6B7280] cursor-pointer whitespace-nowrap"
                    >
                      {job.workerId || '—'}
                    </td>
                  )}
                  {visibleCols.attempts && (
                    <td
                      onClick={() => onSelectJob(job)}
                      className="py-3 px-3 font-mono text-xs text-[#374151] tabular-nums cursor-pointer"
                    >
                      {job.attempts} / {job.maxAttempts}
                    </td>
                  )}
                  {visibleCols.duration && (
                    <td
                      onClick={() => onSelectJob(job)}
                      className="py-3 px-3 font-mono text-xs text-[#111315] text-right tabular-nums cursor-pointer whitespace-nowrap"
                    >
                      {job.durationMs !== null ? `${job.durationMs}ms` : '—'}
                    </td>
                  )}
                  {visibleCols.status && (
                    <td onClick={() => onSelectJob(job)} className="py-3 px-3 cursor-pointer">
                      <JobStatusBadge status={job.status} />
                    </td>
                  )}
                  <td
                    onClick={() => onSelectJob(job)}
                    className="py-3 pl-3 pr-6 text-right text-xs text-[#6B7280] tabular-nums cursor-pointer whitespace-nowrap"
                  >
                    {job.createdAt}
                  </td>
                </tr>
              );
            })}
            {pagedJobs.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center">
                  <div className="text-sm font-medium text-[#111315]">No matching jobs</div>
                  <p className="text-xs text-[#6B7280] mt-1">
                    Try clearing your filters or submit a new background job.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenSubmitJob}
                    className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#141416] text-xs font-medium text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Submit Job
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer (Image 3 signature) */}
      <div className="px-6 py-3 border-t border-[#ECEEF2] flex items-center justify-between text-xs text-[#6B7280] tabular-nums">
        <span>
          Showing {pagedJobs.length} of {filteredJobs.length} jobs
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-2.5 py-1 rounded-md border border-[#E5E7EB] disabled:opacity-40 hover:bg-[#F5F6F8]"
          >
            Prev
          </button>
          <span className="font-medium text-[#111315]">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-2.5 py-1 rounded-md border border-[#E5E7EB] disabled:opacity-40 hover:bg-[#F5F6F8]"
          >
            Next
          </button>
        </div>
      </div>

      {/* Floating Dark Bottom Bulk Action Bar (Image 1 signature!) */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 rounded-xl bg-[#18181B] text-white px-2.5 py-2 shadow-2xl border border-[#27272A]">
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#A1A1AA] hover:text-white transition-colors"
            title="Clear selection"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <span className="px-2.5 text-xs font-medium tabular-nums border-r border-white/15 whitespace-nowrap">
            Selected: {selectedIds.length}
          </span>
          <button
            type="button"
            onClick={() => {
              onRetryJobs(selectedIds);
              setSelectedIds([]);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#84CC16]" />
            Retry
          </button>
          <button
            type="button"
            onClick={() => {
              onCancelJobs(selectedIds);
              setSelectedIds([]);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <XCircle className="w-3.5 h-3.5 text-[#FBBF24]" />
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onDeleteJobs(selectedIds);
              setSelectedIds([]);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#FCA5A5] hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
