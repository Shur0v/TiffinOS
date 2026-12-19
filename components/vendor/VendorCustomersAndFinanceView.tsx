'use client';

import React, { useMemo, useState } from 'react';
import { Search, Download, Check } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import { CUSTOMER_TYPE_PRESETS, SAAS_PLANS } from '@/data/seed';
import { downloadCSV, formatBDT } from '@/lib/logistics';

export function VendorCustomersView() {
  const { state } = useEcosystem();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = useMemo(() => {
    return state.customers.filter((c) => {
      const matchQuery =
        !query.trim() ||
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.zoneName.toLowerCase().includes(query.toLowerCase()) ||
        c.phone.includes(query);
      const matchType = typeFilter === 'all' || c.type === typeFilter;
      return matchQuery && matchType;
    });
  }, [state.customers, query, typeFilter]);

  const handleExport = () => {
    downloadCSV(
      'tiffinos-vendor-customers.csv',
      ['Name', 'Phone', 'Type', 'Zone', 'Package', 'Monthly Bill', 'Credit Balance', 'Status'],
      filtered.map((c) => [
        c.name,
        c.phone,
        CUSTOMER_TYPE_PRESETS[c.type].label,
        c.zoneName,
        c.packageName,
        c.monthlyBill,
        c.creditBalance,
        c.status,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            Subscribers across all branches · Synced with live meal schedules
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            Customer Directory
          </h1>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="h-10 px-4 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium text-ink inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, zone, or phone..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-line bg-surface text-sm"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-lg border border-line bg-surface px-3 text-sm"
        >
          <option value="all">All customer types</option>
          {Object.entries(CUSTOMER_TYPE_PRESETS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle text-ink-secondary border-b border-line">
              <tr>
                <th className="py-2.5 px-5">Customer</th>
                <th className="py-2.5 px-4">Segment</th>
                <th className="py-2.5 px-4">Zone & Diet</th>
                <th className="py-2.5 px-4 text-center">Today (L / D)</th>
                <th className="py-2.5 px-4 text-right">Monthly Bill</th>
                <th className="py-2.5 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-surface-subtle/50">
                  <td className="py-3 px-5">
                    <p className="font-medium text-ink">{c.name}</p>
                    <p className="font-mono tabular-nums text-[11px] text-ink-muted">{c.phone}</p>
                  </td>
                  <td className="py-3 px-4 text-ink-secondary">
                    {CUSTOMER_TYPE_PRESETS[c.type].label}
                  </td>
                  <td className="py-3 px-4 text-ink-secondary">
                    {c.zoneName} · {c.dietaryPreference}
                  </td>
                  <td className="py-3 px-4 text-center font-mono tabular-nums">
                    <span className={c.todayLunch ? 'text-brand font-semibold' : 'text-ink-muted'}>
                      {c.todayLunch ? 'L' : '—'}
                    </span>
                    <span className="text-ink-muted mx-1">/</span>
                    <span className={c.todayDinner ? 'text-brand font-semibold' : 'text-ink-muted'}>
                      {c.todayDinner ? 'D' : '—'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-ink">
                    {formatBDT(c.monthlyBill)}
                  </td>
                  <td className="py-3 px-5 capitalize font-medium">
                    <span className={c.status === 'active' ? 'text-brand' : 'text-warn'}>
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    No customers match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function VendorFinanceView() {
  const { state } = useEcosystem();
  const income = state.ledger
    .filter((l) => l.amount > 0)
    .reduce((sum, l) => sum + l.amount, 0);
  const expense = state.ledger
    .filter((l) => l.amount < 0)
    .reduce((sum, l) => sum + Math.abs(l.amount), 0);

  const handleExport = () => {
    downloadCSV(
      'tiffinos-vendor-ledger.csv',
      ['Date', 'Description', 'Category', 'Amount (BDT)', 'Status'],
      state.ledger.map((l) => [l.date, l.description, l.category, l.amount, l.status])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            December 2026 · Revenue, Expenses & Meal Credits
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            Finance & Billing Ledger
          </h1>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="h-10 px-4 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium text-ink inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Export Ledger CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-line rounded-xl p-5">
          <p className="text-xs text-ink-muted">Collected revenue</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-brand mt-1">
            {formatBDT(income)}
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-5">
          <p className="text-xs text-ink-muted">Operating expenses</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {formatBDT(expense)}
          </p>
        </div>
        <div className="bg-brand-soft border border-brand-border rounded-xl p-5">
          <p className="text-xs text-brand font-medium">Net operating margin</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-brand mt-1">
            {formatBDT(income - expense)}
          </p>
        </div>
      </div>

      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle text-ink-secondary border-b border-line">
              <tr>
                <th className="py-2.5 px-5">Date</th>
                <th className="py-2.5 px-4">Description</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4 text-right">Amount</th>
                <th className="py-2.5 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.ledger.map((l) => (
                <tr key={l.id} className="hover:bg-surface-subtle/50">
                  <td className="py-3 px-5 font-mono tabular-nums text-ink-muted">{l.date}</td>
                  <td className="py-3 px-4 font-medium text-ink">{l.description}</td>
                  <td className="py-3 px-4 text-ink-secondary">{l.category}</td>
                  <td
                    className={`py-3 px-4 text-right font-mono tabular-nums font-semibold ${
                      l.amount >= 0 ? 'text-brand' : 'text-ink'
                    }`}
                  >
                    {formatBDT(l.amount, true)}
                  </td>
                  <td className="py-3 px-5 capitalize">
                    <span className={l.status === 'paid' ? 'text-brand font-medium' : 'text-warn font-medium'}>
                      {l.status}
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

export function VendorSettingsView() {
  const { state, updateVendorPlan } = useEcosystem();
  const activeVendor = state.vendors.find((v) => v.id === state.activeVendorId) ?? state.vendors[0];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-ink-muted mb-1">
          Tenant SaaS Subscription · {activeVendor.name}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
          Plans, Menus & Settings
        </h1>
      </div>

      {/* Pricing plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SAAS_PLANS.map((plan) => {
          const isCurrent = activeVendor.saasTier === plan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-xl border p-5 flex flex-col justify-between gap-5 ${
                isCurrent
                  ? 'bg-brand-soft/45 border-brand-border'
                  : 'bg-surface border-line'
              }`}
            >
              <div className="space-y-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">{plan.name}</h2>
                  <p className="text-xs text-ink-muted mt-0.5">{plan.tagline}</p>
                </div>
                <p className="font-mono tabular-nums text-3xl font-semibold text-ink">
                  {formatBDT(plan.price)}
                  <span className="text-xs font-sans font-normal text-ink-muted"> / month</span>
                </p>
                <p className="text-xs text-ink-secondary font-medium">
                  {plan.customerLimit} · {plan.branchLimit}
                </p>
                <ul className="space-y-2 pt-2 border-t border-line text-xs text-ink-secondary">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                disabled={isCurrent}
                onClick={() => updateVendorPlan(plan.id)}
                className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                  isCurrent
                    ? 'bg-brand text-white opacity-90 cursor-default'
                    : 'bg-ink hover:bg-ink/90 text-white'
                }`}
              >
                {isCurrent ? 'Current Plan' : `Switch to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Packages preview */}
      <div className="bg-surface border border-line rounded-xl p-5 space-y-4">
        <h2 className="text-base font-semibold text-ink">Active Meal Packages</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeVendor.packages.map((pkg) => (
            <div key={pkg.id} className="bg-canvas border border-line rounded-lg p-4">
              <p className="text-sm font-semibold text-ink">{pkg.name}</p>
              <p className="text-xs text-ink-secondary mt-1">{pkg.description}</p>
              <p className="font-mono tabular-nums text-xs font-semibold text-brand mt-3">
                Lunch {formatBDT(pkg.lunchPrice)} · Dinner {formatBDT(pkg.dinnerPrice)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
