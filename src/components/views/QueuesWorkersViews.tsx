import React, { useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  Plus,
  Search,
  Server,
} from 'lucide-react';
import { QueueRecord, WorkerRecord } from '../../types/flowqueue';
import {
  EqualizerBarGauge,
  SparklineChart,
  TickRulerGauge,
  WorkerStatusBadge,
} from '../VisualWidgets';

export function QueuesView({
  queues,
  onToggleQueueStatus,
  onOpenCreateQueue,
  onInspectQueueJobs,
}: {
  queues: QueueRecord[];
  onToggleQueueStatus: (id: string) => void;
  onOpenCreateQueue: () => void;
  onInspectQueueJobs: () => void;
}) {
  const [search, setSearch] = useState('');
  const filtered = queues.filter((q) =>
    q.name.toLowerCase().includes(search.toLowerCase()) ||
    q.description.toLowerCase().includes(search.toLowerCase())
  );

  const totalWaiting = queues.reduce((s, q) => s + q.waiting, 0);
  const totalThroughput = queues.reduce((s, q) => s + q.throughputPerMin, 0);

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="rounded-2xl bg-white border border-[#E6E8EC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECEEF2]">
        <div className="p-5">
          <div className="text-xs text-[#6B7280]">Configured queues</div>
          <div className="mt-1 text-2xl font-bold text-[#111315] tabular-nums">
            {queues.length}
          </div>
          <div className="mt-2">
            <TickRulerGauge percent={85} />
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#6B7280]">Total waiting</div>
          <div className="mt-1 text-2xl font-bold text-[#111315] tabular-nums">
            {totalWaiting.toLocaleString()}
          </div>
          <div className="mt-2">
            <SparklineChart data={[320, 410, 390, 480, 440, 444]} color="#18181B" />
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#6B7280]">Combined throughput</div>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold text-[#111315]">{totalThroughput}</span>
            <span className="text-xs text-[#16A34A]">jobs/min</span>
          </div>
          <div className="mt-2">
            <EqualizerBarGauge percent={78} />
          </div>
        </div>
        <div className="p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs text-[#6B7280]">Queue provisioning</div>
            <div className="text-xs text-[#374151] mt-1">
              Partition workloads by queue SLA and concurrency limit.
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenCreateQueue}
            className="mt-3 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Queue
          </button>
        </div>
      </div>

      {/* Queue Table Card */}
      <div className="rounded-2xl bg-white border border-[#E6E8EC] overflow-hidden">
        <div className="px-6 py-3.5 border-b border-[#ECEEF2] flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#111315]">Active Queue Registry</h2>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter queues..."
              className="pl-8 pr-3 py-1.5 w-60 rounded-lg border border-[#E5E7EB] text-xs text-[#111315] focus:outline-none focus:border-[#141416]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECEEF2] text-[11px] font-medium text-[#71717A] uppercase tracking-wider bg-[#FCFCFD]">
                <th className="py-3 pl-6 pr-3">Queue</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Waiting</th>
                <th className="py-3 px-3 text-right">Active</th>
                <th className="py-3 px-3 text-right">Completed</th>
                <th className="py-3 px-3 text-right">Failed</th>
                <th className="py-3 px-3 text-right">Throughput</th>
                <th className="py-3 px-3 text-right">Avg Wait</th>
                <th className="py-3 pl-3 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F2F4] text-[13px] tabular-nums">
              {filtered.map((q) => (
                <tr key={q.id} className="hover:bg-[#FAFBFB] transition-colors">
                  <td className="py-3.5 pl-6 pr-3">
                    <button
                      type="button"
                      onClick={onInspectQueueJobs}
                      className="text-left group"
                    >
                      <div className="font-mono font-semibold text-xs text-[#111315] group-hover:underline">
                        {q.name}
                      </div>
                      <div className="text-xs text-[#6B7280] mt-0.5 max-w-xs truncate">
                        {q.description}
                      </div>
                    </button>
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-medium ${
                        q.status === 'Active'
                          ? 'bg-[#DCFCE7] border-[#BBF7D0] text-[#15803D]'
                          : 'bg-[#FEF3C7] border-[#FDE68A] text-[#B45309]'
                      }`}
                    >
                      {q.status === 'Active' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Pause className="w-3 h-3" />
                      )}
                      {q.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs text-[#111315]">
                    {q.waiting}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs text-[#111315]">
                    {q.active} / {q.concurrencyLimit}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs text-[#15803D]">
                    {q.completed.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs text-[#B91C1C]">
                    {q.failed}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs text-[#111315]">
                    {q.throughputPerMin}/m
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs text-[#6B7280]">
                    {q.avgWaitMs}ms
                  </td>
                  <td className="py-3.5 pl-3 pr-6 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleQueueStatus(q.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#111315] hover:bg-[#F5F6F8] whitespace-nowrap"
                    >
                      {q.status === 'Active' ? (
                        <>
                          <Pause className="w-3 h-3" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          Resume
                        </>
                      )}
                    </button>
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

export function WorkersView({
  workers,
  onToggleWorkerPause,
}: {
  workers: WorkerRecord[];
  onToggleWorkerPause: (id: string) => void;
}) {
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const regions = ['all', ...Array.from(new Set(workers.map((w) => w.region)))];
  const filtered = workers.filter(
    (w) => regionFilter === 'all' || w.region === regionFilter
  );

  const healthyCount = workers.filter(
    (w) => w.status === 'Online' || w.status === 'Busy' || w.status === 'Idle'
  ).length;
  const totalCompleted = workers.reduce((s, w) => s + w.completedCount, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#111315]">Distributed Worker Nodes</h2>
          <p className="text-xs text-[#6B7280]">
            {healthyCount} of {workers.length} workers reporting active heartbeats · {totalCompleted.toLocaleString()} cumulative completions
          </p>
        </div>

        <div className="flex items-center gap-1 bg-white border border-[#E5E7EB] p-1 rounded-xl">
          {regions.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegionFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                regionFilter === r
                  ? 'bg-[#141416] text-white'
                  : 'text-[#6B7280] hover:text-[#111315]'
              }`}
            >
              {r === 'all' ? 'All regions' : r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((w) => {
          const loadPct = Math.round((w.activeJobs / Math.max(1, w.concurrency)) * 100);
          return (
            <div
              key={w.id}
              className="rounded-2xl bg-white border border-[#E6E8EC] p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F4F5F7] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                      <Server className="w-4 h-4 text-[#111315]" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-bold text-[#111315] truncate">
                        {w.name}
                      </div>
                      <div className="text-[11px] text-[#71717A] tabular-nums">
                        {w.region} · Heartbeat {w.lastHeartbeat}
                      </div>
                    </div>
                  </div>
                  <WorkerStatusBadge status={w.status} />
                </div>

                {/* Concurrency Load */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                    <span className="text-[#6B7280]">Concurrency slot usage</span>
                    <span className="font-mono font-semibold text-[#111315]">
                      {w.activeJobs} / {w.concurrency} ({loadPct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F1F2F4] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        w.status === 'Unhealthy'
                          ? 'bg-[#EF4444]'
                          : loadPct >= 80
                            ? 'bg-[#F59E0B]'
                            : 'bg-[#22C55E]'
                      }`}
                      style={{ width: `${Math.max(4, loadPct)}%` }}
                    />
                  </div>
                </div>

                {/* CPU & Memory Tick Gauges */}
                <div className="mt-4 grid grid-cols-2 gap-4 pt-3 border-t border-[#F1F2F4]">
                  <div>
                    <div className="flex items-center justify-between text-[11px] tabular-nums mb-1">
                      <span className="text-[#6B7280]">CPU</span>
                      <span className="font-mono font-semibold text-[#111315]">
                        {w.cpuPercent}%
                      </span>
                    </div>
                    <TickRulerGauge
                      percent={w.cpuPercent}
                      ticks={20}
                      activeColor={w.cpuPercent > 85 ? '#DC2626' : '#18181B'}
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-[11px] tabular-nums mb-1">
                      <span className="text-[#6B7280]">Memory</span>
                      <span className="font-mono font-semibold text-[#111315]">
                        {w.memoryPercent}%
                      </span>
                    </div>
                    <TickRulerGauge
                      percent={w.memoryPercent}
                      ticks={20}
                      activeColor={w.memoryPercent > 85 ? '#DC2626' : '#16A34A'}
                    />
                  </div>
                </div>

                {/* Queues */}
                <div className="mt-3 text-[11px] text-[#6B7280] font-mono truncate">
                  Subscribed: {w.queues.join(', ')}
                </div>
              </div>

              <div className="pt-3 border-t border-[#F1F2F4] flex items-center justify-between gap-2 text-xs tabular-nums">
                <div className="text-[#6B7280]">
                  <strong className="text-[#111315]">{w.completedCount.toLocaleString()}</strong> ok ·{' '}
                  <strong className="text-[#B91C1C]">{w.failedCount}</strong> fail
                </div>
                <button
                  type="button"
                  onClick={() => onToggleWorkerPause(w.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#111315] hover:bg-[#F5F6F8] whitespace-nowrap"
                >
                  {w.status === 'Offline' || w.status === 'Idle' ? (
                    <>
                      <Play className="w-3 h-3" />
                      Resume
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3" />
                      Drain / Pause
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
