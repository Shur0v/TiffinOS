'use client';

import React, { useState } from 'react';
import { CalendarDays, MapPin, Store, Receipt } from 'lucide-react';
import { motion } from 'motion/react';
import { useEcosystem } from '@/context/EcosystemContext';
import { t } from '@/lib/i18n';
import MealCalendarView from './MealCalendarView';
import AddressesView from './AddressesView';
import MarketplaceView from './MarketplaceView';
import BillingView from './BillingView';

type CustomerTab = 'calendar' | 'addresses' | 'marketplace' | 'billing';

export default function CustomerPortal() {
  const { state } = useEcosystem();
  const [tab, setTab] = useState<CustomerTab>('calendar');

  const navItems: { id: CustomerTab; label: string; Icon: React.ElementType }[] = [
    { id: 'calendar', label: t(state.locale, 'custCalendar'), Icon: CalendarDays },
    { id: 'addresses', label: t(state.locale, 'custAddresses'), Icon: MapPin },
    { id: 'marketplace', label: t(state.locale, 'custMarketplace'), Icon: Store },
    { id: 'billing', label: t(state.locale, 'custBilling'), Icon: Receipt },
  ];

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-line bg-surface px-3 py-5 sticky top-14 h-[calc(100vh-3.5rem)]">
        <p className="px-3 text-xs font-medium text-ink-muted mb-3">
          Customer Workspace
        </p>
        <nav className="space-y-1">
          {navItems.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`w-full h-10 px-3 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap ${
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
          <p className="font-medium text-ink">{state.primaryCustomer.name}</p>
          <p className="font-mono tabular-nums">{state.primaryCustomer.phone}</p>
          <p>{state.primaryCustomer.dietaryPreference} meal preference</p>
        </div>
      </aside>

      {/* Main viewport */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-6xl mx-auto w-full">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {tab === 'calendar' && <MealCalendarView />}
          {tab === 'addresses' && <AddressesView />}
          {tab === 'marketplace' && <MarketplaceView />}
          {tab === 'billing' && <BillingView />}
        </motion.div>
      </main>

      {/* Mobile native bottom navigation bar (<= 64px height, 44px+ touch targets) */}
      <nav
        aria-label="Customer mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-line grid grid-cols-4 pb-safe"
      >
        {navItems.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[54px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-brand' : 'text-ink-muted'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
              <span className="truncate max-w-[78px]">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
