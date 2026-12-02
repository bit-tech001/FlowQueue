import React, { useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  FileCode2,
  LineChart,
  Mail,
  Bell,
  Image as ImageIcon,
  Webhook,
  FileText,
} from 'lucide-react';
import { JobRecord, JobType, NavSectionId, QueueRecord, WorkerRecord } from '../../types/flowqueue';
import { VOLUME_30D_SERIES, VOLUME_7D_SERIES } from '../../data/flowqueueData';
import {
  EqualizerBarGauge,
  GradientMarkerBar,
  JobStatusBadge,
  SegmentedArcGauge,
  SparklineChart,
  TickRulerGauge,
  VolumeStackedChart,
} from '../VisualWidgets';

interface OverviewViewProps {
  jobs: JobRecord[];
  queues: QueueRecord[];
  workers: WorkerRecord[];
  onSelectJob: (job: JobRecord) => void;
  onNavigate: (nav: NavSectionId) => void;
}

const JOB_ICON_MAP: Record<JobType, React.ReactNode> = {
  email: <Mail className="w-3.5 h-3.5 text-[#374151]" />,
  report: <FileText className="w-3.5 h-3.5 text-[#374151]" />,
  file: <FileCode2 className="w-3.5 h-3.5 text-[#374151]" />,
  notification: <Bell className="w-3.5 h-3.5 text-[#374151]" />,
  image: <ImageIcon className="w-3.5 h-3.5 text-[#374151]" />,
  webhook: <Webhook className="w-3.5 h-3.5 text-[#374151]" />,
};

export function OverviewView({
  jobs,
  queues,
  workers,
  onSelectJob,
  onNavigate,
}: OverviewViewProps) {
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [chartMode, setChartMode] = useState<'bar' | 'line'>('bar');
  const [miniTab, setMiniTab] = useState<'all' | 'active' | 'failed'>('all');

  const totalCompleted = queues.reduce((s, q) => s + q.completed, 0);
  const totalWaiting = queues.reduce((s, q) => s + q.waiting, 0);
  const totalActive = queues.reduce((s, q) => s + q.active, 0);
  const totalFailed = queues.reduce((s, q) => s + q.failed, 0);
  const totalJobsAll = totalCompleted + totalWaiting + totalActive + totalFailed;
  const successRate = ((totalCompleted / Math.max(1, totalCompleted + totalFailed)) * 100).toFixed(1);

  const activeSlots = workers.reduce((s, w) => s + w.activeJobs, 0);
  const maxSlots = workers.reduce((s, w) => s + w.concurrency, 0);
  const slotPct = Math.round((activeSlots / Math.max(1, maxSlots)) * 100);
  const onlineWorkers = workers.filter((w) => w.status !== 'Offline' && w.status !== 'Unhealthy').length;

  const volumeData = range === '7d' ? VOLUME_7D_SERIES : VOLUME_30D_SERIES;

  const queueShareColors = ['#16A34A', '#65A30D', '#A3E635', '#F59E0B', '#CBD5E1'];

  const miniFilteredJobs = jobs
    .filter((j) => {
      if (miniTab === 'active') return j.status === 'PROCESSING' || j.status === 'QUEUED';
      if (miniTab === 'failed') return j.status === 'FAILED';
      return true;
    })
    .slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Top 5-Column KPI Strip (Image 1 & Image 3 signature) */}
      <div className="rounded-2xl bg-white border border-[#E6E8EC] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#ECEEF2]">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#6B7280] font-medium">
            <span>Total jobs</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#16A34A]" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold tracking-tight text-[#111315]">
              {totalJobsAll.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-[#16A34A]">+8.4%</span>
          </div>
          <div className="mt-3">
            <SparklineChart
              data={[18, 22, 20, 26, 25, 30, 34, 38]}
              color="#16A34A"
              fillColor="#22C55E"
            />
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-[#6B7280] font-medium">
            <span>Completed jobs</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#16A34A]" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold tracking-tight text-[#111315]">
              {totalCompleted.toLocaleString()}
            </span>
            <span className="text-xs text-[#6B7280]">{successRate}%</span>
          </div>
          <div className="mt-3">
            <SparklineChart data={[16, 19, 21, 23, 27, 29, 32, 36]} color="#18181B" />
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs text-[#6B7280] font-medium">Failed / DLQ</div>
          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold tracking-tight text-[#111315]">
              {totalFailed}
            </span>
            <span className="text-xs text-[#6B7280]">1.2%</span>
          </div>
          <div className="mt-3">
            <TickRulerGauge percent={14} markerPosition={14} />
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs text-[#6B7280] font-medium">Avg processing latency</div>
          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold tracking-tight text-[#111315]">42ms</span>
            <span className="text-xs text-[#6B7280]">Nominal</span>
          </div>
          <div className="mt-3">
            <EqualizerBarGauge percent={82} />
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs text-[#6B7280] font-medium">Delivery success rate</div>
          <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold tracking-tight text-[#111315]">
              {successRate}%
            </span>
            <span className="text-xs text-[#16A34A]">SLA met</span>
          </div>
          <div className="mt-4">
            <GradientMarkerBar percent={Number(successRate)} />
          </div>
        </div>
      </div>

      {/* Primary Bento Row (Image 2 signature) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Main Job Volume Card */}
        <div className="xl:col-span-8 rounded-2xl bg-white border border-[#E6E8EC] p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-3xl font-bold tracking-tight text-[#111315] tabular-nums">
                {totalJobsAll.toLocaleString()}{' '}
                <span className="text-base font-medium text-[#6B7280]">jobs</span>
              </div>
              <div className="text-xs text-[#6B7280] mt-0.5">
                Throughput & queue volume overview
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-0.5">
                <button
                  type="button"
                  onClick={() => setRange('7d')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    range === '7d'
                      ? 'bg-white text-[#111315] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111315]'
                  }`}
                >
                  7d
                </button>
                <button
                  type="button"
                  onClick={() => setRange('30d')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    range === '30d'
                      ? 'bg-white text-[#111315] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111315]'
                  }`}
                >
                  30d
                </button>
              </div>

              <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-0.5">
                <button
                  type="button"
                  onClick={() => setChartMode('bar')}
                  title="Stacked bar view"
                  className={`p-1.5 rounded-md transition-colors ${
                    chartMode === 'bar'
                      ? 'bg-white text-[#111315] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111315]'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('line')}
                  title="Line view"
                  className={`p-1.5 rounded-md transition-colors ${
                    chartMode === 'line'
                      ? 'bg-white text-[#111315] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111315]'
                  }`}
                >
                  <LineChart className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-4 text-xs text-[#6B7280]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#84CC16]" />
              Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#BEF264]" />
              Queued
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#F59E0B]" />
              Failed
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2 items-end">
            <div className="lg:col-span-9">
              <VolumeStackedChart data={volumeData} mode={chartMode} />
            </div>

            {/* Right 3 Stacked Metrics (Image 2 signature) */}
            <div className="lg:col-span-3 space-y-4 lg:border-l lg:border-[#ECEEF2] lg:pl-5 pb-2 tabular-nums">
              <div>
                <div className="text-xs text-[#6B7280]">Active workers</div>
                <div className="text-xl font-bold text-[#111315] mt-0.5">
                  {onlineWorkers} / {workers.length}
                </div>
                <div className="text-[11px] text-[#16A34A] mt-0.5">
                  +2 nodes scaled
                </div>
              </div>
              <div className="border-t border-[#F1F2F4] pt-3">
                <div className="text-xs text-[#6B7280]">Queue backlog</div>
                <div className="text-xl font-bold text-[#111315] mt-0.5">
                  {totalWaiting.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#D97706] mt-0.5">
                  {totalActive} processing now
                </div>
              </div>
              <div className="border-t border-[#F1F2F4] pt-3">
                <div className="text-xs text-[#6B7280]">P95 job latency</div>
                <div className="text-xl font-bold text-[#111315] mt-0.5">118ms</div>
                <div className="text-[11px] text-[#16A34A] mt-0.5">
                  Target &lt; 300ms
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Feed: Recent Execution Activity (Image 2 Transaction History aesthetic) */}
        <div className="xl:col-span-4 rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#111315]">Recent job executions</h2>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="text-xs font-medium text-[#6B7280] hover:text-[#111315] inline-flex items-center gap-1 whitespace-nowrap"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#F1F2F4] flex-1">
            {jobs.slice(0, 6).map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => onSelectJob(job)}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBFB] -mx-2 px-2 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#F4F5F7] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                    {JOB_ICON_MAP[job.type]}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111315] truncate">
                      {job.name}
                    </div>
                    <div className="text-[11px] text-[#71717A] truncate">
                      {job.queue} · {job.createdAt}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="text-xs font-mono font-medium text-[#111315]">
                    {job.durationMs !== null ? `${job.durationMs}ms` : 'Active'}
                  </div>
                  <div
                    className={`text-[11px] font-medium ${
                      job.status === 'COMPLETED'
                        ? 'text-[#16A34A]'
                        : job.status === 'FAILED'
                          ? 'text-[#DC2626]'
                          : job.status === 'PROCESSING'
                            ? 'text-[#D97706]'
                            : 'text-[#2563EB]'
                    }`}
                  >
                    {job.status.charAt(0) + job.status.slice(1).toLowerCase()}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Middle Row: Worker Concurrency Limit + Retry/DLQ Insights (Image 2 signature) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E6E8EC] p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#111315]">Worker concurrency allocation</h3>
              <p className="text-xs text-[#6B7280]">Across {workers.length} distributed worker processes</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('workers')}
              className="text-xs font-medium text-[#111315] hover:underline whitespace-nowrap"
            >
              Manage pool
            </button>
          </div>
          <div className="h-6 w-full rounded-lg bg-[#F1F2F4] overflow-hidden p-0.5">
            <div
              className="h-full rounded-md hatched-green transition-all duration-300"
              style={{ width: `${Math.max(8, slotPct)}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
            <span className="font-semibold text-[#111315]">
              {activeSlots} active slots ({slotPct}%)
            </span>
            <span className="text-[#6B7280]">{maxSlots} total capacity</span>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E6E8EC] p-6 flex items-center justify-between gap-6 overflow-hidden">
          <div className="max-w-md">
            <h3 className="text-sm font-bold text-[#111315]">
              Dead Letter Queue & retry protection
            </h3>
            <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
              Jobs exhausting exponential backoff retries are preserved with full stack traces and payloads for safe manual replay.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('failed')}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#111315] hover:text-[#16A34A] transition-colors"
            >
              Inspect {jobs.filter((j) => j.status === 'FAILED').length} failed jobs
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Stepped green block mosaic matching Image 2's card motif */}
          <div className="hidden sm:grid grid-cols-4 gap-1 shrink-0 opacity-90" aria-hidden="true">
            <div className="w-4 h-4 rounded-xs bg-transparent" />
            <div className="w-4 h-4 rounded-xs bg-transparent" />
            <div className="w-4 h-4 rounded-xs bg-[#ECFCCB]" />
            <div className="w-4 h-4 rounded-xs bg-[#BEF264]" />
            <div className="w-4 h-4 rounded-xs bg-transparent" />
            <div className="w-4 h-4 rounded-xs bg-[#ECFCCB]" />
            <div className="w-4 h-4 rounded-xs bg-[#A3E635]" />
            <div className="w-4 h-4 rounded-xs bg-[#84CC16]" />
            <div className="w-4 h-4 rounded-xs bg-[#F0FDF4]" />
            <div className="w-4 h-4 rounded-xs bg-[#BBF7D0]" />
            <div className="w-4 h-4 rounded-xs bg-[#4ADE80]" />
            <div className="w-4 h-4 rounded-xs bg-[#F59E0B]" />
          </div>
        </div>
      </div>

      {/* Bottom Bento Row: Queue Breakdown + Health Arc Gauge + Live Tabbed Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Queue Load Distribution (Image 2 Cost Analysis + Image 3 Costs by Category) */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E6E8EC] p-6">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-bold text-[#111315]">Queue workload share</h3>
            <button
              type="button"
              onClick={() => onNavigate('queues')}
              className="text-xs text-[#6B7280] hover:text-[#111315]"
            >
              Queues
            </button>
          </div>
          <div className="text-2xl font-bold text-[#111315] tabular-nums mb-3">
            {totalCompleted.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[#6B7280]">processed</span>
          </div>

          <div className="flex h-3 w-full rounded-md overflow-hidden gap-0.5 mb-4">
            {queues.map((q, idx) => {
              const pct = (q.completed / Math.max(1, totalCompleted)) * 100;
              return (
                <div
                  key={q.id}
                  style={{
                    width: `${Math.max(4, pct)}%`,
                    backgroundColor: queueShareColors[idx % queueShareColors.length],
                  }}
                  title={`${q.name}: ${pct.toFixed(1)}%`}
                />
              );
            })}
          </div>

          <div className="space-y-2.5 text-xs tabular-nums">
            {queues.map((q, idx) => {
              const pct = ((q.completed / Math.max(1, totalCompleted)) * 100).toFixed(0);
              return (
                <div key={q.id} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#374151] font-mono truncate">
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: queueShareColors[idx % queueShareColors.length] }}
                    />
                    {q.name}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-semibold text-[#111315]">
                      {q.completed.toLocaleString()}
                    </span>
                    <span className="text-[#71717A] w-8 text-right">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cluster Health Gauge (Image 2 Financial Health Arc) */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#111315]">Cluster health</h3>
              <p className="text-xs text-[#6B7280]">Redis, PostgreSQL & Outbox</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('health')}
              className="text-xs text-[#6B7280] hover:text-[#111315]"
            >
              Details
            </button>
          </div>

          <div className="py-4">
            <SegmentedArcGauge percent={98} label="Operational reliability" />
          </div>

          <div className="border-t border-[#F1F2F4] pt-3 grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
            <div>
              <div className="text-[#71717A]">Redis</div>
              <div className="font-semibold text-[#16A34A] mt-0.5">1.4ms</div>
            </div>
            <div>
              <div className="text-[#71717A]">Postgres</div>
              <div className="font-semibold text-[#16A34A] mt-0.5">3.2ms</div>
            </div>
            <div>
              <div className="text-[#71717A]">Outbox</div>
              <div className="font-semibold text-[#111315] mt-0.5">0 lag</div>
            </div>
          </div>
        </div>

        {/* Compact Tabbed Job Table (Image 3 right panel) */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#111315]">Live job snapshot</h3>
            <div className="flex items-center gap-1 bg-[#F4F5F7] p-0.5 rounded-lg">
              {(['all', 'active', 'failed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMiniTab(tab)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium capitalize transition-colors ${
                    miniTab === tab
                      ? 'bg-white text-[#111315] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111315]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#F1F2F4] flex-1">
            {miniFilteredJobs.map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => onSelectJob(job)}
                className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFBFB] -mx-2 px-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#111315] truncate">{job.name}</div>
                  <div className="text-[11px] font-mono text-[#71717A] truncate">
                    {job.id} · {job.queue}
                  </div>
                </div>
                <JobStatusBadge status={job.status} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
