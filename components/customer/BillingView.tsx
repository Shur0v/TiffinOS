'use client';

import React, { useMemo, useState } from 'react';
import { Download, MessageSquareWarning } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import { downloadCSV, formatBDT, getMonthDays } from '@/lib/logistics';
import { ComplaintItem } from '@/types/ecosystem';

export default function BillingView() {
  const { state, submitComplaint } = useEcosystem();
  const { primaryCustomer, selectedMonth, schedule, vendors, complaints } = state;

  const [vendorName, setVendorName] = useState(vendors[0]?.name ?? 'Shad Kitchen Dhaka');
  const [category, setCategory] = useState<ComplaintItem['category']>('Late Delivery');
  const [summary, setSummary] = useState('');

  const summaryStats = useMemo(() => {
    const days = getMonthDays(selectedMonth);
    let lunch = 0;
    let dinner = 0;
    let skipped = 0;
    for (const d of days) {
      const e = schedule[d.date];
      if (!e || e.lunch) lunch += 1 + (e?.guestLunch ?? 0);
      else skipped += 1;
      if (!e || e.dinner) dinner += 1 + (e?.guestDinner ?? 0);
      else skipped += 1;
    }
    const gross =
      lunch * primaryCustomer.lunchPrice + dinner * primaryCustomer.dinnerPrice;
    const net = Math.max(0, gross - primaryCustomer.creditBalance);
    return { lunch, dinner, skipped, gross, net };
  }, [selectedMonth, schedule, primaryCustomer]);

  const handleExport = () => {
    const days = getMonthDays(selectedMonth);
    downloadCSV(
      `tiffinos-statement-${selectedMonth}.csv`,
      ['Date', 'Lunch', 'Guest Lunch', 'Dinner', 'Guest Dinner', 'Daily Total (BDT)'],
      days.map((d) => {
        const e = schedule[d.date];
        const l = !e || e.lunch ? 1 : 0;
        const gl = e?.guestLunch ?? 0;
        const dn = !e || e.dinner ? 1 : 0;
        const gdn = e?.guestDinner ?? 0;
        const tot =
          (l + gl) * primaryCustomer.lunchPrice +
          (dn + gdn) * primaryCustomer.dinnerPrice;
        return [d.date, l ? 'Yes' : 'Skipped', gl, dn ? 'Yes' : 'Skipped', gdn, tot];
      })
    );
  };

  const handleComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    submitComplaint(vendorName, category, summary.trim());
    setSummary('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            Statement · {selectedMonth} · Bangladeshi Taka (৳)
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            Billing, Credits & Support
          </h1>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="h-10 px-4 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-sm font-medium text-ink inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 text-ink-muted" />
          Export Statement CSV
        </button>
      </div>

      {/* Billing cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-line rounded-xl p-5">
          <p className="text-xs text-ink-muted">Gross monthly meals</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {formatBDT(summaryStats.gross)}
          </p>
          <p className="text-xs text-ink-muted mt-1 tabular-nums">
            {summaryStats.lunch} lunch · {summaryStats.dinner} dinner
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-5">
          <p className="text-xs text-ink-muted">Skipped-meal credit balance</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-brand mt-1">
            -{formatBDT(primaryCustomer.creditBalance)}
          </p>
          <p className="text-xs text-ink-muted mt-1 tabular-nums">
            {summaryStats.skipped} skipped slot(s) recorded
          </p>
        </div>
        <div className="bg-brand-soft border border-brand-border rounded-xl p-5">
          <p className="text-xs text-brand font-medium">Estimated payable</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-brand mt-1">
            {formatBDT(summaryStats.net)}
          </p>
          <p className="text-xs text-brand/80 mt-1">bKash / Nagad / Card ready</p>
        </div>
      </div>

      {/* Complaints & Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleComplaint}
          className="bg-surface border border-line rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <MessageSquareWarning className="w-4 h-4 text-ink-muted" />
            <h2 className="text-base font-semibold text-ink">Report a Meal or Delivery Issue</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-ink-muted mb-1">Provider</label>
              <select
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              >
                {vendors.map((v) => (
                  <option key={v.id} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-ink-muted mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintItem['category'])}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              >
                <option>Late Delivery</option>
                <option>Quality</option>
                <option>Missing Item</option>
                <option>Billing</option>
                <option>Cutoff Dispute</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">Details</label>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the date, shift, and issue briefly..."
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors"
          >
            Submit Ticket
          </button>
        </form>

        <div className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="text-base font-semibold text-ink">Recent Support Tickets</h2>
          </div>
          <div className="divide-y divide-line">
            {complaints.map((c) => (
              <div key={c.id} className="px-5 py-3.5 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">
                    {c.category} · {c.vendorName}
                  </span>
                  <span
                    className={`font-medium capitalize ${
                      c.status === 'resolved'
                        ? 'text-brand'
                        : c.status === 'investigating'
                        ? 'text-warn'
                        : 'text-danger'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <p className="text-xs text-ink-secondary">{c.summary}</p>
                <p className="text-[11px] font-mono tabular-nums text-ink-muted">{c.createdAt}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
