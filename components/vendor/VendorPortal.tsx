'use client';

import React, { useState } from 'react';
import {
  LayoutDashboard,
  Clock,
  UtensilsCrossed,
  Route,
  Map,
  Users,
  GitBranch,
  Wallet,
  Settings,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEcosystem } from '@/context/EcosystemContext';
import { t } from '@/lib/i18n';
import VendorOverviewView, { VendorTab } from './VendorOverviewView';
import VendorCutoffsView from './VendorCutoffsView';
import VendorKitchenView from './VendorKitchenView';
import VendorDeliveryView from './VendorDeliveryView';
import VendorHeatmapView from './VendorHeatmapView';
import VendorTeamAndBranchesView from './VendorTeamAndBranchesView';
import {
  VendorCustomersView,
  VendorFinanceView,
  VendorSettingsView,
} from './VendorCustomersAndFinanceView';

export default function VendorPortal() {
  const { state } = useEcosystem();
  const [tab, setTab] = useState<VendorTab>('overview');
  const activeStaff =
    state.staff.find((s) => s.id === state.activeVendorStaffId) ?? state.staff[0];
  const activeRole = state.roles.find((r) => r.id === activeStaff.roleId);

  const navItems: { id: VendorTab; label: string; Icon: React.ElementType }[] = [
    { id: 'overview', label: t(state.locale, 'venOverview'), Icon: LayoutDashboard },
    { id: 'cutoffs', label: t(state.locale, 'venCutoffs'), Icon: Clock },
    { id: 'kitchen', label: t(state.locale, 'venKitchen'), Icon: UtensilsCrossed },
    { id: 'delivery', label: t(state.locale, 'venDelivery'), Icon: Route },
    { id: 'heatmap', label: t(state.locale, 'venHeatmap'), Icon: Map },
    { id: 'customers', label: t(state.locale, 'venCustomers'), Icon: Users },
    { id: 'branches', label: t(state.locale, 'venBranches'), Icon: GitBranch },
    { id: 'finance', label: t(state.locale, 'venFinance'), Icon: Wallet },
    { id: 'settings', label: t(state.locale, 'venSettings'), Icon: Settings },
  ];

  // Primary 5 items for clean mobile bottom nav
  const mobileNavItems = navItems.slice(0, 5);

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-line bg-surface px-3 py-5 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
        <p className="px-3 text-xs font-medium text-ink-muted mb-3">
          Shad Kitchen Dhaka
        </p>
        <nav className="space-y-0.5">
          {navItems.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`w-full h-9 px-3 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-brand-soft text-brand'
                    : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto px-3 pt-4 border-t border-line text-xs text-ink-muted space-y-1">
          <p className="font-medium text-ink">{activeStaff.name}</p>
          <p>{activeRole?.name ?? 'Team Member'}</p>
          <p className="font-mono tabular-nums text-[11px]">{activeStaff.loginId}</p>
        </div>
      </aside>

      {/* Main viewport */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-6xl mx-auto w-full">
        {/* Compact mobile secondary tabs scroller for extra vendor views */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-4 pb-1">
          {navItems.slice(5).map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`h-8 px-3 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${
                tab === id
                  ? 'bg-brand-soft border-brand-border text-brand'
                  : 'bg-surface border-line text-ink-secondary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {tab === 'overview' && <VendorOverviewView onNavigate={setTab} />}
          {tab === 'cutoffs' && <VendorCutoffsView />}
          {tab === 'kitchen' && <VendorKitchenView />}
          {tab === 'delivery' && <VendorDeliveryView />}
          {tab === 'heatmap' && <VendorHeatmapView />}
          {tab === 'customers' && <VendorCustomersView />}
          {tab === 'branches' && <VendorTeamAndBranchesView />}
          {tab === 'finance' && <VendorFinanceView />}
          {tab === 'settings' && <VendorSettingsView />}
        </motion.div>
      </main>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Vendor mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-line grid grid-cols-5 pb-safe"
      >
        {mobileNavItems.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[54px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active ? 'text-brand' : 'text-ink-muted'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
              <span className="truncate max-w-[66px]">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
