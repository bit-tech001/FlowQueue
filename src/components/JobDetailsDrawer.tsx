import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  RefreshCw,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { JobRecord } from '../types/flowqueue';
import { JobStatusBadge } from './VisualWidgets';

interface JobDetailsDrawerProps {
  job: JobRecord | null;
  onClose: () => void;
  onRetryJob: (jobId: string) => void;
  onCancelJob: (jobId: string) => void;
  onDeleteJob: (jobId: string) => void;
}

const LIFECYCLE_STEPS = ['CREATED', 'QUEUED', 'PROCESSING', 'COMPLETED'] as const;

export function JobDetailsDrawer({
  job,
  onClose,
  onRetryJob,
  onCancelJob,
  onDeleteJob,
}: JobDetailsDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!job) return null;

  const currentStepIdx =
    job.status === 'FAILED'
      ? 3
      : LIFECYCLE_STEPS.indexOf(job.status as (typeof LIFECYCLE_STEPS)[number]);

  const handleCopyPayload = () => {
    navigator.clipboard?.writeText(JSON.stringify(job.payload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/25 transition-opacity"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[560px] h-full bg-white border-l border-[#E5E7EB] shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#ECEEF2] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#6B7280] font-mono tabular-nums mb-1">
              <span>{job.id}</span>
              <span aria-hidden="true">·</span>
              <span>{job.queue}</span>
              <span aria-hidden="true">·</span>
              <span>Priority {job.priority}</span>
            </div>
            <h2 className="text-lg font-bold text-[#111315] truncate">{job.name}</h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <JobStatusBadge status={job.status} />
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F4F5F7] hover:text-[#111315] transition-colors"
              aria-label="Close job details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Lifecycle Stepper */}
          <div>
            <div className="text-xs font-semibold text-[#111315] mb-3">
              Execution Lifecycle
            </div>
            <div className="grid grid-cols-4 gap-2">
              {LIFECYCLE_STEPS.map((step, idx) => {
                const isFailedTerminal = job.status === 'FAILED' && idx === 3;
                const isDone = idx <= currentStepIdx && !isFailedTerminal;
                const displayLabel = isFailedTerminal ? 'FAILED' : step;

                return (
                  <div key={step} className="space-y-1.5">
                    <div
                      className={`h-1.5 rounded-full ${
                        isFailedTerminal
                          ? 'bg-[#EF4444]'
                          : isDone
                            ? 'bg-[#22C55E]'
                            : 'bg-[#E5E7EB]'
                      }`}
                    />
                    <div
                      className={`text-[11px] font-mono ${
                        isFailedTerminal
                          ? 'text-[#B91C1C] font-semibold'
                          : isDone
                            ? 'text-[#111315] font-semibold'
                            : 'text-[#9CA3AF]'
                      }`}
                    >
                      {displayLabel}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Error Callout if Failed */}
          {job.errorReason && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3.5">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#991B1B]">
                    Failure Reason {job.inDeadLetterQueue ? '· Moved to Dead Letter Queue' : ''}
                  </div>
                  <p className="text-xs text-[#7F1D1D] font-mono mt-1 break-words">
                    {job.errorReason}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-y border-[#ECEEF2] py-4 text-xs tabular-nums">
            <div>
              <div className="text-[#71717A] mb-0.5">Worker Node</div>
              <div className="font-mono font-medium text-[#111315]">
                {job.workerId || 'Unassigned'}
              </div>
            </div>
            <div>
              <div className="text-[#71717A] mb-0.5">Attempts</div>
              <div className="font-mono font-medium text-[#111315]">
                {job.attempts} / {job.maxAttempts}
              </div>
            </div>
            <div>
              <div className="text-[#71717A] mb-0.5">Duration</div>
              <div className="font-mono font-medium text-[#111315]">
                {job.durationMs !== null ? `${job.durationMs}ms` : 'In progress'}
              </div>
            </div>
            <div>
              <div className="text-[#71717A] mb-0.5">Backoff Policy</div>
              <div className="font-medium text-[#111315] capitalize">
                {job.backoffType} ({job.backoffDelayMs}ms)
              </div>
            </div>
            <div>
              <div className="text-[#71717A] mb-0.5">Submitted By</div>
              <div className="font-mono text-[#111315]">{job.submittedBy}</div>
            </div>
            <div>
              <div className="text-[#71717A] mb-0.5">Idempotency Key</div>
              <div className="font-mono text-[#111315] truncate" title={job.idempotencyKey}>
                {job.idempotencyKey}
              </div>
            </div>
          </div>

          {/* Payload JSON */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#111315]">Job Payload</span>
              <button
                type="button"
                onClick={handleCopyPayload}
                className="inline-flex items-center gap-1.5 text-xs text-[#6B7280] hover:text-[#111315] transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
            <pre className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-3.5 text-xs font-mono text-[#1F2937] overflow-x-auto leading-relaxed">
              {JSON.stringify(job.payload, null, 2)}
            </pre>
          </div>

          {/* Attempt History */}
          <div>
            <div className="text-xs font-semibold text-[#111315] mb-2.5">
              Attempt History ({job.attemptHistory.length})
            </div>
            {job.attemptHistory.length === 0 ? (
              <div className="rounded-xl border border-[#ECEEF2] bg-[#FAFBFB] px-4 py-3 text-xs text-[#6B7280]">
                No execution attempts yet. Waiting in queue <span className="font-mono">{job.queue}</span>.
              </div>
            ) : (
              <div className="border border-[#ECEEF2] rounded-xl divide-y divide-[#ECEEF2]">
                {job.attemptHistory.map((att) => (
                  <div key={att.attemptNumber} className="p-3 text-xs flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#111315]">
                          Attempt #{att.attemptNumber}
                        </span>
                        <span className="text-[#71717A] font-mono">{att.workerId}</span>
                      </div>
                      {att.errorMessage && (
                        <div className="text-[11px] font-mono text-[#B91C1C] mt-1">
                          {att.errorMessage}
                        </div>
                      )}
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <span
                        className={`font-medium ${
                          att.status === 'COMPLETED'
                            ? 'text-[#15803D]'
                            : att.status === 'FAILED'
                              ? 'text-[#B91C1C]'
                              : 'text-[#B45309]'
                        }`}
                      >
                        {att.status}
                      </span>
                      <div className="text-[11px] text-[#71717A] font-mono mt-0.5">
                        {att.durationMs}ms · {att.startedAt}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Event Timeline */}
          <div>
            <div className="text-xs font-semibold text-[#111315] mb-2.5">
              Execution Events
            </div>
            <div className="space-y-2.5">
              {job.events.map((ev) => (
                <div key={ev.id} className="flex items-start gap-3 text-xs">
                  <span className="font-mono text-[11px] text-[#71717A] tabular-nums shrink-0 pt-0.5">
                    {ev.timestamp}
                  </span>
                  <div className="min-w-0">
                    <span className="font-mono font-medium text-[#111315]">{ev.eventType}</span>
                    <span className="text-[#6B7280] ml-2">{ev.message}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Drawer Actions Footer */}
        <div className="px-6 py-4 border-t border-[#ECEEF2] bg-[#FAFBFB] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onDeleteJob(job.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove Record
          </button>
          <div className="flex items-center gap-2">
            {(job.status === 'QUEUED' || job.status === 'PROCESSING') && (
              <button
                type="button"
                onClick={() => onCancelJob(job.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#111315] hover:bg-[#F4F5F7] transition-colors whitespace-nowrap"
              >
                <XCircle className="w-3.5 h-3.5" />
                Cancel Job
              </button>
            )}
            <button
              type="button"
              onClick={() => onRetryJob(job.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A] transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {job.status === 'FAILED' ? 'Retry from DLQ' : 'Re-run Job'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
