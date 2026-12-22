import { UserRole } from '@nexus/shared-types';
import {
  Activity,
  AlertTriangle,
  Bell,
  Box,
  Cpu,
  FlaskConical,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Play,
  Radio,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect } from 'react';
import { useAuthStore } from '../../store/auth.store';

const ALL_ROLES = Object.values(UserRole);

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}> = [
  { href: '/', label: 'Command Center', icon: LayoutDashboard, roles: ALL_ROLES },
  {
    href: '/incidents/live',
    label: 'Incidents',
    icon: AlertTriangle,
    roles: [
      UserRole.SUPER_ADMIN,
      UserRole.COMMAND_CENTER_OPERATOR,
      UserRole.INCIDENT_ANALYST,
      UserRole.RESPONSE_TEAM_LEADER,
    ],
  },
  {
    href: '/iot/live-monitor',
    label: 'Smart IoT',
    icon: Cpu,
    roles: [UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR],
  },
  {
    href: '/response/live-board',
    label: 'Emergency Response',
    icon: Radio,
    roles: [
      UserRole.SUPER_ADMIN,
      UserRole.COMMAND_CENTER_OPERATOR,
      UserRole.RESPONSE_TEAM_LEADER,
      UserRole.RESOURCE_MANAGER,
    ],
  },
  {
    href: '/geo/live-map',
    label: 'Geographic Intel',
    icon: MapPin,
    roles: [
      UserRole.SUPER_ADMIN,
      UserRole.COMMAND_CENTER_OPERATOR,
      UserRole.INCIDENT_ANALYST,
      UserRole.RESPONSE_TEAM_LEADER,
    ],
  },
  {
    href: '/resources/allocation-board',
    label: 'Resources',
    icon: Package,
    roles: [
      UserRole.SUPER_ADMIN,
      UserRole.COMMAND_CENTER_OPERATOR,
      UserRole.RESOURCE_MANAGER,
    ],
  },
  {
    href: '/intelligence/live-notifications',
    label: 'Notifications',
    icon: Bell,
    roles: [
      UserRole.SUPER_ADMIN,
      UserRole.COMMAND_CENTER_OPERATOR,
      UserRole.INCIDENT_ANALYST,
      UserRole.RESPONSE_TEAM_LEADER,
      UserRole.RESOURCE_MANAGER,
    ],
  },
  { href: '/digital-twin', label: 'Digital Twin', icon: Box, roles: ALL_ROLES },
  {
    href: '/simulator',
    label: 'Scenario Simulator',
    icon: Play,
    roles: [UserRole.SUPER_ADMIN, UserRole.COMMAND_CENTER_OPERATOR],
  },
  {
    href: '/system/rendering-lab',
    label: 'Rendering Lab (24)',
    icon: Layers,
    roles: [UserRole.SUPER_ADMIN, UserRole.INCIDENT_ANALYST, UserRole.OBSERVER],
  },
  {
    href: '/system/health',
    label: 'System Health',
    icon: Activity,
    roles: [
      UserRole.SUPER_ADMIN,
      UserRole.COMMAND_CENTER_OPERATOR,
      UserRole.RESOURCE_MANAGER,
      UserRole.OBSERVER,
    ],
  },
  {
    href: '/system/academic-review',
    label: 'Academic Review',
    icon: GraduationCap,
    roles: [UserRole.SUPER_ADMIN, UserRole.OBSERVER],
  },
];

export function CommandLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, hydrate, clearSession } = useAuthStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="flex min-h-screen bg-nexus-bg text-nexus-text">
      <aside className="hidden w-64 shrink-0 border-r border-nexus-border bg-nexus-surface lg:flex lg:flex-col">
        <div className="flex h-16 items-center gap-2.5 border-b border-nexus-border px-5">
          <ShieldCheck className="h-6 w-6 text-nexus-primary" />
          <div>
            <p className="text-sm font-bold tracking-wider text-nexus-text">NEXUS</p>
            <p className="text-[10px] uppercase tracking-widest text-nexus-muted">
              Crisis Command
            </p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.filter((item) => !user?.role || item.roles.includes(user.role)).map((item) => {
            const Icon = item.icon;
            const active = router.pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'bg-nexus-primary/15 text-nexus-primary font-medium'
                    : 'text-nexus-muted hover:bg-nexus-elevated hover:text-nexus-text'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-nexus-border p-4 text-xs text-nexus-muted">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-3.5 w-3.5 text-nexus-primary" />
            <span>CS425 Simulation Mode</span>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-nexus-border bg-nexus-surface/90 px-6 backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-nexus-success/40 bg-nexus-success/10 px-2.5 py-0.5 text-xs text-nexus-success">
              <span className="h-1.5 w-1.5 rounded-full bg-nexus-success" />
              API Gateway Connected
            </span>
            <span className="hidden text-xs text-nexus-muted sm:inline">
              Educational Crisis Simulation Platform
            </span>
            {user?.role === UserRole.OBSERVER && (
              <span className="inline-flex items-center rounded-full border border-nexus-warning/40 bg-nexus-warning/10 px-2.5 py-0.5 text-[11px] font-medium text-nexus-warning">
                Read-Only Observer
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="text-right">
                  <p className="text-xs font-medium text-nexus-text">{user.fullName}</p>
                  <p className="text-[11px] text-nexus-primary">{user.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearSession();
                    void router.push('/login');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-nexus-border bg-nexus-elevated px-3 py-1.5 text-xs text-nexus-text hover:border-nexus-primary"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-md bg-nexus-primary px-3 py-1.5 text-xs font-semibold text-nexus-bg hover:opacity-90"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
