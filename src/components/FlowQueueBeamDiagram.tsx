import React, { forwardRef, useRef } from 'react';
import {
  CalendarClock,
  Cpu,
  Database,
  FileText,
  Mail,
  Terminal,
  Webhook,
} from 'lucide-react';
import { AnimatedBeam } from './AnimatedBeam';

const NodeCircle = forwardRef<
  HTMLDivElement,
  {
    className?: string;
    label: string;
    sublabel?: string;
    align?: 'left' | 'right' | 'center';
    children?: React.ReactNode;
  }
>(({ className = '', label, sublabel, align = 'center', children }, ref) => {
  return (
    <div className="z-10 flex flex-col items-center gap-1.5">
      <div
        ref={ref}
        className={`flex size-11 sm:size-12 items-center justify-center rounded-full border border-[#D4D4D8] bg-white p-2.5 shadow-[0_6px_20px_-10px_rgba(17,19,21,0.35)] ${className}`}
      >
        {children}
      </div>
      <div
        className={`hidden sm:block text-[11px] leading-tight ${
          align === 'left'
            ? 'text-center'
            : align === 'right'
              ? 'text-center'
              : 'text-center'
        }`}
      >
        <div className="font-semibold text-[#111315] whitespace-nowrap">{label}</div>
        {sublabel && (
          <div className="text-[10px] font-mono text-[#6B7280] whitespace-nowrap">
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
});

NodeCircle.displayName = 'NodeCircle';

export function FlowQueueBeamDiagram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<HTMLDivElement>(null);
  const dbRef = useRef<HTMLDivElement>(null);
  const cronRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const mailRef = useRef<HTMLDivElement>(null);
  const workerRef = useRef<HTMLDivElement>(null);
  const webhookRef = useRef<HTMLDivElement>(null);

  return (
    <div className="rounded-2xl bg-white border border-[#E6E8EC] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div>
          <div className="text-xs font-medium text-[#16A34A]">
            Distributed Job Topology
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#111315]">
            Producers, Redis Queue Hub, and Independent Workers
          </h3>
        </div>
        <div className="text-xs text-[#6B7280] font-mono tabular-nums">
          REST + Outbox → BullMQ → Workers
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative flex h-[320px] sm:h-[340px] w-full items-center justify-center overflow-hidden px-3 py-6 sm:px-10"
      >
        <div className="flex size-full max-h-[260px] max-w-2xl flex-col items-stretch justify-between gap-6">
          {/* Top Row: REST API <-> Email Queue */}
          <div className="flex flex-row items-center justify-between">
            <NodeCircle ref={apiRef} label="REST API" sublabel="POST /jobs">
              <Terminal className="w-5 h-5 text-[#111315]" />
            </NodeCircle>
            <NodeCircle ref={mailRef} label="Email Delivery" sublabel="email-queue">
              <Mail className="w-5 h-5 text-[#16A34A]" />
            </NodeCircle>
          </div>

          {/* Middle Row: Postgres Outbox <-> FlowQueue Core <-> File & PDF Workers */}
          <div className="flex flex-row items-center justify-between">
            <NodeCircle ref={dbRef} label="PostgreSQL" sublabel="Outbox + State">
              <Database className="w-5 h-5 text-[#15803D]" />
            </NodeCircle>

            <NodeCircle
              ref={hubRef}
              label="FlowQueue Core"
              sublabel="Redis + BullMQ"
              className="!size-14 sm:!size-16 !bg-[#141416] !border-[#16A34A] ring-4 ring-[#DCFCE7]"
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="text-white"
              >
                <path
                  d="M3 4.5H10.5M3 8H13M3 11.5H8.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="12.5" cy="4.5" r="1.5" fill="#84CC16" />
                <circle cx="11.5" cy="11.5" r="1.5" fill="#22C55E" />
              </svg>
            </NodeCircle>

            <NodeCircle ref={workerRef} label="Report & File" sublabel="4x Workers">
              <div className="flex items-center justify-center">
                <Cpu className="w-5 h-5 text-[#111315]" />
              </div>
            </NodeCircle>
          </div>

          {/* Bottom Row: Cron Scheduler <-> Webhooks & Alerts */}
          <div className="flex flex-row items-center justify-between">
            <NodeCircle ref={cronRef} label="Cron Scheduler" sublabel="Delayed Jobs">
              <CalendarClock className="w-5 h-5 text-[#111315]" />
            </NodeCircle>
            <NodeCircle ref={webhookRef} label="Webhooks & PDF" sublabel="DLQ + Retries">
              <div className="flex items-center gap-0.5">
                <Webhook className="w-4 h-4 text-[#16A34A]" />
                <FileText className="w-3.5 h-3.5 text-[#111315]" />
              </div>
            </NodeCircle>
          </div>
        </div>

        {/* Left Producers -> Center FlowQueue Hub */}
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={apiRef}
          toRef={hubRef}
          curvature={-65}
          endYOffset={-10}
          gradientStartColor="#84CC16"
          gradientStopColor="#16A34A"
        />
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={dbRef}
          toRef={hubRef}
          gradientStartColor="#22C55E"
          gradientStopColor="#15803D"
          delay={0.4}
        />
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={cronRef}
          toRef={hubRef}
          curvature={65}
          endYOffset={10}
          gradientStartColor="#84CC16"
          gradientStopColor="#16A34A"
          delay={0.8}
        />

        {/* Right Workers <-> Center FlowQueue Hub */}
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={mailRef}
          toRef={hubRef}
          curvature={-65}
          endYOffset={-10}
          reverse
          gradientStartColor="#16A34A"
          gradientStopColor="#84CC16"
          delay={0.2}
        />
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={workerRef}
          toRef={hubRef}
          reverse
          gradientStartColor="#15803D"
          gradientStopColor="#22C55E"
          delay={0.6}
        />
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={webhookRef}
          toRef={hubRef}
          curvature={65}
          endYOffset={10}
          reverse
          gradientStartColor="#16A34A"
          gradientStopColor="#84CC16"
          delay={1.0}
        />
      </div>
    </div>
  );
}
