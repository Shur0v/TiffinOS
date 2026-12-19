'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import { WEEKLY_DEMAND_SERIES } from '@/data/seed';
import { formatBDT } from '@/lib/logistics';
import { t } from '@/lib/i18n';

export type VendorTab =
  | 'overview'
  | 'cutoffs'
  | 'kitchen'
  | 'delivery'
  | 'heatmap'
  | 'customers'
  | 'branches'
  | 'finance'
  | 'settings';

export default function VendorOverviewView({
  onNavigate,
}: {
  onNavigate: (tab: VendorTab) => void;
}) {
  const { state } = useEcosystem();
  const { locale, customers, kitchenItems, deliveryStops, exceptions, demandRequests, branches } = state;
  const activeVendor = state.vendors.find((v) => v.id === state.activeVendorId) ?? state.vendors[0];

  // Live computations synced with Customer & Rider portals
  const primaryToday = state.schedule[state.selectedShiftDate];
  const skippedDelta =
    (primaryToday && !primaryToday.lunch ? 1 : 0) +
    (primaryToday && !primaryToday.dinner ? 1 : 0);

  const todaysLunchBase = 980 - (primaryToday && !primaryToday.lunch ? 1 : 0);
  const todaysDinnerBase = 862 - (primaryToday && !primaryToday.dinner ? 1 : 0);
  const todaysTotalMeals = todaysLunchBase + todaysDinnerBase;
  const skippedTodayCount = 84 + skippedDelta;

  const lunchPrepItems = kitchenItems.filter((k) => k.shift === 'lunch');
  const lunchPrepPct =
    lunchPrepItems.length > 0
      ? Math.round(
          (lunchPrepItems.filter((k) => k.prepared).length / lunchPrepItems.length) * 100
        )
      : 100;

  const lunchStops = deliveryStops.filter((s) => s.shift === 'lunch');
  const lunchDeliveredPct =
    lunchStops.length > 0
      ? Math.round(
          (lunchStops.filter((s) => s.status === 'delivered').length / lunchStops.length) * 100
        )
      : 0;

  const dinnerStops = deliveryStops.filter((s) => s.shift === 'dinner');
  const dinnerDeliveredPct =
    dinnerStops.length > 0
      ? Math.round(
          (dinnerStops.filter((s) => s.status === 'delivered').length / dinnerStops.length) * 100
        )
      : 0;

  const pendingExceptions = exceptions.filter((e) => e.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            {activeVendor.name} · {activeVendor.city} · {branches.length} branches
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            {t(locale, 'businessOverview')}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('delivery')}
            className="h-10 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            {t(locale, 'optimizeRoute')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('heatmap')}
            className="h-10 px-4 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-sm font-medium text-ink whitespace-nowrap shrink-0 transition-colors"
          >
            {t(locale, 'venHeatmap')}
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-surface border border-line rounded-xl p-4 sm:p-5">
          <p className="text-xs text-ink-muted">{t(locale, 'activeCustomers')}</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1.5">
            {(activeVendor.activeCustomers + customers.length - 8).toLocaleString()}
          </p>
          <p className="text-xs text-brand mt-1 inline-flex items-center gap-1 tabular-nums">
            <ArrowUpRight className="w-3.5 h-3.5" />
            12.4% this month
          </p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-4 sm:p-5">
          <p className="text-xs text-ink-muted">{t(locale, 'todaysMeals')}</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1.5">
            {todaysTotalMeals.toLocaleString()}
          </p>
          <p className="text-xs text-ink-muted mt-1 tabular-nums">
            {todaysLunchBase} lunch · {todaysDinnerBase} dinner
          </p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-4 sm:p-5">
          <p className="text-xs text-ink-muted">{t(locale, 'monthlyRevenue')}</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1.5">
            {formatBDT(842500)}
          </p>
          <p className="text-xs text-brand mt-1 inline-flex items-center gap-1 tabular-nums">
            <ArrowUpRight className="w-3.5 h-3.5" />
            8.2% vs last month
          </p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-4 sm:p-5">
          <p className="text-xs text-ink-muted">{t(locale, 'skippedToday')}</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1.5">
            {skippedTodayCount}
          </p>
          <p className="text-xs text-ink-muted mt-1">
            Updated live from calendars
          </p>
        </div>
      </div>

      {/* Main grid: Weekly Demand Chart + Operations Progress */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-surface border border-line rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-ink">{t(locale, 'weeklyDemand')}</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Confirmed meals scheduled across Mirpur, Dhanmondi & Uttara
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-brand inline-block" />
                Lunch
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#84B59E] inline-block" />
                Dinner
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={WEEKLY_DEMAND_SERIES}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7E4" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#5B6460', fontSize: 12 }}
                  axisLine={{ stroke: '#E4E7E4' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#5B6460', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F3F1' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E4E7E4',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="lunch" name="Lunch" fill="#0F5132" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="dinner" name="Dinner" fill="#84B59E" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's operations progress */}
        <div className="bg-surface border border-line rounded-xl p-5 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-ink">{t(locale, 'todaysOperations')}</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Live progress synced from Kitchen & Rider portals
              </p>
            </div>

            {[
              { label: 'Lunch preparation', value: lunchPrepPct, color: 'bg-brand' },
              { label: 'Lunch delivery (OTP)', value: lunchDeliveredPct, color: 'bg-brand' },
              { label: 'Dinner confirmation', value: 72, color: 'bg-[#4A8E6E]' },
              { label: 'Dinner delivery', value: dinnerDeliveredPct, color: 'bg-ink-muted' },
            ].map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{item.label}</span>
                  <span className="font-mono tabular-nums text-ink-secondary">{item.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${item.color}`}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-line space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('cutoffs')}
              className="w-full py-2 flex items-center justify-between text-xs font-medium text-ink hover:text-brand transition-colors"
            >
              <span>Pending exception requests ({pendingExceptions})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('heatmap')}
              className="w-full py-2 flex items-center justify-between text-xs font-medium text-ink hover:text-brand transition-colors"
            >
              <span>Open marketplace demand requests ({demandRequests.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Branches quick row */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Active & Planned Branches</h2>
          <button
            type="button"
            onClick={() => onNavigate('branches')}
            className="text-xs font-medium text-brand hover:underline"
          >
            Manage branches & RBAC
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle text-ink-secondary border-b border-line">
              <tr>
                <th className="py-2.5 px-5">Branch</th>
                <th className="py-2.5 px-4">Manager</th>
                <th className="py-2.5 px-4 text-right">Capacity</th>
                <th className="py-2.5 px-4 text-right">Customers</th>
                <th className="py-2.5 px-4 text-right">Riders</th>
                <th className="py-2.5 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {branches.map((b) => (
                <tr key={b.id} className="hover:bg-surface-subtle/50">
                  <td className="py-3 px-5 font-medium text-ink">
                    {b.name}
                    <span className="block text-[11px] font-normal text-ink-muted">{b.zoneName}</span>
                  </td>
                  <td className="py-3 px-4 text-ink-secondary">{b.managerName}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{b.kitchenCapacity}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{b.activeCustomers}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{b.ridersCount}</td>
                  <td className="py-3 px-5">
                    <span
                      className={`font-medium capitalize ${
                        b.status === 'active' ? 'text-brand' : 'text-warn'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
