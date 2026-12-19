'use client';

import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Building2,
  Calculator,
  Globe,
  Check,
  Ban,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { motion } from 'motion/react';
import { useEcosystem } from '@/context/EcosystemContext';
import { BANGLADESH_GEOGRAPHY } from '@/data/seed';
import { formatBDT } from '@/lib/logistics';
import { t } from '@/lib/i18n';

type AdminTab = 'overview' | 'vendors' | 'calculator' | 'regions';

export default function AdminPortal() {
  const { state, setVendorStatus, updateComplaintStatus } = useEcosystem();
  const [tab, setTab] = useState<AdminTab>('overview');

  // Interactive SaaS Revenue Calculator state
  const [calcVendors, setCalcVendors] = useState(100);
  const [calcFee, setCalcFee] = useState(2000);
  const [calcCustomersPerVendor, setCalcCustomersPerVendor] = useState(100);

  const mrr = calcVendors * calcFee;
  const arr = mrr * 12;
  const totalEcosystemCustomers = calcVendors * calcCustomersPerVendor;

  const actualMrr = state.vendors
    .filter((v) => v.status === 'active')
    .reduce((sum, v) => sum + v.monthlyFee, 0);
  const actualCustomers = state.vendors.reduce((sum, v) => sum + v.activeCustomers, 0);
  const pendingVendors = state.vendors.filter((v) => v.status === 'pending').length;

  const growthSeries = useMemo(
    () => [
      { month: 'Jul', mrr: Math.round(mrr * 0.35) },
      { month: 'Aug', mrr: Math.round(mrr * 0.46) },
      { month: 'Sep', mrr: Math.round(mrr * 0.58) },
      { month: 'Oct', mrr: Math.round(mrr * 0.72) },
      { month: 'Nov', mrr: Math.round(mrr * 0.85) },
      { month: 'Dec', mrr },
    ],
    [mrr]
  );

  const navItems: { id: AdminTab; label: string; Icon: React.ElementType }[] = [
    { id: 'overview', label: t(state.locale, 'admOverview'), Icon: ShieldCheck },
    { id: 'vendors', label: t(state.locale, 'admVendors'), Icon: Building2 },
    { id: 'calculator', label: t(state.locale, 'admCalculator'), Icon: Calculator },
    { id: 'regions', label: t(state.locale, 'admRegions'), Icon: Globe },
  ];

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-line bg-surface px-3 py-5 sticky top-14 h-[calc(100vh-3.5rem)]">
        <p className="px-3 text-xs font-medium text-ink-muted mb-3">
          Platform Administration
        </p>
        <nav className="space-y-1">
          {navItems.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`w-full h-10 px-3 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap ${
                tab === id
                  ? 'bg-brand-soft text-brand'
                  : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto px-3 pt-4 border-t border-line text-xs text-ink-muted space-y-1">
          <p className="font-medium text-ink">TiffinOS HQ</p>
          <p>Bangladesh Ecosystem</p>
        </div>
      </aside>

      {/* Main viewport */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-6xl mx-auto w-full">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          {tab === 'overview' && (
            <>
              <div>
                <p className="text-xs text-ink-muted mb-1">
                  Super Admin Control · Bangladesh Nationwide Architecture
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                  Ecosystem Overview
                </h1>
              </div>

              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-surface border border-line rounded-xl p-5">
                  <p className="text-xs text-ink-muted">Registered vendors</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
                    {state.vendors.length}
                  </p>
                  <p className="text-xs text-warn mt-1 tabular-nums">
                    {pendingVendors} awaiting verification
                  </p>
                </div>
                <div className="bg-surface border border-line rounded-xl p-5">
                  <p className="text-xs text-ink-muted">Active subscribers</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
                    {actualCustomers.toLocaleString()}
                  </p>
                  <p className="text-xs text-ink-muted mt-1">Across Dhaka & Chattogram</p>
                </div>
                <div className="bg-surface border border-line rounded-xl p-5">
                  <p className="text-xs text-ink-muted">Active SaaS MRR</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-brand mt-1">
                    {formatBDT(actualMrr)}
                  </p>
                  <p className="text-xs text-ink-muted mt-1 tabular-nums">
                    ARR {formatBDT(actualMrr * 12)}
                  </p>
                </div>
                <div className="bg-surface border border-line rounded-xl p-5">
                  <p className="text-xs text-ink-muted">Open demand requests</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
                    {state.demandRequests.length}
                  </p>
                  <p className="text-xs text-ink-muted mt-1">Feeding vendor heatmaps</p>
                </div>
              </div>

              <div className="bg-surface border border-line rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-line flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-ink">Vendor Verification Queue</h2>
                  <button
                    type="button"
                    onClick={() => setTab('vendors')}
                    className="text-xs font-medium text-brand hover:underline"
                  >
                    Manage all vendors
                  </button>
                </div>
                <div className="divide-y divide-line">
                  {state.vendors.map((v) => (
                    <div
                      key={v.id}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink">{v.name}</p>
                        <p className="text-ink-muted mt-0.5 tabular-nums">
                          {v.city} · Owner: {v.ownerName} · {v.activeCustomers} customers ·{' '}
                          {formatBDT(v.monthlyFee)}/mo ({v.saasTier})
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-semibold capitalize mr-1 ${
                            v.status === 'active'
                              ? 'text-brand'
                              : v.status === 'pending'
                              ? 'text-warn'
                              : 'text-danger'
                          }`}
                        >
                          {v.status}
                        </span>
                        {v.status !== 'active' && (
                          <button
                            type="button"
                            onClick={() => setVendorStatus(v.id, 'active', true)}
                            className="h-8 px-3 rounded-md bg-brand hover:bg-brand-hover text-white font-medium inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'vendors' && (
            <>
              <div>
                <p className="text-xs text-ink-muted mb-1">
                  Tenant Isolation · Approve, Verify & Moderate Accounts
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                  Vendor Management
                </h1>
              </div>

              <div className="bg-surface border border-line rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-subtle text-ink-secondary border-b border-line">
                      <tr>
                        <th className="py-2.5 px-5">Catering Company</th>
                        <th className="py-2.5 px-4">City / Zones</th>
                        <th className="py-2.5 px-4">SaaS Plan</th>
                        <th className="py-2.5 px-4 text-right">Subscribers</th>
                        <th className="py-2.5 px-4">Status</th>
                        <th className="py-2.5 px-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {state.vendors.map((v) => (
                        <tr key={v.id} className="hover:bg-surface-subtle/40">
                          <td className="py-3 px-5">
                            <p className="font-semibold text-ink">{v.name}</p>
                            <p className="text-[11px] text-ink-muted">{v.email}</p>
                          </td>
                          <td className="py-3 px-4 text-ink-secondary">
                            {v.city} · {v.zonesServed.length} zones
                          </td>
                          <td className="py-3 px-4 capitalize font-mono tabular-nums">
                            {v.saasTier} ({formatBDT(v.monthlyFee)})
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            {v.activeCustomers}
                          </td>
                          <td className="py-3 px-4 capitalize font-medium">
                            <span
                              className={
                                v.status === 'active'
                                  ? 'text-brand'
                                  : v.status === 'pending'
                                  ? 'text-warn'
                                  : 'text-danger'
                              }
                            >
                              {v.status}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                            {v.status !== 'active' ? (
                              <button
                                type="button"
                                onClick={() => setVendorStatus(v.id, 'active', true)}
                                className="h-8 px-2.5 rounded-md bg-brand text-white text-[11px] font-medium"
                              >
                                Approve
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setVendorStatus(v.id, 'suspended', false)}
                                className="h-8 px-2.5 rounded-md border border-line hover:bg-danger-soft hover:text-danger text-[11px] font-medium inline-flex items-center gap-1"
                              >
                                <Ban className="w-3 h-3" />
                                Suspend
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === 'calculator' && (
            <>
              <div>
                <p className="text-xs text-ink-muted mb-1">
                  Interactive Unit Economics · Gross SaaS Subscription Model
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                  SaaS Revenue Calculator
                </h1>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <div className="bg-surface border border-line rounded-xl p-6 space-y-6">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <label htmlFor="calc-vendors" className="font-medium text-ink">
                        Registered paying vendors
                      </label>
                      <span className="font-mono tabular-nums font-semibold text-brand">
                        {calcVendors}
                      </span>
                    </div>
                    <input
                      id="calc-vendors"
                      type="range"
                      min={10}
                      max={500}
                      step={5}
                      value={calcVendors}
                      onChange={(e) => setCalcVendors(Number(e.target.value))}
                      className="w-full accent-brand cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <label htmlFor="calc-fee" className="font-medium text-ink">
                        Average monthly SaaS fee (৳)
                      </label>
                      <span className="font-mono tabular-nums font-semibold text-brand">
                        {formatBDT(calcFee)}
                      </span>
                    </div>
                    <input
                      id="calc-fee"
                      type="range"
                      min={999}
                      max={6000}
                      step={100}
                      value={calcFee}
                      onChange={(e) => setCalcFee(Number(e.target.value))}
                      className="w-full accent-brand cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <label htmlFor="calc-cust" className="font-medium text-ink">
                        Average customers per vendor
                      </label>
                      <span className="font-mono tabular-nums font-semibold text-brand">
                        {calcCustomersPerVendor}
                      </span>
                    </div>
                    <input
                      id="calc-cust"
                      type="range"
                      min={25}
                      max={500}
                      step={25}
                      value={calcCustomersPerVendor}
                      onChange={(e) => setCalcCustomersPerVendor(Number(e.target.value))}
                      className="w-full accent-brand cursor-pointer"
                    />
                  </div>

                  <div className="pt-4 border-t border-line grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-ink-muted">Monthly recurring</p>
                      <p className="font-mono tabular-nums text-xl font-semibold text-brand mt-0.5">
                        {formatBDT(mrr)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-ink-muted">Annual recurring</p>
                      <p className="font-mono tabular-nums text-xl font-semibold text-ink mt-0.5">
                        {formatBDT(arr)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-ink-muted">Customers reached</p>
                      <p className="font-mono tabular-nums text-xl font-semibold text-ink mt-0.5">
                        {totalEcosystemCustomers.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-ink-muted">
                    Gross subscription revenue only. Excludes commissions, SMS charges, corporate contracts, taxes, and churn.
                  </p>
                </div>

                <div className="bg-surface border border-line rounded-xl p-6 space-y-4">
                  <h2 className="text-base font-semibold text-ink">6-Month MRR Ramp Projection</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={growthSeries} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E4E7E4" vertical={false} />
                        <XAxis dataKey="month" tick={{ fill: '#5B6460', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis
                          tick={{ fill: '#5B6460', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(v) => `৳${Math.round(v / 1000)}k`}
                        />
                        <Tooltip
                          formatter={(val) => [formatBDT(Number(val)), 'MRR']}
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E4E7E4',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="mrr"
                          stroke="#0F5132"
                          strokeWidth={2}
                          fill="#ECF4EF"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'regions' && (
            <>
              <div>
                <p className="text-xs text-ink-muted mb-1">
                  National Hierarchy & Marketplace Escalations
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                  Bangladesh Regions & Issues
                </h1>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {BANGLADESH_GEOGRAPHY.map((div) => {
                  const thanaCount = div.districts.reduce((s, d) => s + d.thanas.length, 0);
                  const activeCount = state.vendors.filter((v) => v.division === div.division).length;
                  return (
                    <div key={div.division} className="bg-surface border border-line rounded-xl p-5">
                      <h2 className="text-base font-semibold text-ink">{div.division} Division</h2>
                      <p className="text-xs text-ink-muted mt-1 tabular-nums">
                        {div.districts.length} district(s) · {thanaCount} thanas/zones mapped
                      </p>
                      <p className="text-xs font-medium text-brand mt-3 tabular-nums">
                        {activeCount} active/pending vendor(s)
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="bg-surface border border-line rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-line">
                  <h2 className="text-base font-semibold text-ink">Escalated Complaints & Support</h2>
                </div>
                <div className="divide-y divide-line">
                  {state.complaints.map((c) => (
                    <div
                      key={c.id}
                      className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {c.category} · {c.vendorName}
                        </p>
                        <p className="text-ink-secondary mt-0.5">{c.summary}</p>
                        <p className="text-ink-muted mt-0.5">
                          Reported by {c.customerName} · {c.createdAt}
                        </p>
                      </div>
                      <select
                        value={c.status}
                        onChange={(e) =>
                          updateComplaintStatus(
                            c.id,
                            e.target.value as 'open' | 'investigating' | 'resolved'
                          )
                        }
                        className="h-9 rounded-lg border border-line bg-canvas px-3 text-xs font-medium shrink-0"
                      >
                        <option value="open">Open</option>
                        <option value="investigating">Investigating</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </motion.div>
      </main>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Admin mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-line grid grid-cols-4 pb-safe"
      >
        {navItems.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[54px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                active ? 'text-brand' : 'text-ink-muted'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[78px]">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
