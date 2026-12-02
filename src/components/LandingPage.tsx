import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  Send,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { NavSectionId } from '../types/flowqueue';
import {
  EqualizerBarGauge,
  GradientMarkerBar,
  SparklineChart,
  TickRulerGauge,
} from './VisualWidgets';
import RotatingText from './RotatingText';
import { FlowQueueBeamDiagram } from './FlowQueueBeamDiagram';
import { CodeComparison } from './CodeComparison';

interface LandingPageProps {
  onOpenDashboard: (initialSection?: NavSectionId) => void;
}

const BEFORE_API_CODE = `// Synchronous handler blocks HTTP clients
export async function generateReport(req, res) {
  const { organizationId, period } = req.body;

  // Blocks thread for ~3,400ms // [!code highlight]
  const pdf = await renderMonthlyPdf({ // [!code highlight]
    organizationId, // [!code highlight]
    period, // [!code highlight]
  }); // [!code highlight]

  await sendEmailWithAttachment(pdf); // [!code highlight]
  return res.status(200).json({ ok: true });
}`;

const AFTER_API_CODE = `// Decoupled FlowQueue async job submission
export async function generateReport(req, res) {
  const { organizationId, period } = req.body;

  const job = await flowqueue.enqueue({ // [!code focus]
    queue: 'report-queue', // [!code ++]
    type: 'report', // [!code ++]
    idempotencyKey: \`rep-\${organizationId}-\${period}\`, // [!code ++]
    payload: { organizationId, period, format: 'pdf' }, // [!code ++]
    options: { attempts: 4, backoff: { type: 'exponential', delay: 5000 } }, // [!code ++]
  }); // [!code focus]

  return res.status(202).json({ jobId: job.id, status: 'QUEUED' }); // [!code focus]
}`;

export function LandingPage({ onOpenDashboard }: LandingPageProps) {
  const [jobPrompt, setJobPrompt] = useState('');
  const [traceState, setTraceState] = useState<'idle' | 'running' | 'completed'>('idle');
  const [traceMessage, setTraceMessage] = useState('');

  const [emailInput, setEmailInput] = useState('');
  const [volumeTier, setVolumeTier] = useState('100k – 1M jobs / day');
  const [formError, setFormError] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleEnqueuePreview = (e: React.FormEvent) => {
    e.preventDefault();
    const label =
      jobPrompt.trim() ||
      'Generate monthly billing PDF reports on report-queue with 4 exponential retries';
    setTraceState('running');
    setTraceMessage(`Persisting outbox event for "${label.slice(0, 64)}"...`);
    setTimeout(() => {
      setTraceState('completed');
      setTraceMessage(`Enqueued in report-queue · Worker claimed in 14ms · Completed in 118ms`);
    }, 650);
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes('@') || !emailInput.includes('.')) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    setFormError('');
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white text-[#111315] overflow-x-hidden">
      {/* Atmospheric Emerald Gradient Hero + Dot Matrix Texture fading into Crisp White */}
      <div
        className="relative overflow-hidden"
        style={{
          background:
            'linear-gradient(180deg, #052E16 0%, #0B4624 24%, #15803D 48%, #4ADE80 68%, #DCFCE7 84%, #FFFFFF 100%)',
        }}
      >
        {/* Subtle Halftone Dot Matrix Overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.42) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
            maskImage: 'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 78%)',
            WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 78%)',
          }}
        />

        {/* Strict 3-Zone Top Bar Contract */}
        <header className="relative z-20 max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display font-bold text-lg tracking-tight text-white whitespace-nowrap shrink-0"
          >
            FlowQueue
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-white/85">
            <a
              href="#capabilities"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#architecture"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
            <a
              href="#benchmarks"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Benchmarks
            </a>
            <a
              href="#api"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              REST API
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenDashboard('overview')}
              className="px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-[#22C55E] text-xs font-semibold text-white shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              Open Dashboard
            </button>
          </div>
        </header>

        {/* Centered Hero Stage (matching reference layout) */}
        <section
          id="top"
          className="relative z-10 max-w-[960px] mx-auto px-4 sm:px-6 pt-12 pb-20 sm:pt-20 sm:pb-28 text-center"
        >
          <h1
            className="font-display font-bold tracking-tight text-white leading-[1.16] mx-auto flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-x-3 gap-y-2 max-w-full min-w-0"
            style={{
              fontSize: 'clamp(1.75rem, 4.4vw, 3.65rem)',
            }}
          >
            <span className="whitespace-nowrap">Your job queues,</span>
            <RotatingText
              texts={[
                'live in minutes',
                'built to scale',
                'always resilient',
                'zero silent loss',
              ]}
              effect="slide"
              direction="up"
              highlight={false}
              staggerFrom="last"
              staggerDuration={0.025}
              splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1"
              mainClassName="font-bold max-w-full text-white"
              rotationInterval={2200}
            />
          </h1>

          <p className="mt-4 text-sm sm:text-base text-white/90 max-w-xl mx-auto leading-relaxed">
            Submit background tasks over REST, persist atomically in PostgreSQL, and process across independent Redis workers with real-time observability.
          </p>

          {/* Centered White Composer Card (exact focal element from reference) */}
          <form
            onSubmit={handleEnqueuePreview}
            className="mt-9 mx-auto max-w-[640px] rounded-2xl bg-white border border-black/10 shadow-[0_20px_50px_-12px_rgba(5,46,22,0.28)] p-4 text-left"
          >
            <textarea
              rows={3}
              value={jobPrompt}
              onChange={(e) => setJobPrompt(e.target.value)}
              placeholder="Describe a background job to enqueue — e.g. Generate Q4 billing PDFs on report-queue with 4 exponential retries and idempotency key..."
              className="w-full resize-none bg-transparent text-sm text-[#111315] placeholder:text-[#9CA3AF] focus:outline-none leading-relaxed"
            />

            <div className="mt-2 pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#6B7280] font-mono tabular-nums">
                {traceState === 'idle' && 'Queue: report-queue · Backoff: 5000ms'}
                {traceState === 'running' && (
                  <span className="text-[#15803D] font-medium">{traceMessage}</span>
                )}
                {traceState === 'completed' && (
                  <span className="text-[#15803D] font-medium">{traceMessage}</span>
                )}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                {traceState === 'completed' && (
                  <button
                    type="button"
                    onClick={() => onOpenDashboard('jobs')}
                    className="px-3 py-2 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#111315] hover:bg-[#F5F6F8] transition-colors whitespace-nowrap"
                  >
                    Inspect in Dashboard
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Enqueue job
                  <Send className="w-3 h-3" />
                </button>
              </div>
            </div>
          </form>

          {/* Clean Grounded Highlight Bar below Composer (no pill clutter, clean typographic separators) */}
          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl bg-white/95 border border-[#E5E7EB] shadow-sm px-5 py-2.5 text-xs font-medium text-[#15803D]">
            <span>At-least-once delivery</span>
            <span className="text-[#9CA3AF]" aria-hidden="true">·</span>
            <span>Transactional outbox</span>
            <span className="text-[#9CA3AF]" aria-hidden="true">·</span>
            <span>Automated DLQ replay</span>
          </div>
        </section>
      </div>

      {/* Lower White Canvas Content */}
      <main className="max-w-[1280px] mx-auto px-6 bg-white">
        {/* Heading + 4-Column Benchmark Strip */}
        <section className="pt-4 pb-14">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]"
              style={{ textWrap: 'balance' }}
            >
              Engineering teams process millions of background tasks reliably
            </h2>
            <p className="text-sm text-[#6B7280] mt-2">
              Predictable queue latency, horizontal worker pools, and zero silent job loss.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E6E8EC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECEEF2]">
            <div className="p-5">
              <div className="text-xs text-[#6B7280] font-medium">API submission P95</div>
              <div className="mt-1 text-2xl font-bold text-[#111315] tabular-nums">118ms</div>
              <div className="mt-3">
                <SparklineChart
                  data={[190, 175, 160, 148, 132, 124, 118]}
                  color="#16A34A"
                  fillColor="#22C55E"
                />
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs text-[#6B7280] font-medium">Sustained throughput</div>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-2xl font-bold text-[#111315]">1,233</span>
                <span className="text-xs text-[#16A34A]">jobs/min</span>
              </div>
              <div className="mt-3">
                <EqualizerBarGauge percent={84} />
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs text-[#6B7280] font-medium">Retry recovery rate</div>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-2xl font-bold text-[#111315]">99.4%</span>
                <span className="text-xs text-[#6B7280]">Exponential</span>
              </div>
              <div className="mt-3">
                <TickRulerGauge percent={94} activeColor="#16A34A" />
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs text-[#6B7280] font-medium">Queue SLA compliance</div>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-2xl font-bold text-[#111315]">98.8%</span>
                <span className="text-xs text-[#16A34A]">6 active nodes</span>
              </div>
              <div className="mt-4">
                <GradientMarkerBar percent={92} />
              </div>
            </div>
          </div>
        </section>

        {/* Core Capabilities Bento Grid (01–05 Editorial Numbering) */}
        <section id="capabilities" className="pb-16">
          <div className="mb-8 max-w-2xl">
            <div className="text-xs font-medium text-[#16A34A] mb-1.5">Platform Capabilities</div>
            <h2
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]"
              style={{ textWrap: 'balance' }}
            >
              Everything needed to run reliable background workloads.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="text-xs font-medium text-[#6B7280] mb-1.5">
                  01. Transactional Outbox &amp; Idempotency
                </div>
                <h3 className="text-lg font-bold text-[#111315]">
                  Jobs never disappear between API acceptance and Redis.
                </h3>
                <p className="text-sm text-[#525866] mt-2 leading-relaxed max-w-2xl">
                  Every submitted job and its outbox event commit inside a single PostgreSQL transaction. Idempotency keys reject accidental duplicate submissions while the outbox publisher reliably forwards pending work to BullMQ.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#ECEEF2] text-xs tabular-nums">
                <div className="flex items-center gap-4 text-[#374151]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                    Scoped idempotency keys
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#16A34A]" />
                    Atomic Prisma persistence
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDashboard('health')}
                  className="font-semibold text-[#16A34A] hover:underline whitespace-nowrap"
                >
                  View outbox status
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#6B7280] mb-1.5">
                  02. Horizontal Worker Pool
                </div>
                <h3 className="text-lg font-bold text-[#111315]">
                  Scale workers independently.
                </h3>
                <p className="text-sm text-[#525866] mt-2 leading-relaxed">
                  Run dedicated worker processes per queue with heartbeat health checks, CPU/memory tracking, and graceful pause/drain controls.
                </p>
              </div>
              <div className="pt-3 border-t border-[#ECEEF2]">
                <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                  <span className="text-[#6B7280]">Cluster concurrency</span>
                  <span className="font-mono font-semibold text-[#111315]">42 / 56 slots</span>
                </div>
                <div className="h-2.5 rounded-md bg-[#F1F2F4] overflow-hidden">
                  <div className="h-full w-3/4 hatched-green rounded-md" />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#6B7280] mb-1.5">
                  03. Exponential Backoff &amp; DLQ
                </div>
                <h3 className="text-lg font-bold text-[#111315]">
                  Recover transient outages automatically.
                </h3>
                <p className="text-sm text-[#525866] mt-2 leading-relaxed">
                  Configure max attempts and exponential backoff delays per job. Exhausted jobs enter an explicit Dead Letter Queue for stack-trace inspection and manual replay.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenDashboard('failed')}
                className="text-left text-xs font-semibold text-[#16A34A] hover:underline inline-flex items-center gap-1"
              >
                Inspect Dead Letter Queue <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#6B7280] mb-1.5">
                  04. Delayed &amp; Cron Scheduling
                </div>
                <h3 className="text-lg font-bold text-[#111315]">
                  Timezone-aware recurring runs.
                </h3>
                <p className="text-sm text-[#525866] mt-2 leading-relaxed">
                  Schedule future one-time jobs or recurring cron pipelines for daily billing digests, ledger reconciliations, and webhook waves.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenDashboard('schedules')}
                className="text-left text-xs font-semibold text-[#16A34A] hover:underline inline-flex items-center gap-1"
              >
                Explore Schedules <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#6B7280] mb-1.5">
                  05. Real-Time Observability
                </div>
                <h3 className="text-lg font-bold text-[#111315]">
                  Live execution logs and P95 metrics.
                </h3>
                <p className="text-sm text-[#525866] mt-2 leading-relaxed">
                  Stream Socket.IO job events alongside periodic state reconciliation, structured attempt logs, and throughput latency breakdowns.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenDashboard('analytics')}
                className="text-left text-xs font-semibold text-[#16A34A] hover:underline inline-flex items-center gap-1"
              >
                View Analytics <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Architecture & Scalability Benchmarks Section */}
        <section id="architecture" className="pb-16 space-y-6">
          <FlowQueueBeamDiagram />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 min-w-0 rounded-2xl bg-white border border-[#E6E8EC] p-6 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-[#16A34A] mb-1.5">
                System Architecture
              </div>
              <h2 className="text-xl font-bold text-[#111315]">
                Decoupled submission, storage, and execution.
              </h2>
              <p className="text-xs text-[#525866] mt-2 leading-relaxed">
                Built around Next.js / React, Express REST API, PostgreSQL + Prisma, Redis + BullMQ, independent worker services, and Socket.IO telemetry.
              </p>
            </div>

            <div className="mt-5 divide-y divide-[#F1F2F4] text-xs">
              {[
                ['01. API Gateway', 'Validates payload & idempotency key'],
                ['02. PostgreSQL + Outbox', 'Commits job state and outbox record atomically'],
                ['03. Redis + BullMQ', 'Coordinates priority queues, delays & retries'],
                ['04. Worker Cluster', 'Executes tasks and streams Socket.IO events'],
              ].map(([step, desc]) => (
                <div key={step} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#111315]">{step}</span>
                  <span className="text-[#6B7280] text-right">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            id="benchmarks"
            className="lg:col-span-7 min-w-0 rounded-2xl bg-white border border-[#E6E8EC] overflow-hidden flex flex-col justify-between"
          >
            <div className="px-6 py-4 border-b border-[#ECEEF2] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#111315]">
                  Performance &amp; Fault-Tolerance Targets
                </h3>
                <p className="text-xs text-[#6B7280]">
                  Horizontal scaling and failure recovery validation matrix
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenDashboard('workers')}
                className="text-xs font-semibold text-[#16A34A] hover:underline whitespace-nowrap"
              >
                Inspect worker pool
              </button>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#ECEEF2] bg-[#FCFCFD] text-[11px] font-medium text-[#71717A] uppercase tracking-wider">
                    <th className="py-3 pl-6 pr-3">Scenario</th>
                    <th className="py-3 px-3">Workload</th>
                    <th className="py-3 pl-3 pr-6">Expected Behavior</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F2F4] tabular-nums">
                  <tr>
                    <td className="py-3 pl-6 pr-3 font-semibold text-[#111315]">Worker Scaling</td>
                    <td className="py-3 px-3 font-mono text-[#525866]">1 vs 2 vs 4 workers</td>
                    <td className="py-3 pl-3 pr-6 text-[#374151]">Linear throughput gain across partitioned queues</td>
                  </tr>
                  <tr>
                    <td className="py-3 pl-6 pr-3 font-semibold text-[#111315]">API Burst Load</td>
                    <td className="py-3 px-3 font-mono text-[#525866]">50–100 concurrent clients</td>
                    <td className="py-3 pl-3 pr-6 text-[#374151]">P95 submission latency under 300ms</td>
                  </tr>
                  <tr>
                    <td className="py-3 pl-6 pr-3 font-semibold text-[#111315]">Worker Crash</td>
                    <td className="py-3 px-3 font-mono text-[#525866]">Kill process mid-job</td>
                    <td className="py-3 pl-3 pr-6 text-[#374151]">Stalled-job lock expires and retries safely</td>
                  </tr>
                  <tr>
                    <td className="py-3 pl-6 pr-3 font-semibold text-[#111315]">Redis Outage</td>
                    <td className="py-3 px-3 font-mono text-[#525866]">Broker disconnect</td>
                    <td className="py-3 pl-3 pr-6 text-[#374151]">Outbox pauses publishing and drains on reconnect</td>
                  </tr>
                  <tr>
                    <td className="py-3 pl-6 pr-3 font-semibold text-[#111315]">Duplicate Submit</td>
                    <td className="py-3 px-3 font-mono text-[#525866]">Repeated Idempotency-Key</td>
                    <td className="py-3 pl-3 pr-6 text-[#374151]">Returns existing job without double execution</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          </div>
        </section>

        {/* REST API Developer Experience Section */}
        <section id="api" className="pb-16">
          <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-xl space-y-2.5 min-w-0">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#16A34A]">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Developer REST API</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-[#111315]">
                  Replace blocking handlers with one async enqueue call.
                </h2>
                <p className="text-sm text-[#525866] leading-relaxed">
                  Offload heavy PDF generation, email batches, and webhooks onto BullMQ queues with built-in idempotency keys and exponential backoff.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenDashboard('docs')}
                  className="px-4 py-2 rounded-lg bg-[#16A34A] text-xs font-semibold text-white hover:bg-[#15803D] transition-colors whitespace-nowrap"
                >
                  Open API Reference
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDashboard('api-keys')}
                  className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#111315] hover:bg-[#F5F6F8] transition-colors whitespace-nowrap"
                >
                  Manage API Keys
                </button>
              </div>
            </div>

            <div className="min-w-0">
              <CodeComparison
                beforeCode={BEFORE_API_CODE}
                afterCode={AFTER_API_CODE}
                language="typescript"
                filename="routes/reports.ts"
                highlightColor="rgba(22, 163, 74, 0.11)"
              />
            </div>
          </div>
        </section>

        {/* Conversion / Deployment Blueprint Form */}
        <section className="pb-16">
          <div className="rounded-2xl bg-[#F8FAF9] border border-[#E6E8EC] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 min-w-0">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]"
                style={{ textWrap: 'balance' }}
              >
                Ready to run FlowQueue on your stack?
              </h2>
              <p className="text-sm text-[#525866] mt-2.5 leading-relaxed max-w-lg">
                Explore the live interactive dashboard immediately, or request the Docker Compose deployment bundle and k6 load-testing suite.
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onOpenDashboard('overview')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A34A] text-xs font-semibold text-white hover:bg-[#15803D] transition-colors whitespace-nowrap"
                >
                  Launch FlowQueue Dashboard
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 min-w-0">
              {formSubmitted ? (
                <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-bold text-[#14532D]">
                        Deployment kit link prepared
                      </div>
                      <p className="text-xs text-[#166534] mt-1 leading-relaxed">
                        We registered <span className="font-mono font-semibold">{emailInput}</span> for the {volumeTier} Docker &amp; BullMQ blueprint.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFormSubmitted(false);
                          setEmailInput('');
                        }}
                        className="mt-3 text-xs font-semibold text-[#14532D] underline"
                      >
                        Send to another address
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleRequestSubmit}
                  className="rounded-xl border border-[#ECEEF2] bg-white p-5 space-y-3.5"
                >
                  <div>
                    <label className="block text-xs font-medium text-[#374151] mb-1">
                      Work Email
                    </label>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="engineer@company.dev"
                      className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] bg-white text-sm text-[#111315] focus:outline-none focus:border-[#16A34A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#374151] mb-1">
                      Estimated Daily Job Volume
                    </label>
                    <select
                      value={volumeTier}
                      onChange={(e) => setVolumeTier(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] bg-white text-sm text-[#111315] focus:outline-none focus:border-[#16A34A]"
                    >
                      <option>Under 100k jobs / day</option>
                      <option>100k – 1M jobs / day</option>
                      <option>1M – 10M jobs / day</option>
                      <option>10M+ jobs / day</option>
                    </select>
                  </div>
                  {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#141416] text-xs font-semibold text-white hover:bg-[#27272A] transition-colors"
                  >
                    Request Deployment Blueprint
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E6E8EC] bg-white">
        <div className="max-w-[1280px] mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B7280]">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-sm text-[#111315]">FlowQueue</span>
            <span aria-hidden="true">·</span>
            <span>Distributed Background Job Processing Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenDashboard('overview')}
              className="hover:text-[#111315] transition-colors"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => onOpenDashboard('jobs')}
              className="hover:text-[#111315] transition-colors"
            >
              All Jobs
            </button>
            <button
              type="button"
              onClick={() => onOpenDashboard('queues')}
              className="hover:text-[#111315] transition-colors"
            >
              Queues
            </button>
            <button
              type="button"
              onClick={() => onOpenDashboard('workers')}
              className="hover:text-[#111315] transition-colors"
            >
              Workers
            </button>
            <button
              type="button"
              onClick={() => onOpenDashboard('docs')}
              className="hover:text-[#111315] transition-colors"
            >
              API Docs
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
