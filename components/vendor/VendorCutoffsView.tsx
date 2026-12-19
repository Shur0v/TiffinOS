'use client';

import React, { useState } from 'react';
import { Clock, Check, X, History } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import { formatTime12h } from '@/lib/logistics';

export default function VendorCutoffsView() {
  const { state, updateVendorCutoffs, reviewException, setSimulatedTime } = useEcosystem();
  const activeVendor = state.vendors.find((v) => v.id === state.activeVendorId) ?? state.vendors[0];

  const [lunchCutoff, setLunchCutoff] = useState(activeVendor.lunchCutoff);
  const [dinnerCutoff, setDinnerCutoff] = useState(activeVendor.dinnerCutoff);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateVendorCutoffs(lunchCutoff, dinnerCutoff);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-ink-muted mb-1">
          Smart Cutoff Engine · Eliminates manual WhatsApp checking
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
          Meals, Cutoffs & Audit History
        </h1>
      </div>

      {/* Cutoff configuration form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSave}
          className="bg-surface border border-line rounded-xl p-5 space-y-5"
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand" />
            <h2 className="text-base font-semibold text-ink">Daily Customer Update Deadlines</h2>
          </div>
          <p className="text-xs text-ink-secondary leading-relaxed">
            After each cutoff time, customer calendar checkboxes automatically lock for today, finalizing kitchen preparation counts and unlocking route optimization.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                Lunch Cutoff Time
              </label>
              <input
                type="time"
                value={lunchCutoff}
                onChange={(e) => setLunchCutoff(e.target.value)}
                className="w-full h-11 rounded-lg border border-line bg-canvas px-3 text-sm font-mono tabular-nums"
              />
              <p className="text-[11px] text-ink-muted mt-1">
                Active: {formatTime12h(activeVendor.lunchCutoff)}
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                Dinner Cutoff Time
              </label>
              <input
                type="time"
                value={dinnerCutoff}
                onChange={(e) => setDinnerCutoff(e.target.value)}
                className="w-full h-11 rounded-lg border border-line bg-canvas px-3 text-sm font-mono tabular-nums"
              />
              <p className="text-[11px] text-ink-muted mt-1">
                Active: {formatTime12h(activeVendor.dinnerCutoff)}
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors"
          >
            Save Cutoff Deadlines
          </button>
        </form>

        {/* Quick demo clock tester */}
        <div className="bg-surface border border-line rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-ink">Test Post-Cutoff Lock State</h2>
          <p className="text-xs text-ink-secondary">
            Jump the simulated Dhaka clock below to see how the Customer Meal Calendar locks Lunch or Dinner in real time.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { time: '08:15', label: '08:15 AM', desc: 'Both open' },
              { time: '11:00', label: '11:00 AM', desc: 'Lunch locked' },
              { time: '17:30', label: '05:30 PM', desc: 'Both locked' },
            ].map((slot) => {
              const active = state.simulatedTime === slot.time;
              return (
                <button
                  key={slot.time}
                  type="button"
                  onClick={() => setSimulatedTime(slot.time)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-brand-soft border-brand-border text-brand'
                      : 'bg-canvas border-line text-ink hover:bg-surface-subtle'
                  }`}
                >
                  <p className="font-mono tabular-nums text-sm font-semibold">{slot.label}</p>
                  <p className="text-[11px] mt-0.5 opacity-80">{slot.desc}</p>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-ink-muted tabular-nums">
            Current simulated time: <strong className="text-ink">{formatTime12h(state.simulatedTime)}</strong>
          </p>
        </div>
      </div>

      {/* Emergency cancellation / exception queue */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line">
          <h2 className="text-base font-semibold text-ink">
            Post-Cutoff Exception Requests ({state.exceptions.length})
          </h2>
        </div>
        <div className="divide-y divide-line">
          {state.exceptions.length === 0 ? (
            <p className="px-5 py-6 text-sm text-ink-muted">No emergency exceptions right now.</p>
          ) : (
            state.exceptions.map((exc) => (
              <div
                key={exc.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-ink">
                    {exc.customerName}
                    <span className="font-normal text-ink-muted">
                      {' '}· {exc.date} · {exc.meal === 'lunch' ? 'Lunch' : 'Dinner'} ({exc.requestedAction})
                    </span>
                  </p>
                  <p className="text-xs text-ink-secondary">{exc.reason}</p>
                  <p className="text-[11px] font-mono tabular-nums text-ink-muted">
                    Requested at {exc.createdAt}
                  </p>
                </div>

                {exc.status === 'pending' ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => reviewException(exc.id, 'approved')}
                      className="h-9 px-3 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium inline-flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewException(exc.id, 'rejected')}
                      className="h-9 px-3 rounded-lg border border-line hover:bg-surface-subtle text-xs font-medium text-ink-secondary inline-flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                ) : (
                  <span
                    className={`text-xs font-semibold capitalize ${
                      exc.status === 'approved' ? 'text-brand' : 'text-danger'
                    }`}
                  >
                    {exc.status}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Full audit history table */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center gap-2">
          <History className="w-4 h-4 text-ink-muted" />
          <h2 className="text-base font-semibold text-ink">System Audit History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle text-ink-secondary border-b border-line">
              <tr>
                <th className="py-2.5 px-5">Timestamp</th>
                <th className="py-2.5 px-4">Actor</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Previous</th>
                <th className="py-2.5 px-5">New Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.auditLogs.slice(0, 12).map((log) => (
                <tr key={log.id} className="hover:bg-surface-subtle/40">
                  <td className="py-3 px-5 font-mono tabular-nums text-ink-muted whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 font-medium text-ink whitespace-nowrap">
                    {log.actor}
                    <span className="text-ink-muted font-normal"> · {log.actorRole}</span>
                  </td>
                  <td className="py-3 px-4 text-ink">
                    {log.action}
                    <span className="block text-[11px] text-ink-muted">{log.target}</span>
                  </td>
                  <td className="py-3 px-4 text-ink-muted">{log.previousValue}</td>
                  <td className="py-3 px-5 font-medium text-ink">{log.newValue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
