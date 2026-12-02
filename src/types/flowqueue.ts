export type NavSectionId =
  | 'overview'
  | 'jobs'
  | 'queues'
  | 'workers'
  | 'schedules'
  | 'failed'
  | 'analytics'
  | 'logs'
  | 'health'
  | 'api-keys'
  | 'settings'
  | 'docs';

export type JobStatus = 'CREATED' | 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export type JobType = 'email' | 'report' | 'file' | 'notification' | 'image' | 'webhook';

export interface JobAttempt {
  attemptNumber: number;
  status: 'COMPLETED' | 'FAILED' | 'PROCESSING';
  workerId: string;
  durationMs: number;
  errorMessage?: string;
  startedAt: string;
  completedAt?: string;
}

export interface JobEvent {
  id: string;
  eventType:
    | 'job:created'
    | 'outbox:published'
    | 'job:queued'
    | 'job:started'
    | 'job:progress'
    | 'job:completed'
    | 'job:failed'
    | 'job:retried';
  message: string;
  timestamp: string;
}

export interface JobRecord {
  id: string;
  name: string;
  type: JobType;
  queue: string;
  status: JobStatus;
  priority: number;
  attempts: number;
  maxAttempts: number;
  backoffType: 'exponential' | 'fixed';
  backoffDelayMs: number;
  durationMs: number | null;
  workerId: string | null;
  idempotencyKey: string;
  submittedBy: string;
  createdAt: string;
  scheduledFor?: string;
  errorReason?: string;
  inDeadLetterQueue?: boolean;
  payload: Record<string, unknown>;
  attemptHistory: JobAttempt[];
  events: JobEvent[];
}

export interface QueueRecord {
  id: string;
  name: string;
  description: string;
  status: 'Active' | 'Paused';
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  throughputPerMin: number;
  avgWaitMs: number;
  concurrencyLimit: number;
}

export type WorkerStatus = 'Online' | 'Busy' | 'Idle' | 'Offline' | 'Unhealthy';

export interface WorkerRecord {
  id: string;
  name: string;
  region: string;
  status: WorkerStatus;
  activeJobs: number;
  concurrency: number;
  cpuPercent: number;
  memoryPercent: number;
  lastHeartbeat: string;
  completedCount: number;
  failedCount: number;
  queues: string[];
  uptime: string;
}

export interface ScheduleRecord {
  id: string;
  name: string;
  queue: string;
  jobType: JobType;
  mode: 'Recurring' | 'One-time';
  cronOrTime: string;
  timezone: string;
  nextRun: string;
  lastRun: string;
  status: 'Active' | 'Paused';
  payload: Record<string, unknown>;
}

export interface ExecutionLogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  event: string;
  jobId?: string;
  queue?: string;
  workerId?: string;
  message: string;
  metadata: Record<string, unknown>;
}

export interface ApiKeyRecord {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  createdAt: string;
  lastUsed: string;
  status: 'Active' | 'Revoked';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}
