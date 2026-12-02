import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  PauseCircle,
  WifiOff,
} from 'lucide-react';
import { JobStatus, WorkerStatus } from '../types/flowqueue';

export function SparklineChart({
  data,
  color = '#18181B',
  fillColor,
  height = 28,
}: {
  data: number[];
  color?: string;
  fillColor?: string;
  height?: number;
}) {
  const width = 132;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / Math.max(1, data.length - 1)) * width;
    const y = height - 4 - ((v - min) / range) * (height - 8);
    return { x, y };
  });

  const linePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full overflow-visible"
      style={{ height }}
      aria-hidden="true"
    >
      {fillColor && (
        <defs>
          <linearGradient id={`spark-fill-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillColor} stopOpacity="0.2" />
            <stop offset="100%" stopColor={fillColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>
      )}
      {fillColor && (
        <path
          d={areaPath}
          fill={`url(#spark-fill-${color.replace('#', '')})`}
        />
      )}
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TickRulerGauge({
  percent,
  ticks = 34,
  activeColor = '#18181B',
  markerPosition,
}: {
  percent: number;
  ticks?: number;
  activeColor?: string;
  markerPosition?: number;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const activeCount = Math.round((clamped / 100) * ticks);
  const markerPct = markerPosition !== undefined ? markerPosition : clamped;

  return (
    <div className="relative pt-3 select-none" aria-label={`${clamped}%`}>
      <div
        className="absolute top-0 -translate-x-1/2 text-[9px] leading-none text-[#18181B]"
        style={{ left: `${Math.max(4, Math.min(96, markerPct))}%` }}
      >
        ▼
      </div>
      <div className="flex items-center justify-between gap-[2px] h-3">
        {Array.from({ length: ticks }).map((_, idx) => {
          const isMajor = idx % 5 === 0;
          const isActive = idx < activeCount;
          return (
            <span
              key={idx}
              className="block w-[1.5px] rounded-full transition-colors"
              style={{
                height: isMajor ? '11px' : '7px',
                backgroundColor: isActive ? activeColor : '#E4E4E7',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function EqualizerBarGauge({
  percent,
  bars = 26,
}: {
  percent: number;
  bars?: number;
}) {
  const activeBars = Math.round((Math.max(0, Math.min(100, percent)) / 100) * bars);

  return (
    <div className="relative pt-3 select-none">
      <div
        className="absolute top-0 -translate-x-1/2 text-[9px] leading-none text-[#18181B]"
        style={{ left: `${Math.max(5, Math.min(95, percent))}%` }}
      >
        ▼
      </div>
      <div className="flex items-end justify-between gap-[2px] h-4">
        {Array.from({ length: bars }).map((_, idx) => {
          const isAmber = idx >= 7 && idx <= 10;
          const isActive = idx < activeBars;
          return (
            <span
              key={idx}
              className="flex-1 rounded-[1.5px]"
              style={{
                height: '13px',
                backgroundColor: !isActive
                  ? '#E5E7EB'
                  : isAmber
                    ? '#EAB308'
                    : '#16A34A',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function GradientMarkerBar({ percent }: { percent: number }) {
  const clamped = Math.max(4, Math.min(96, percent));
  return (
    <div className="relative pt-3 select-none">
      <div
        className="absolute top-0 -translate-x-1/2 text-[9px] leading-none text-[#18181B]"
        style={{ left: `${clamped}%` }}
      >
        ▼
      </div>
      <div className="h-2 w-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#84CC16] to-[#16A34A]" />
    </div>
  );
}

export function SegmentedArcGauge({
  percent,
  label,
}: {
  percent: number;
  label: string;
}) {
  const segments = 10;
  const filledSegments = Math.round((Math.max(0, Math.min(100, percent)) / 100) * segments);
  const cx = 100;
  const cy = 92;
  const rOuter = 78;
  const rInner = 54;

  const arcPaths = Array.from({ length: segments }).map((_, i) => {
    const gapDeg = 3.2;
    const totalDeg = 180;
    const segDeg = totalDeg / segments;
    const startAngleDeg = 180 + i * segDeg + gapDeg / 2;
    const endAngleDeg = 180 + (i + 1) * segDeg - gapDeg / 2;
    const toRad = (d: number) => (d * Math.PI) / 180;

    const x1 = cx + rOuter * Math.cos(toRad(startAngleDeg));
    const y1 = cy + rOuter * Math.sin(toRad(startAngleDeg));
    const x2 = cx + rOuter * Math.cos(toRad(endAngleDeg));
    const y2 = cy + rOuter * Math.sin(toRad(endAngleDeg));
    const x3 = cx + rInner * Math.cos(toRad(endAngleDeg));
    const y3 = cy + rInner * Math.sin(toRad(endAngleDeg));
    const x4 = cx + rInner * Math.cos(toRad(startAngleDeg));
    const y4 = cy + rInner * Math.sin(toRad(startAngleDeg));

    const d = [
      `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
      `A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
      `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
      `A ${rInner} ${rInner} 0 0 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
      'Z',
    ].join(' ');

    const palette = [
      '#BEF264',
      '#A3E635',
      '#84CC16',
      '#65A30D',
      '#4ADE80',
      '#22C55E',
      '#16A34A',
      '#15803D',
      '#166534',
      '#14532D',
    ];

    return {
      d,
      fill: i < filledSegments ? palette[Math.min(i, palette.length - 1)] : '#EEF0F3',
    };
  });

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 200 105" className="w-full max-w-[210px]">
        {arcPaths.map((seg, i) => (
          <path key={i} d={seg.d} fill={seg.fill} />
        ))}
      </svg>
      <div className="-mt-9 text-center">
        <div className="text-2xl font-bold tracking-tight text-[#111315] tabular-nums">
          {percent}%
        </div>
        <div className="text-xs text-[#6B7280] mt-0.5">{label}</div>
      </div>
    </div>
  );
}

export interface VolumePoint {
  label: string;
  completed: number;
  queued: number;
  failed: number;
  capacity: number;
}

export function VolumeStackedChart({
  data,
  mode,
}: {
  data: VolumePoint[];
  mode: 'bar' | 'line';
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number>(Math.min(3, data.length - 1));
  const maxCap = Math.max(...data.map((d) => d.capacity));
  const activePoint = data[hoveredIdx] || data[0];

  if (mode === 'line') {
    const w = 520;
    const h = 195;
    const padX = 20;
    const padY = 18;
    const pts = data.map((d, i) => {
      const x = padX + (i / Math.max(1, data.length - 1)) * (w - padX * 2);
      const y = h - padY - (d.completed / maxCap) * (h - padY * 2);
      return { x, y, d, i };
    });
    const pathD = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const areaD = `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padY} L ${pts[0].x.toFixed(1)} ${h - padY} Z`;

    return (
      <div className="relative pt-2">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[210px] overflow-visible">
          <defs>
            <linearGradient id="vol-line-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#84CC16" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#84CC16" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75, 1].map((r) => {
            const y = h - padY - r * (h - padY * 2);
            return (
              <line
                key={r}
                x1={padX}
                y1={y}
                x2={w - padX}
                y2={y}
                stroke="#F1F2F4"
                strokeWidth="1"
              />
            );
          })}
          <path d={areaD} fill="url(#vol-line-grad)" />
          <path
            d={pathD}
            fill="none"
            stroke="#65A30D"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {pts.map((p) => (
            <g
              key={p.i}
              onMouseEnter={() => setHoveredIdx(p.i)}
              className="cursor-pointer"
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={hoveredIdx === p.i ? 5 : 3.5}
                fill={hoveredIdx === p.i ? '#16A34A' : '#FFFFFF'}
                stroke="#16A34A"
                strokeWidth="2"
              />
              <text
                x={p.x}
                y={h - 2}
                textAnchor="middle"
                className="fill-[#71717A] text-[11px]"
              >
                {p.d.label}
              </text>
            </g>
          ))}
        </svg>
        <div className="mt-2 flex items-center justify-between text-xs text-[#6B7280] border-t border-[#F1F2F4] pt-2.5 tabular-nums">
          <span className="font-medium text-[#111315]">{activePoint.label} snapshot</span>
          <div className="flex items-center gap-4">
            <span>Completed: <strong className="text-[#111315]">{activePoint.completed.toLocaleString()}</strong></span>
            <span>Queued: <strong className="text-[#111315]">{activePoint.queued.toLocaleString()}</strong></span>
            <span>Failed: <strong className="text-[#111315]">{activePoint.failed.toLocaleString()}</strong></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative pt-3">
      <div className="grid grid-cols-1 gap-2">
        <div className="relative h-[208px] flex items-end justify-between gap-3 sm:gap-5 px-2 border-b border-[#ECEEF2] pb-2">
          {data.map((d, idx) => {
            const isHovered = hoveredIdx === idx;
            const totalPct = Math.min(100, ((d.completed + d.queued + d.failed) / maxCap) * 100);
            const completedH = Math.max(8, (d.completed / maxCap) * 100);
            const queuedH = Math.max(4, (d.queued / maxCap) * 100);
            const failedH = Math.max(3, (d.failed / maxCap) * 100);

            return (
              <div
                key={d.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                className="relative flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
              >
                {isHovered && (
                  <div className="hidden sm:block absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-44 rounded-xl bg-white border border-[#E5E7EB] shadow-lg p-2.5 text-[11px] pointer-events-none">
                    <div className="font-medium text-[#6B7280] mb-1.5">
                      {d.label} · Batch Window
                    </div>
                    <div className="space-y-1 tabular-nums">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[#374151]">
                          <span className="w-1.5 h-1.5 rounded-sm bg-[#84CC16]" />
                          Completed
                        </span>
                        <span className="font-semibold text-[#111315]">
                          {d.completed.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[#374151]">
                          <span className="w-1.5 h-1.5 rounded-sm bg-[#A3E635]" />
                          Queued
                        </span>
                        <span className="font-semibold text-[#111315]">
                          {d.queued.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[#374151]">
                          <span className="w-1.5 h-1.5 rounded-sm bg-[#F59E0B]" />
                          Failed
                        </span>
                        <span className="font-semibold text-[#111315]">
                          {d.failed.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  className={`w-full max-w-[46px] h-[178px] rounded-xl overflow-hidden flex flex-col justify-end p-0.5 transition-all duration-150 ${
                    isHovered
                      ? 'bg-[#F4F5F7] ring-1 ring-[#D4D4D8]'
                      : 'bg-[#F8F9FA]'
                  }`}
                >
                  <div
                    className="w-full flex flex-col justify-end gap-[2px] transition-all"
                    style={{ height: `${Math.max(24, totalPct)}%` }}
                  >
                    <div
                      className="w-full rounded-t-[6px] transition-colors"
                      style={{
                        height: `${Math.max(12, queuedH)}%`,
                        backgroundColor: isHovered ? '#BEF264' : '#E5E7EB',
                      }}
                    />
                    <div
                      className="w-full transition-colors"
                      style={{
                        height: `${Math.max(36, completedH)}%`,
                        background: isHovered
                          ? 'repeating-linear-gradient(-45deg, #84CC16, #84CC16 5px, #74B812 5px, #74B812 10px)'
                          : '#EBECEF',
                      }}
                    />
                    <div
                      className="w-full rounded-b-[6px] transition-colors"
                      style={{
                        height: `${Math.max(8, failedH)}%`,
                        backgroundColor: isHovered ? '#F59E0B' : '#E2E4E8',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between px-2">
          {data.map((d, idx) => (
            <button
              key={d.label}
              type="button"
              onClick={() => setHoveredIdx(idx)}
              className={`flex-1 text-center text-xs transition-colors ${
                hoveredIdx === idx
                  ? 'font-semibold text-[#111315]'
                  : 'text-[#71717A] hover:text-[#111315]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface AnalyticsPoint {
  day: string;
  completed: number;
  prevCompleted: number;
  queued: number;
  failed: number;
  p95Ms: number;
}

export function MultiLineAnalyticsChart({
  data,
  showCompleted,
  showQueued,
  showFailed,
  comparePrev,
}: {
  data: AnalyticsPoint[];
  showCompleted: boolean;
  showQueued: boolean;
  showFailed: boolean;
  comparePrev: boolean;
}) {
  const [hoverIdx, setHoverIdx] = useState<number>(data.length - 2);
  const w = 680;
  const h = 230;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const maxVal = 2600;

  const mapX = (i: number) =>
    padL + (i / Math.max(1, data.length - 1)) * (w - padL - padR);
  const mapY = (v: number) =>
    h - padB - (Math.min(maxVal, v) / maxVal) * (h - padT - padB);

  const buildPath = (getter: (d: AnalyticsPoint) => number) =>
    data
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(i).toFixed(1)} ${mapY(getter(d)).toFixed(1)}`)
      .join(' ');

  const active = data[hoverIdx] || data[0];
  const activeX = mapX(hoverIdx);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[235px] overflow-visible">
        {[0, 650, 1300, 1950, 2600].map((tick) => {
          const y = mapY(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={w - padR}
                y2={y}
                stroke="#F1F2F4"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-[#9CA3AF] text-[10px] tabular-nums"
              >
                {tick === 0 ? '0' : `${(tick / 1000).toFixed(1)}k`}
              </text>
            </g>
          );
        })}

        <line
          x1={activeX}
          y1={padT}
          x2={activeX}
          y2={h - padB}
          stroke="#D4D4D8"
          strokeDasharray="3 3"
          strokeWidth="1"
        />

        {comparePrev && showCompleted && (
          <path
            d={buildPath((d) => d.prevCompleted)}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
        )}

        {showCompleted && (
          <path
            d={buildPath((d) => d.completed)}
            fill="none"
            stroke="#16A34A"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {showQueued && (
          <path
            d={buildPath((d) => d.queued)}
            fill="none"
            stroke="#18181B"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {showFailed && (
          <path
            d={buildPath((d) => d.failed * 10)}
            fill="none"
            stroke="#E11D48"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {data.map((d, i) => (
          <g key={d.day} onMouseEnter={() => setHoverIdx(i)} className="cursor-pointer">
            <rect
              x={mapX(i) - 22}
              y={padT}
              width={44}
              height={h - padT - padB}
              fill="transparent"
            />
            {showCompleted && (
              <circle
                cx={mapX(i)}
                cy={mapY(d.completed)}
                r={hoverIdx === i ? 4 : 2.5}
                fill="#16A34A"
              />
            )}
            {showQueued && (
              <circle
                cx={mapX(i)}
                cy={mapY(d.queued)}
                r={hoverIdx === i ? 4 : 2}
                fill="#18181B"
              />
            )}
            <text
              x={mapX(i)}
              y={h - 6}
              textAnchor="middle"
              className={`text-[10px] ${
                hoverIdx === i ? 'fill-[#111315] font-semibold' : 'fill-[#71717A]'
              }`}
            >
              {d.day}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ECEEF2] bg-[#FAFBFB] px-3.5 py-2 text-xs tabular-nums">
        <span className="font-medium text-[#111315]">{active.day}, 2026</span>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 text-[#374151]">
            <span className="w-2 h-2 rounded-sm bg-[#16A34A]" />
            Completed: <strong className="text-[#111315]">{active.completed.toLocaleString()}</strong>
          </span>
          <span className="flex items-center gap-1.5 text-[#374151]">
            <span className="w-2 h-2 rounded-sm bg-[#18181B]" />
            Queued: <strong className="text-[#111315]">{active.queued.toLocaleString()}</strong>
          </span>
          <span className="flex items-center gap-1.5 text-[#374151]">
            <span className="w-2 h-2 rounded-sm bg-[#E11D48]" />
            Failed: <strong className="text-[#111315]">{active.failed}</strong>
          </span>
          <span className="text-[#6B7280]">
            P95 Latency: <strong className="text-[#111315]">{active.p95Ms}ms</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const styles: Record<JobStatus, { bg: string; text: string; label: string; icon: React.ReactNode }> = {
    COMPLETED: {
      bg: 'bg-[#DCFCE7] border-[#BBF7D0]',
      text: 'text-[#15803D]',
      label: 'Completed',
      icon: <CheckCircle2 className="w-3 h-3 shrink-0" />,
    },
    PROCESSING: {
      bg: 'bg-[#FEF3C7] border-[#FDE68A]',
      text: 'text-[#B45309]',
      label: 'Processing',
      icon: <Loader2 className="w-3 h-3 shrink-0 animate-spin" />,
    },
    QUEUED: {
      bg: 'bg-[#DBEAFE] border-[#BFDBFE]',
      text: 'text-[#1D4ED8]',
      label: 'Queued',
      icon: <Clock className="w-3 h-3 shrink-0" />,
    },
    CREATED: {
      bg: 'bg-[#F3F4F6] border-[#E5E7EB]',
      text: 'text-[#374151]',
      label: 'Created',
      icon: <Clock className="w-3 h-3 shrink-0" />,
    },
    FAILED: {
      bg: 'bg-[#FEE2E2] border-[#FECACA]',
      text: 'text-[#B91C1C]',
      label: 'Failed',
      icon: <AlertCircle className="w-3 h-3 shrink-0" />,
    },
  };
  const cfg = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.text}`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

export function WorkerStatusBadge({ status }: { status: WorkerStatus }) {
  const styles: Record<WorkerStatus, { bg: string; text: string; icon: React.ReactNode }> = {
    Online: {
      bg: 'bg-[#DCFCE7] border-[#BBF7D0]',
      text: 'text-[#15803D]',
      icon: <CheckCircle2 className="w-3 h-3 shrink-0" />,
    },
    Busy: {
      bg: 'bg-[#FEF3C7] border-[#FDE68A]',
      text: 'text-[#B45309]',
      icon: <Loader2 className="w-3 h-3 shrink-0" />,
    },
    Idle: {
      bg: 'bg-[#F3F4F6] border-[#E5E7EB]',
      text: 'text-[#4B5563]',
      icon: <PauseCircle className="w-3 h-3 shrink-0" />,
    },
    Offline: {
      bg: 'bg-[#F4F4F5] border-[#E4E4E7]',
      text: 'text-[#52525B]',
      icon: <WifiOff className="w-3 h-3 shrink-0" />,
    },
    Unhealthy: {
      bg: 'bg-[#FEE2E2] border-[#FECACA]',
      text: 'text-[#B91C1C]',
      icon: <AlertCircle className="w-3 h-3 shrink-0" />,
    },
  };
  const cfg = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.text}`}
    >
      {cfg.icon}
      {status}
    </span>
  );
}
