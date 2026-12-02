import React, { useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Plus,
  Trash2,
} from 'lucide-react';
import { ApiKeyRecord } from '../../types/flowqueue';
import { USER_PROFILE } from '../../data/flowqueueData';

export function ApiKeysView({
  apiKeys,
  onCreateKey,
  onRevokeKey,
}: {
  apiKeys: ApiKeyRecord[];
  onCreateKey: (name: string, scopes: string[]) => void;
  onRevokeKey: (id: string) => void;
}) {
  const [name, setName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateKey(name.trim(), ['jobs:write', 'jobs:read']);
    setName('');
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6">
        <h2 className="text-sm font-bold text-[#111315]">Generate API Key</h2>
        <p className="text-xs text-[#6B7280] mt-0.5 mb-4">
          Issue scoped Bearer tokens for submitting background jobs via REST APIs
        </p>
        <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Payment Service Worker Key"
            className="flex-1 min-w-[240px] px-3 py-2 rounded-lg border border-[#E4E6EA] text-xs text-[#111315] focus:outline-none focus:border-[#141416]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Key
          </button>
        </form>
      </div>

      <div className="rounded-2xl bg-white border border-[#E6E8EC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#ECEEF2]">
          <h3 className="text-sm font-bold text-[#111315]">Active Workspace Tokens</h3>
        </div>
        <div className="divide-y divide-[#F1F2F4]">
          {apiKeys.map((k) => (
            <div key={k.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#F4F5F7] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4 text-[#374151]" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#111315]">{k.name}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                        k.status === 'Active'
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-[#FEE2E2] text-[#B91C1C]'
                      }`}
                    >
                      {k.status}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#6B7280] mt-0.5">
                    {k.prefix} · Scopes: {k.scopes.join(', ')} · Last used {k.lastUsed}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(k.prefix);
                    setCopiedId(k.id);
                    setTimeout(() => setCopiedId(null), 1400);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F5F6F8]"
                >
                  {copiedId === k.id ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === k.id ? 'Copied' : 'Copy'}
                </button>
                {k.status === 'Active' && (
                  <button
                    type="button"
                    onClick={() => onRevokeKey(k.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Revoke
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SettingsView({ onSaveSettings }: { onSaveSettings: () => void }) {
  const [name, setName] = useState(USER_PROFILE.name);
  const [defaultRetries, setDefaultRetries] = useState(4);
  const [backoffDelay, setBackoffDelay] = useState(5000);
  const [dlqRetentionDays, setDlqRetentionDays] = useState(30);
  const [idempotencyTtlHours, setIdempotencyTtlHours] = useState(24);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings();
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
      <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#111315]">Operator Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm focus:outline-none focus:border-[#141416]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">Email Address</label>
            <input
              type="email"
              defaultValue={USER_PROFILE.email}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm focus:outline-none focus:border-[#141416]"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#111315]">Retry &amp; Dead Letter Queue Policy</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              Default Max Retries
            </label>
            <input
              type="number"
              min={1}
              max={15}
              value={defaultRetries}
              onChange={(e) => setDefaultRetries(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              Exponential Base Delay (ms)
            </label>
            <input
              type="number"
              step={500}
              value={backoffDelay}
              onChange={(e) => setBackoffDelay(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              DLQ Retention Window (days)
            </label>
            <input
              type="number"
              value={dlqRetentionDays}
              onChange={(e) => setDlqRetentionDays(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              Idempotency Key TTL (hours)
            </label>
            <input
              type="number"
              value={idempotencyTtlHours}
              onChange={(e) => setIdempotencyTtlHours(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E6EA] text-sm tabular-nums"
            />
          </div>
        </div>
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#141416] text-xs font-medium text-white hover:bg-[#27272A]"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </form>
  );
}

export function DocsView() {
  const [copied, setCopied] = useState(false);

  const sampleCurl = `curl -X POST https://api.flowqueue.dev/api/v1/jobs \\
  -H "Authorization: Bearer fq_live_98a4..." \\
  -H "Idempotency-Key: report-2026-001" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Generate Monthly Report",
    "type": "report",
    "queue": "report-queue",
    "priority": 5,
    "payload": {
      "reportType": "monthly",
      "format": "pdf"
    },
    "options": {
      "attempts": 4,
      "backoff": {
        "type": "exponential",
        "delay": 5000
      }
    }
  }'`;

  return (
    <div className="max-w-4xl space-y-5">
      <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h2 className="text-base font-bold text-[#111315]">Submitting Background Jobs</h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Jobs are persisted atomically with an Outbox event before BullMQ dispatch
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(sampleCurl);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F5F6F8] whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy snippet'}
          </button>
        </div>

        <pre className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-4 text-xs font-mono text-[#1F2937] overflow-x-auto leading-relaxed">
          {sampleCurl}
        </pre>
      </div>

      <div className="rounded-2xl bg-white border border-[#E6E8EC] p-6">
        <h3 className="text-sm font-bold text-[#111315] mb-3">Core REST Endpoints</h3>
        <div className="divide-y divide-[#F1F2F4] text-xs">
          {[
            ['POST', '/api/v1/jobs', 'Persist job + outbox record and publish to Redis'],
            ['GET', '/api/v1/jobs/:id', 'Inspect payload, execution attempts, and timeline events'],
            ['POST', '/api/v1/jobs/:id/retry', 'Replay a failed job from the Dead Letter Queue'],
            ['GET', '/api/v1/queues/:id/stats', 'Retrieve waiting, active, throughput, and wait latency'],
            ['POST', '/api/v1/workers/:id/pause', 'Gracefully drain and pause an independent worker node'],
          ].map(([method, path, desc]) => (
            <div key={path} className="py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-mono font-semibold px-2 py-0.5 rounded bg-[#F4F5F7] text-[#111315] w-14 text-center">
                  {method}
                </span>
                <span className="font-mono text-[#111315]">{path}</span>
              </div>
              <span className="text-[#6B7280]">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
