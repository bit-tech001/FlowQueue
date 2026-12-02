import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileText,
  KeyRound,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Search,
  Settings,
  SlidersHorizontal,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import { NavSectionId } from '../types/flowqueue';
import { USER_PROFILE } from '../data/flowqueueData';

interface SidebarProps {
  activeNav: NavSectionId;
  onSelectNav: (id: NavSectionId) => void;
  failedCount: number;
  activeJobsCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenCommandPalette: () => void;
  workspaceName: string;
  onChangeWorkspace: (ws: string) => void;
  onSignOut: () => void;
}

const WORKSPACES = [
  { id: 'prod', name: 'FlowQueue Prod', cluster: 'us-east-1 · 6 nodes' },
  { id: 'staging', name: 'FlowQueue Staging', cluster: 'us-west-2 · 2 nodes' },
  { id: 'sandbox', name: 'Local Cluster', cluster: 'localhost:6379' },
];

export function Sidebar({
  activeNav,
  onSelectNav,
  failedCount,
  activeJobsCount,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenCommandPalette,
  workspaceName,
  onChangeWorkspace,
  onSignOut,
}: SidebarProps) {
  const [wsOpen, setWsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const navGroups: {
    label: string;
    items: {
      id: NavSectionId;
      label: string;
      icon: React.ReactNode;
      badge?: number;
      badgeTone?: 'neutral' | 'danger';
    }[];
  }[] = [
    {
      label: 'Workspace',
      items: [
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
        {
          id: 'jobs',
          label: 'All Jobs',
          icon: <ListChecks className="w-4 h-4" />,
          badge: activeJobsCount > 0 ? activeJobsCount : undefined,
          badgeTone: 'neutral',
        },
        { id: 'queues', label: 'Queues', icon: <Layers className="w-4 h-4" /> },
        { id: 'workers', label: 'Workers', icon: <Cpu className="w-4 h-4" /> },
        { id: 'schedules', label: 'Schedules', icon: <CalendarClock className="w-4 h-4" /> },
        {
          id: 'failed',
          label: 'Failed Jobs',
          icon: <AlertOctagon className="w-4 h-4" />,
          badge: failedCount > 0 ? failedCount : undefined,
          badgeTone: 'danger',
        },
      ],
    },
    {
      label: 'Observability',
      items: [
        { id: 'analytics', label: 'Analytics', icon: <TrendingUp className="w-4 h-4" /> },
        { id: 'logs', label: 'Execution Logs', icon: <FileText className="w-4 h-4" /> },
        { id: 'health', label: 'System Health', icon: <Activity className="w-4 h-4" /> },
      ],
    },
    {
      label: 'Configuration',
      items: [
        { id: 'api-keys', label: 'API Keys', icon: <KeyRound className="w-4 h-4" /> },
        { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
        { id: 'docs', label: 'Documentation', icon: <BookOpen className="w-4 h-4" /> },
      ],
    },
  ];

  const handleNavClick = (id: NavSectionId) => {
    onSelectNav(id);
    onCloseMobile();
  };

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#F7F8F9] border-r border-[#E6E8EC] select-none">
      {/* Brand & Workspace Header */}
      <div className="relative px-3.5 pt-4 pb-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setWsOpen((v) => !v)}
          className="flex items-center gap-2.5 px-1.5 py-1.5 rounded-lg hover:bg-[#ECEEF2] transition-colors min-w-0 flex-1 text-left"
        >
          <span className="w-7 h-7 rounded-lg bg-[#141416] text-white flex items-center justify-center shrink-0 shadow-xs">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 4.5H10.5M3 8H13M3 11.5H8.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="12.5" cy="4.5" r="1.5" fill="#84CC16" />
              <circle cx="11.5" cy="11.5" r="1.5" fill="#22C55E" />
            </svg>
          </span>
          {!collapsed && (
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="font-display font-bold text-[15px] tracking-tight text-[#111315] truncate">
                {workspaceName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
            </div>
          )}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#6B7280] hover:bg-[#ECEEF2]"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>

        {wsOpen && !collapsed && (
          <div className="absolute left-3.5 right-3.5 top-14 z-40 rounded-xl bg-white border border-[#E5E7EB] shadow-lg p-1.5">
            <div className="px-2.5 py-1 text-[11px] font-medium text-[#71717A]">
              Switch cluster
            </div>
            {WORKSPACES.map((ws) => (
              <button
                key={ws.id}
                type="button"
                onClick={() => {
                  onChangeWorkspace(ws.name);
                  setWsOpen(false);
                }}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left hover:bg-[#F5F6F8] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#111315] truncate">{ws.name}</div>
                  <div className="text-[11px] text-[#71717A] truncate">{ws.cluster}</div>
                </div>
                {workspaceName === ws.name && (
                  <Check className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions Search Bar (Image 1 signature) */}
      <div className="px-3.5 pb-3">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className={`w-full flex items-center ${
            collapsed ? 'justify-center px-0' : 'justify-between px-2.5'
          } py-1.5 rounded-lg bg-white border border-[#E4E6EA] text-[#71717A] hover:border-[#D1D5DB] hover:text-[#111315] transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.02)]`}
        >
          <span className="flex items-center gap-2 text-xs whitespace-nowrap">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
            {!collapsed && <span>Quick Actions</span>}
          </span>
          {!collapsed && (
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F4F5F7] text-[#6B7280] border border-[#E5E7EB]">
              /
            </kbd>
          )}
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-5 pb-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#8A8F98]">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`group relative w-full flex items-center ${
                      collapsed ? 'justify-center px-2' : 'justify-between px-2.5'
                    } py-2 rounded-lg text-[13px] transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-white text-[#111315] font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.04)] border border-[#E6E8EC]'
                        : 'text-[#525866] font-medium hover:bg-[#ECEEF2]/80 hover:text-[#111315] border border-transparent'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#141416]" />
                    )}
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={
                          isActive
                            ? 'text-[#111315]'
                            : 'text-[#71717A] group-hover:text-[#111315]'
                        }
                      >
                        {item.icon}
                      </span>
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-mono tabular-nums rounded-md border ${
                          item.badgeTone === 'danger'
                            ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                            : 'bg-[#F4F5F7] text-[#3F3F46] border-[#E4E4E7]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Collapse + User Profile Popover (Image 1 & 2 signature) */}
      <div className="relative border-t border-[#E6E8EC] p-3 space-y-2">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex w-full items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#6B7280] hover:bg-[#ECEEF2] hover:text-[#111315] transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 mx-auto" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse sidebar</span>
            </>
          )}
        </button>

        {userMenuOpen && (
          <div className="absolute bottom-16 left-3 right-3 z-50 rounded-2xl bg-white border border-[#E5E7EB] shadow-xl p-1.5">
            <div className="flex items-center gap-2.5 px-2.5 py-2 border-b border-[#F1F2F4] mb-1">
              <div className="w-8 h-8 rounded-full overflow-hidden bg-[#E5E7EB] shrink-0">
                {!avatarError ? (
                  <img
                    src={USER_PROFILE.avatarUrl}
                    alt={USER_PROFILE.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-[#111315]">
                    EV
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#111315] truncate">
                  {USER_PROFILE.name}
                </div>
                <div className="text-[11px] text-[#71717A] truncate">{USER_PROFILE.email}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen(false);
                onSelectNav('settings');
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-[#374151] hover:bg-[#F5F6F8] transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#71717A]" />
              Account & Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen(false);
                onSelectNav('api-keys');
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-[#374151] hover:bg-[#F5F6F8] transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#71717A]" />
              API Keys & Tokens
            </button>
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen(false);
                onSelectNav('docs');
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-[#374151] hover:bg-[#F5F6F8] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#71717A]" />
              Platform Documentation
            </button>
            <div className="my-1 border-t border-[#F1F2F4]" />
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen(false);
                onSignOut();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setUserMenuOpen((v) => !v)}
          className={`w-full flex items-center ${
            collapsed ? 'justify-center' : 'justify-between'
          } gap-2.5 p-1.5 rounded-xl hover:bg-[#ECEEF2] transition-colors text-left`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-[#E5E7EB] border border-[#D4D4D8] shrink-0">
              {!avatarError ? (
                <img
                  src={USER_PROFILE.avatarUrl}
                  alt={USER_PROFILE.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-[#111315]">
                  EV
                </div>
              )}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#111315] truncate">
                  {USER_PROFILE.name}
                </div>
                <div className="text-[11px] text-[#71717A] truncate">
                  {USER_PROFILE.role}
                </div>
              </div>
            )}
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Rail */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarBody}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative w-[264px] max-w-[85vw] h-full z-10">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
