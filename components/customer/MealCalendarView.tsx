'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Lock,
  CalendarDays,
  PauseCircle,
  Plus,
  Minus,
  History,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import { CUSTOMER_TYPE_PRESETS } from '@/data/seed';
import {
  formatBDT,
  formatTime12h,
  getMonthDays,
  isMealLocked,
} from '@/lib/logistics';
import { t } from '@/lib/i18n';
import { CustomerType, MealType } from '@/types/ecosystem';

const AVAILABLE_MONTHS = [
  { value: '2026-11', label: 'November 2026 (30 days)', labelBn: 'নভেম্বর ২০২৬ (৩০ দিন)' },
  { value: '2026-12', label: 'December 2026 (31 days)', labelBn: 'ডিসেম্বর ২০২৬ (৩১ দিন)' },
  { value: '2027-01', label: 'January 2027 (31 days)', labelBn: 'জানুয়ারি ২০২৭ (৩১ দিন)' },
  { value: '2027-02', label: 'February 2027 (28 days)', labelBn: 'ফেব্রুয়ারি ২০২৭ (২৮ দিন)' },
];

export default function MealCalendarView() {
  const {
    state,
    setSelectedMonth,
    toggleMealDay,
    updateGuestMeal,
    pauseDateRange,
    setCustomerTypePreset,
    submitExceptionRequest,
  } = useEcosystem();

  const { locale, selectedMonth, primaryCustomer, addresses, schedule, simulatedTime, selectedShiftDate } = state;

  const lunchVendor = state.vendors.find((v) => v.id === primaryCustomer.lunchVendorId) ?? state.vendors[0];
  const dinnerVendor = state.vendors.find((v) => v.id === primaryCustomer.dinnerVendorId) ?? state.vendors[0];
  const lunchAddr = addresses.find((a) => a.id === primaryCustomer.lunchAddressId) ?? addresses[0];
  const dinnerAddr = addresses.find((a) => a.id === primaryCustomer.dinnerAddressId) ?? addresses[0];

  const [showPauseDrawer, setShowPauseDrawer] = useState(false);
  const [pauseFrom, setPauseFrom] = useState('2026-12-26');
  const [pauseTo, setPauseTo] = useState('2026-12-28');
  const [showAudit, setShowAudit] = useState(false);
  const [exceptionTarget, setExceptionTarget] = useState<{
    date: string;
    meal: MealType;
    current: boolean;
  } | null>(null);
  const [exceptionReason, setExceptionReason] = useState('');

  const monthDays = useMemo(() => getMonthDays(selectedMonth), [selectedMonth]);

  const stats = useMemo(() => {
    let lunchCount = 0;
    let dinnerCount = 0;
    let skippedCount = 0;
    let guestCount = 0;

    for (const d of monthDays) {
      const entry = schedule[d.date];
      const lunchOn = entry ? entry.lunch : true;
      const dinnerOn = entry ? entry.dinner : true;
      const gLunch = entry?.guestLunch ?? 0;
      const gDinner = entry?.guestDinner ?? 0;

      if (lunchOn) lunchCount += 1 + gLunch;
      else skippedCount += 1;

      if (dinnerOn) dinnerCount += 1 + gDinner;
      else skippedCount += 1;

      guestCount += gLunch + gDinner;
    }

    const totalCost =
      lunchCount * primaryCustomer.lunchPrice +
      dinnerCount * primaryCustomer.dinnerPrice;

    return { lunchCount, dinnerCount, skippedCount, guestCount, totalCost };
  }, [monthDays, schedule, primaryCustomer.lunchPrice, primaryCustomer.dinnerPrice]);

  const lunchLockedToday = isMealLocked(
    selectedShiftDate,
    selectedShiftDate,
    'lunch',
    simulatedTime,
    lunchVendor.lunchCutoff,
    dinnerVendor.dinnerCutoff
  );
  const dinnerLockedToday = isMealLocked(
    selectedShiftDate,
    selectedShiftDate,
    'dinner',
    simulatedTime,
    lunchVendor.lunchCutoff,
    dinnerVendor.dinnerCutoff
  );

  const customerAuditLogs = state.auditLogs
    .filter((l) => l.actorRole === 'customer' || l.target.includes(primaryCustomer.name))
    .slice(0, 8);

  const handleSubmitException = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exceptionTarget || !exceptionReason.trim()) return;
    submitExceptionRequest(
      exceptionTarget.date,
      exceptionTarget.meal,
      exceptionTarget.current ? 'skip' : 'add',
      exceptionReason.trim()
    );
    setExceptionReason('');
    setExceptionTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            {t(locale, 'monthlySubscription')} · {t(locale, 'active')} · {primaryCustomer.name}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink text-balance">
            {t(locale, 'myMealPlan')}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t(locale, 'selectMonth')}
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-10 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink cursor-pointer"
          >
            {AVAILABLE_MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {locale === 'bn' ? m.labelBn : m.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowPauseDrawer((v) => !v)}
            className="h-10 px-4 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-sm font-medium text-ink inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <PauseCircle className="w-4 h-4 text-ink-muted" />
            {t(locale, 'pauseDates')}
          </button>
        </div>
      </div>

      {/* Customer profile & routing strip (flat single-elevation panel) */}
      <div className="bg-surface border border-line rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-5 divide-y md:divide-y-0 md:divide-x divide-line">
        <div className="pt-0 md:pr-5">
          <label
            htmlFor="customer-preset-select"
            className="block text-xs text-ink-muted mb-1.5"
          >
            {t(locale, 'customerType')}
          </label>
          <select
            id="customer-preset-select"
            value={primaryCustomer.type}
            onChange={(e) => setCustomerTypePreset(e.target.value as CustomerType)}
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm font-medium text-ink cursor-pointer"
          >
            {Object.entries(CUSTOMER_TYPE_PRESETS).map(([key, info]) => (
              <option key={key} value={key}>
                {info.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-ink-muted mt-1.5">
            {CUSTOMER_TYPE_PRESETS[primaryCustomer.type].note}
          </p>
        </div>

        <div className="pt-4 md:pt-0 md:px-5">
          <p className="text-xs text-ink-muted mb-1">
            {t(locale, 'lunchLocation')} · {lunchVendor.name}
          </p>
          <p className="text-sm font-semibold text-ink">{lunchAddr.label}</p>
          <p className="text-xs text-ink-secondary mt-0.5 truncate">{lunchAddr.streetAddress}</p>
          <p className="text-xs mt-1.5 font-mono tabular-nums flex items-center gap-1.5">
            <span className={lunchLockedToday ? 'text-danger font-medium' : 'text-brand font-medium'}>
              {lunchLockedToday ? t(locale, 'locked') : t(locale, 'open')}
            </span>
            <span aria-hidden="true" className="text-ink-muted">·</span>
            <span className="text-ink-muted">
              {t(locale, 'cutoff')} {formatTime12h(lunchVendor.lunchCutoff)}
            </span>
          </p>
        </div>

        <div className="pt-4 md:pt-0 md:pl-5">
          <p className="text-xs text-ink-muted mb-1">
            {t(locale, 'dinnerLocation')} · {dinnerVendor.name}
          </p>
          <p className="text-sm font-semibold text-ink">{dinnerAddr.label}</p>
          <p className="text-xs text-ink-secondary mt-0.5 truncate">{dinnerAddr.streetAddress}</p>
          <p className="text-xs mt-1.5 font-mono tabular-nums flex items-center gap-1.5">
            <span className={dinnerLockedToday ? 'text-danger font-medium' : 'text-brand font-medium'}>
              {dinnerLockedToday ? t(locale, 'locked') : t(locale, 'open')}
            </span>
            <span aria-hidden="true" className="text-ink-muted">·</span>
            <span className="text-ink-muted">
              {t(locale, 'cutoff')} {formatTime12h(dinnerVendor.dinnerCutoff)}
            </span>
          </p>
        </div>
      </div>

      {/* Vacation pause inline drawer */}
      {showPauseDrawer && (
        <div className="bg-surface border border-brand-border rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex-1 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-ink-muted mb-1">From date</label>
              <input
                type="date"
                value={pauseFrom}
                onChange={(e) => setPauseFrom(e.target.value)}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-ink-muted mb-1">To date</label>
              <input
                type="date"
                value={pauseTo}
                onChange={(e) => setPauseTo(e.target.value)}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm font-mono tabular-nums"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                pauseDateRange(pauseFrom, pauseTo);
                setShowPauseDrawer(false);
              }}
              className="h-10 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              Pause Selected Days
            </button>
            <button
              type="button"
              onClick={() => setShowPauseDrawer(false)}
              className="h-10 px-3 rounded-lg border border-line text-sm text-ink-secondary hover:bg-surface-subtle transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Monthly KPI summary row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">{t(locale, 'lunch')}</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {stats.lunchCount}
          </p>
          <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
            {formatBDT(primaryCustomer.lunchPrice)} / meal
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">{t(locale, 'dinner')}</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {stats.dinnerCount}
          </p>
          <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
            {formatBDT(primaryCustomer.dinnerPrice)} / meal
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">{t(locale, 'skipped')}</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {stats.skippedCount}
          </p>
          <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
            Credits {formatBDT(primaryCustomer.creditBalance)}
          </p>
        </div>
        <div className="bg-brand-soft border border-brand-border rounded-xl p-4">
          <p className="text-xs text-brand font-medium">{t(locale, 'estimatedTotal')}</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-brand mt-1">
            {formatBDT(stats.totalCost)}
          </p>
          <p className="text-xs text-brand/80 mt-0.5 tabular-nums">
            {monthDays.length} days · {stats.guestCount} guest meals
          </p>
        </div>
      </div>

      {/* Core 3-column vertical monthly meal calendar (28/29/30/31 rows) */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-line flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-brand" />
            <h2 className="text-sm font-semibold text-ink">
              {monthDays.length}-Day Vertical Schedule · {selectedMonth}
            </h2>
          </div>
          <p className="text-xs text-ink-muted tabular-nums">
            Clock: {formatTime12h(simulatedTime)} · Today: {selectedShiftDate}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-line text-xs font-medium text-ink-secondary">
                <th className="py-3 px-4 sm:px-5 w-[38%] sm:w-[40%]">
                  # · {t(locale, 'dateColumn')}
                </th>
                <th className="py-3 px-3 sm:px-5 w-[31%] sm:w-[30%]">
                  {t(locale, 'lunch')}
                </th>
                <th className="py-3 px-3 sm:px-5 w-[31%] sm:w-[30%]">
                  {t(locale, 'dinner')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {monthDays.map((d) => {
                const entry = schedule[d.date] ?? {
                  date: d.date,
                  lunch: true,
                  dinner: true,
                  lunchAddressId: primaryCustomer.lunchAddressId,
                  dinnerAddressId: primaryCustomer.dinnerAddressId,
                  guestLunch: 0,
                  guestDinner: 0,
                };
                const isToday = d.date === selectedShiftDate;
                const lunchLocked = isMealLocked(
                  d.date,
                  selectedShiftDate,
                  'lunch',
                  simulatedTime,
                  lunchVendor.lunchCutoff,
                  dinnerVendor.dinnerCutoff
                );
                const dinnerLocked = isMealLocked(
                  d.date,
                  selectedShiftDate,
                  'dinner',
                  simulatedTime,
                  lunchVendor.lunchCutoff,
                  dinnerVendor.dinnerCutoff
                );

                return (
                  <tr
                    key={d.date}
                    className={`transition-colors ${
                      isToday
                        ? 'bg-brand-soft/60'
                        : d.isWeekend
                        ? 'bg-[#FAFBFA]'
                        : 'hover:bg-surface-subtle/60'
                    }`}
                  >
                    {/* Column 1: Serial number + Date & Weekday */}
                    <td className="py-2.5 px-4 sm:px-5 align-middle">
                      <div className="flex items-center gap-3">
                        <span className="font-mono tabular-nums text-xs text-ink-muted w-6 shrink-0">
                          {String(d.dayNum).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink whitespace-nowrap">
                            {d.dayNum} {locale === 'bn' ? d.monthBn : d.monthShort}{' '}
                            <span className="text-ink-muted font-normal">
                              {locale === 'bn' ? d.weekdayBn : d.weekdayShort}
                            </span>
                            {isToday && (
                              <span className="ml-2 text-[11px] font-semibold text-brand">
                                Today
                              </span>
                            )}
                          </p>
                          {(entry.guestLunch > 0 || entry.guestDinner > 0) && (
                            <p className="text-[11px] text-brand tabular-nums">
                              +{entry.guestLunch}L / +{entry.guestDinner}D guest
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Column 2: Lunch Checkbox + Guest/Exception */}
                    <td className="py-2 px-3 sm:px-5 align-middle">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (lunchLocked) {
                              if (d.date >= selectedShiftDate) {
                                setExceptionTarget({
                                  date: d.date,
                                  meal: 'lunch',
                                  current: entry.lunch,
                                });
                              }
                            } else {
                              toggleMealDay(d.date, 'lunch');
                            }
                          }}
                          aria-label={`Toggle lunch on ${d.date}`}
                          aria-pressed={entry.lunch}
                          className={`min-h-[40px] min-w-[40px] sm:min-w-[84px] px-2.5 rounded-lg border inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            entry.lunch
                              ? lunchLocked
                                ? 'bg-brand/10 border-brand-border text-brand/75'
                                : 'bg-brand border-brand text-white hover:bg-brand-hover'
                              : lunchLocked
                              ? 'bg-surface-subtle border-line text-ink-muted'
                              : 'bg-surface border-line-strong text-ink-secondary hover:bg-surface-subtle'
                          }`}
                        >
                          {lunchLocked ? (
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                          ) : entry.lunch ? (
                            <Check className="w-3.5 h-3.5 shrink-0" />
                          ) : null}
                          <span className="hidden sm:inline">
                            {entry.lunch ? 'On' : 'Skip'}
                          </span>
                        </button>

                        {!lunchLocked && entry.lunch && d.date >= selectedShiftDate && (
                          <div className="hidden md:flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => updateGuestMeal(d.date, 'lunch', -1)}
                              disabled={entry.guestLunch === 0}
                              aria-label="Remove lunch guest meal"
                              className="w-6 h-6 rounded border border-line flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-30"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono tabular-nums text-[11px] w-4 text-center text-ink-secondary">
                              {entry.guestLunch}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateGuestMeal(d.date, 'lunch', 1)}
                              aria-label="Add lunch guest meal"
                              className="w-6 h-6 rounded border border-line flex items-center justify-center text-ink-muted hover:text-ink"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Column 3: Dinner Checkbox + Guest/Exception */}
                    <td className="py-2 px-3 sm:px-5 align-middle">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (dinnerLocked) {
                              if (d.date >= selectedShiftDate) {
                                setExceptionTarget({
                                  date: d.date,
                                  meal: 'dinner',
                                  current: entry.dinner,
                                });
                              }
                            } else {
                              toggleMealDay(d.date, 'dinner');
                            }
                          }}
                          aria-label={`Toggle dinner on ${d.date}`}
                          aria-pressed={entry.dinner}
                          className={`min-h-[40px] min-w-[40px] sm:min-w-[84px] px-2.5 rounded-lg border inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            entry.dinner
                              ? dinnerLocked
                                ? 'bg-brand/10 border-brand-border text-brand/75'
                                : 'bg-brand border-brand text-white hover:bg-brand-hover'
                              : dinnerLocked
                              ? 'bg-surface-subtle border-line text-ink-muted'
                              : 'bg-surface border-line-strong text-ink-secondary hover:bg-surface-subtle'
                          }`}
                        >
                          {dinnerLocked ? (
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                          ) : entry.dinner ? (
                            <Check className="w-3.5 h-3.5 shrink-0" />
                          ) : null}
                          <span className="hidden sm:inline">
                            {entry.dinner ? 'On' : 'Skip'}
                          </span>
                        </button>

                        {!dinnerLocked && entry.dinner && d.date >= selectedShiftDate && (
                          <div className="hidden md:flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => updateGuestMeal(d.date, 'dinner', -1)}
                              disabled={entry.guestDinner === 0}
                              aria-label="Remove dinner guest meal"
                              className="w-6 h-6 rounded border border-line flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-30"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono tabular-nums text-[11px] w-4 text-center text-ink-secondary">
                              {entry.guestDinner}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateGuestMeal(d.date, 'dinner', 1)}
                              aria-label="Add dinner guest meal"
                              className="w-6 h-6 rounded border border-line flex items-center justify-center text-ink-muted hover:text-ink"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom billing summary bar */}
        <div className="px-4 sm:px-5 py-4 border-t border-line bg-surface-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs text-ink-secondary">
            Estimated total at {formatBDT(primaryCustomer.lunchPrice)} per lunch and{' '}
            {formatBDT(primaryCustomer.dinnerPrice)} per dinner (incl. guest meals)
          </p>
          <p className="font-mono tabular-nums text-lg font-semibold text-ink">
            {formatBDT(stats.totalCost)}
          </p>
        </div>
      </div>

      {/* Collapsible Meal Change Audit History */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAudit((v) => !v)}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-surface-subtle/60 transition-colors"
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-ink">
            <History className="w-4 h-4 text-ink-muted" />
            {t(locale, 'auditHistory')} ({customerAuditLogs.length})
          </span>
          {showAudit ? (
            <ChevronUp className="w-4 h-4 text-ink-muted" />
          ) : (
            <ChevronDown className="w-4 h-4 text-ink-muted" />
          )}
        </button>

        {showAudit && (
          <div className="border-t border-line divide-y divide-line">
            {customerAuditLogs.length === 0 ? (
              <p className="px-5 py-6 text-sm text-ink-muted">No meal edits recorded yet.</p>
            ) : (
              customerAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <div>
                    <span className="font-medium text-ink">{log.action}</span>
                    <span className="text-ink-muted"> · {log.target}</span>
                    <p className="text-ink-muted mt-0.5">
                      {log.previousValue} → <span className="text-ink">{log.newValue}</span>
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-ink-muted whitespace-nowrap">
                    {log.timestamp}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Emergency Exception Modal (triggered when clicking locked today cell) */}
      {exceptionTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Request emergency meal exception"
        >
          <form
            onSubmit={handleSubmitException}
            className="w-full max-w-md bg-surface border border-line rounded-xl p-5 space-y-4 shadow-lg"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-warn shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold text-ink">
                  {t(locale, 'requestException')}
                </h3>
                <p className="text-xs text-ink-secondary mt-1">
                  Cutoff has passed for {exceptionTarget.date} ·{' '}
                  {exceptionTarget.meal === 'lunch' ? 'Lunch' : 'Dinner'}. Send an emergency{' '}
                  {exceptionTarget.current ? 'cancellation' : 'meal addition'} request to the vendor team.
                </p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">
                Reason for vendor review
              </label>
              <textarea
                rows={3}
                required
                value={exceptionReason}
                onChange={(e) => setExceptionReason(e.target.value)}
                placeholder="e.g., Unexpected office travel or hospital duty change..."
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExceptionTarget(null)}
                className="h-10 px-4 rounded-lg border border-line text-sm font-medium text-ink-secondary hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium"
              >
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
