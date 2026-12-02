import React, { useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Download,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ExecutionLogEntry, QueueRecord, ScheduleRecord, WorkerRecord } from '../../types/flowqueue';
import { ANALYTICS_SERIES } from '../../data/flowqueueData';
import {
  EqualizerBarGauge,
  GradientMarkerBar,
  MultiLineAnalyticsChart,
  SegmentedArcGauge,
  SparklineChart,
  TickRulerGauge,
} from '../VisualWidgets';

export function SchedulesView({
  schedules,
  onToggleSchedule,
  onDeleteSchedule,
  onOpenCreateSchedule,
}: {
  schedules: ScheduleRecord[];
  onToggleSchedule: (id: string) => void;
  onDeleteSchedule: (id: string) => void;
  onOpenCreateSchedule: () => void;
}) {
  const [filterMode, setFilterMode] = useState<'All' | 'Recurring' | 'One-time'>('All');
  const filtered = schedules.filter(
    (s) => filterMode === 'All' || s.mode === filterMode
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-[#E6E8EC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ECEEF2] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-[#111315]">Scheduled &amp; Recurring Jobs</h2>
            <div className="inline-flex items-center rounded-lg bg-[#F4F5F7] p-0.5">
              {(['All', 'Recurring', 'One-time'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFilterMode(m)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    filterMode === m
                      ? 'bg-white text-[#111315] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111315]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenCreateSchedule}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            New Schedule
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECEEF2] text-[11px] font-medium text-[#71717A] uppercase tracking-wider bg-[#FCFCFD]">
                <th className="py-3 pl-6 pr-3">Schedule Name</th>
                <th className="py-3 px-3">Queue</th>
                <th className="py-3 px-3">Cron / Trigger</th>
                <th className="py-3 px-3">Timezone</th>
                <th className="py-3 px-3">Next Execution</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F2F4] text-[13px]">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAFBFB]">
                  <td className="py-3.5 pl-6 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-[#F4F5F7] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                        <CalendarClock className="w-3.5 h-3.5 text-[#374151]" />
                      </span>
                      <div>
                        <div className="font-medium text-[#111315]">{s.name}</div>
                        <div className="text-[11px] text-[#71717A]">{s.mode}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-xs text-[#374151]">{s.queue}</td>
                  <td className="py-3.5 px-3 font-mono text-xs text-[#111315]">{s.cronOrTime}</td>
                  <td className="py-3.5 px-3 text-xs text-[#6B7280]">{s.timezone}</td>
                  <td className="py-3.5 px-3 text-xs text-[#111315] tabular-nums">{s.nextRun}</td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium ${
                        s.status === 'Active'
                          ? 'bg-[#DCFCE7] border-[#BBF7D0] text-[#15803D]'
                          : 'bg-[#F3F4F6] border-[#E5E7EB] text-[#4B5563]'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-6 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleSchedule(s.id)}
                        className="px-2.5 py-1 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#111315] hover:bg-[#F5F6F8] inline-flex items-center gap-1"
                      >
                        {s.status === 'Active' ? (
                          <>
                            <Pause className="w-3 h-3" /> Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" /> Enable
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSchedule(s.id)}
                        className="p-1.5 rounded-lg text-[#71717A] hover:text-[#B91C1C] hover:bg-[#FEF2F2]"
                        title="Delete schedule"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AnalyticsView({
  queues,
  onExportReport,
}: {
  queues: QueueRecord[];
  onExportReport: () => void;
}) {
  const [showCompleted, setShowCompleted] = useState(true);
  const [showQueued, setShowQueued] = useState(true);
  const [showFailed, setShowFailed] = useState(true);
  const [comparePrev, setComparePrev] = useState(true);

  const latencyPercentiles = [
    { label: 'P50 Median', value: '24ms', pct: 22 },
    { label: 'P75 Upper', value: '48ms', pct: 38 },
    { label: 'P90 Tail', value: '82ms', pct: 62 },
    { label: 'P95 SLA Target', value: '118ms', pct: 78 },
    { label: 'P99 Peak', value: '244ms', pct: 94 },
  ];

  return (
    <div className="space-y-5">
      {/* Top 3 Deliveries-style Mini KPI Cards (Image 3 signature) */}
      <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-sm font-bold text-[#111315]">Execution Performance</h2>
            <p className="text-xs text-[#6B7280]">Window: Nov 04 – Dec 02, 2026</p>
          </div>
          <button
            type="button"
            onClick={onExportReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#111315] hover:bg-[#F5F6F8] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-[11px] font-medium text-[#6B7280] uppercase tracking-wider">
              Worker utilization
            </div>
            <div className="text-2xl font-bold text-[#111315] tabular-nums mt-1">84.6%</div>
            <div className="mt-2">
              <EqualizerBarGauge percent={85} />
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#6B7280] uppercase tracking-wider">
              On-time SLA rate
            </div>
            <div className="text-2xl font-bold text-[#111315] tabular-nums mt-1">98.8%</div>
            <div className="mt-3">
              <GradientMarkerBar percent={94} />
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#6B7280] uppercase tracking-wider">
              Jobs processed per min
            </div>
            <div className="flex items-baseline gap-2 mt-1 tabular-nums">
              <span className="text-2xl font-bold text-[#111315]">1,233</span>
              <span className="text-xs font-medium text-[#16A34A]">+12.4%</span>
            </div>
            <div className="mt-2">
              <SparklineChart
                data={[880, 940, 910, 1040, 1120, 1180, 1233]}
                color="#16A34A"
                fillColor="#22C55E"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Multi-line Throughput & Latency Chart (Image 3 signature) */}
      <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h3 className="text-sm font-bold text-[#111315]">
            Throughput &amp; Failure Trends
          </h3>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showCompleted}
                onChange={(e) => setShowCompleted(e.target.checked)}
                className="accent-[#16A34A] rounded"
              />
              <span className="text-[#374151]">Completed</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showQueued}
                onChange={(e) => setShowQueued(e.target.checked)}
                className="accent-[#141416] rounded"
              />
              <span className="text-[#374151]">Queued</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showFailed}
                onChange={(e) => setShowFailed(e.target.checked)}
                className="accent-[#E11D48] rounded"
              />
              <span className="text-[#374151]">Failed (×10)</span>
            </label>
            <label className="inline-flex items-center gap-2 pl-3 border-l border-[#ECEEF2] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={comparePrev}
                onChange={(e) => setComparePrev(e.target.checked)}
                className="accent-[#141416]"
              />
              <span className="text-[#6B7280]">Vs. previous period</span>
            </label>
          </div>
        </div>

        <MultiLineAnalyticsChart
          data={ANALYTICS_SERIES}
          showCompleted={showCompleted}
          showQueued={showQueued}
          showFailed={showFailed}
          comparePrev={comparePrev}
        />
      </div>

      {/* Bottom Split: Latency Percentiles & Queue Failure Rate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6">
          <h3 className="text-sm font-bold text-[#111315] mb-1">Processing Latency Percentiles</h3>
          <p className="text-xs text-[#6B7280] mb-4">Target P95 threshold: &lt; 300ms</p>
          <div className="space-y-3.5 tabular-nums">
            {latencyPercentiles.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[#374151] font-medium">{item.label}</span>
                  <span className="font-mono font-semibold text-[#111315]">{item.value}</span>
                </div>
                <div className="h-2 rounded-full bg-[#F1F2F4] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#22C55E]"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6">
          <h3 className="text-sm font-bold text-[#111315] mb-1">Failure Rate by Queue</h3>
          <p className="text-xs text-[#6B7280] mb-4">Retry frequency and DLQ escalation ratio</p>
          <div className="space-y-3 tabular-nums">
            {queues.map((q) => {
              const rate = ((q.failed / Math.max(1, q.completed + q.failed)) * 100).toFixed(2);
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between py-2 border-b border-[#F1F2F4] last:border-b-0 text-xs"
                >
                  <div>
                    <div className="font-mono font-semibold text-[#111315]">{q.name}</div>
                    <div className="text-[#71717A]">{q.failed} failed out of {(q.completed + q.failed).toLocaleString()}</div>
                  </div>
                  <span
                    className={`font-mono font-semibold px-2 py-0.5 rounded-md ${
                      Number(rate) > 2
                        ? 'bg-[#FEE2E2] text-[#B91C1C]'
                        : 'bg-[#F4F5F7] text-[#111315]'
                    }`}
                  >
                    {rate}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LogsView({ logs }: { logs: ExecutionLogEntry[] }) {
  const [level, setLevel] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(logs[0]?.id || null);

  const filtered = logs.filter((l) => {
    if (level !== 'ALL' && l.level !== level) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        l.message.toLowerCase().includes(q) ||
        l.event.toLowerCase().includes(q) ||
        (l.jobId || '').toLowerCase().includes(q) ||
        (l.workerId || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="rounded-2xl bg-white border border-[#E6E8EC] overflow-hidden">
      <div className="px-6 py-4 border-b border-[#ECEEF2] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                level === lvl
                  ? 'bg-[#141416] text-white'
                  : 'bg-[#F4F5F7] text-[#525866] hover:text-[#111315]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search event, job ID, message..."
            className="pl-8 pr-3 py-1.5 w-64 rounded-lg border border-[#E5E7EB] text-xs focus:outline-none focus:border-[#141416]"
          />
        </div>
      </div>

      <div className="divide-y divide-[#F1F2F4]">
        {filtered.map((log) => {
          const isOpen = expandedId === log.id;
          return (
            <div key={log.id} className="px-6 py-3 hover:bg-[#FAFBFB] transition-colors">
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : log.id)}
                className="w-full flex flex-wrap items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-[11px] text-[#71717A] tabular-nums shrink-0">
                    {log.timestamp}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold shrink-0 ${
                      log.level === 'ERROR'
                        ? 'bg-[#FEE2E2] text-[#B91C1C]'
                        : log.level === 'WARN'
                          ? 'bg-[#FEF3C7] text-[#B45309]'
                          : 'bg-[#DCFCE7] text-[#15803D]'
                    }`}
                  >
                    {log.level}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#111315] shrink-0">
                    {log.event}
                  </span>
                  <span className="text-xs text-[#374151] truncate">{log.message}</span>
                </div>
                <div className="text-[11px] font-mono text-[#71717A] shrink-0">
                  {[log.jobId, log.workerId].filter(Boolean).join(' · ')}
                </div>
              </button>
              {isOpen && (
                <pre className="mt-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] p-3 text-[11px] font-mono text-[#374151] overflow-x-auto">
                  {JSON.stringify(log.metadata, null, 2)}
                </pre>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HealthView({ workers }: { workers: WorkerRecord[] }) {
  const services = [
    {
      name: 'Redis Queue Broker (BullMQ)',
      status: 'Healthy',
      latency: '1.4ms',
      detail: 'Memory 412 MB / 2 GB · 0 evicted keys',
      score: 99,
    },
    {
      name: 'PostgreSQL Primary + Prisma Pool',
      status: 'Healthy',
      latency: '3.2ms',
      detail: '18 / 50 active connections · WAL replication synced',
      score: 98,
    },
    {
      name: 'Transactional Outbox Publisher',
      status: 'Healthy',
      latency: '8ms',
      detail: '0 pending unpublished events · At-least-once verified',
      score: 100,
    },
    {
      name: 'Socket.IO Real-time Gateway',
      status: 'Healthy',
      latency: '11ms',
      detail: '42 connected dashboard clients · Redis adapter active',
      score: 97,
    },
  ];

  const unhealthyWorkers = workers.filter((w) => w.status === 'Unhealthy').length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#111315]">Overall System Health</h2>
            <p className="text-xs text-[#6B7280]">Infrastructure dependencies &amp; cluster heartbeat</p>
          </div>
          <div className="py-5">
            <SegmentedArcGauge percent={unhealthyWorkers > 0 ? 94 : 99} label="Service availability" />
          </div>
          <div className="text-xs text-[#6B7280] text-center border-t border-[#F1F2F4] pt-3">
            {unhealthyWorkers > 0
              ? `${unhealthyWorkers} worker node reporting degraded heartbeat`
              : 'All core services operating within SLA'}
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {services.map((svc) => (
            <div key={svc.name} className="rounded-2xl bg-white border border-[#E6E8EC] p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="text-xs font-bold text-[#111315]">{svc.name}</div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#DCFCE7] border border-[#BBF7D0] text-[11px] font-medium text-[#15803D]">
                  <CheckCircle2 className="w-3 h-3" />
                  {svc.status}
                </span>
              </div>
              <div className="mt-2 text-xl font-bold text-[#111315] font-mono tabular-nums">
                {svc.latency}
              </div>
              <div className="text-xs text-[#6B7280] mt-1">{svc.detail}</div>
              <div className="mt-3">
                <TickRulerGauge percent={svc.score} ticks={24} activeColor="#16A34A" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
