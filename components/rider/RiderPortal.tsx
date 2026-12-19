'use client';

import React, { useMemo, useState } from 'react';
import {
  Phone,
  Wifi,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  MapPin,
  Navigation,
  AlertTriangle,
} from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import DhakaVectorMap from '@/components/DhakaVectorMap';
import { t } from '@/lib/i18n';
import { MealType } from '@/types/ecosystem';

export default function RiderPortal() {
  const {
    state,
    toggleRiderOfflineMode,
    syncOfflineQueue,
    updateStopStatus,
  } = useEcosystem();

  const [shift, setShift] = useState<MealType>('lunch');
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [otpErrors, setOtpErrors] = useState<Record<string, string>>({});
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  const depot =
    state.branches.find((b) => b.id === 'br_dhanmondi') ?? state.branches[0];

  const stops = useMemo(
    () =>
      state.deliveryStops
        .filter((s) => s.shift === shift)
        .sort((a, b) => a.sequence - b.sequence),
    [state.deliveryStops, shift]
  );

  const deliveredCount = stops.filter((s) => s.status === 'delivered').length;
  const totalBoxes = stops.reduce((sum, s) => sum + s.mealCount, 0);

  const handleConfirmDelivered = (stopId: string, expectedOtp: string) => {
    const attempt = otpInputs[stopId] ?? '';
    if (!attempt.trim()) {
      setOtpErrors((prev) => ({
        ...prev,
        [stopId]: `Enter 4-digit OTP (demo: ${expectedOtp})`,
      }));
      return;
    }
    const res = updateStopStatus(stopId, 'delivered', attempt);
    if (!res.ok) {
      setOtpErrors((prev) => ({ ...prev, [stopId]: res.error ?? 'Incorrect OTP' }));
    } else {
      setOtpErrors((prev) => {
        const next = { ...prev };
        delete next[stopId];
        return next;
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 space-y-6">
      {/* Rider header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            Shakil Mia · SHAD-RDR-01 · {depot.name}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            {t(state.locale, 'riderRoute')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 bg-surface-subtle rounded-lg border border-line">
            {(['lunch', 'dinner'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShift(s)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                  shift === s
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleRiderOfflineMode}
            className={`h-10 px-3.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              state.riderOfflineMode
                ? 'bg-warn-soft border-amber-200 text-warn'
                : 'bg-surface border-line text-ink-secondary hover:bg-surface-subtle'
            }`}
          >
            {state.riderOfflineMode ? (
              <WifiOff className="w-3.5 h-3.5" />
            ) : (
              <Wifi className="w-3.5 h-3.5 text-brand" />
            )}
            {state.riderOfflineMode ? 'Offline Sim Active' : 'Online'}
          </button>

          {state.offlineQueueIds.length > 0 && (
            <button
              type="button"
              onClick={syncOfflineQueue}
              className="h-10 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sync ({state.offlineQueueIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Shift summary metrics */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">Completed</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-brand mt-1">
            {deliveredCount}/{stops.length}
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">Meal boxes</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {totalBoxes}
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">Queued offline</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {state.offlineQueueIds.length}
          </p>
        </div>
      </div>

      {/* Offline banner when active */}
      {state.riderOfflineMode && (
        <div className="bg-warn-soft border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs text-warn">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Weak-network mode enabled: OTP confirmations are stored locally in your device queue and will sync when you reconnect.
          </span>
        </div>
      )}

      {/* Main split: Stops + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Stop List */}
        <div className={`lg:col-span-3 space-y-3 ${mobileView === 'map' ? 'hidden lg:block' : ''}`}>
          {stops.map((stop) => {
            const isDelivered = stop.status === 'delivered';
            const isQueued = state.offlineQueueIds.includes(stop.id);
            const err = otpErrors[stop.id];

            return (
              <div
                key={stop.id}
                className={`bg-surface border rounded-xl p-4 sm:p-5 space-y-3.5 transition-colors ${
                  isDelivered ? 'border-brand-border bg-brand-soft/20' : 'border-line'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg font-mono tabular-nums text-sm font-semibold flex items-center justify-center shrink-0 ${
                        isDelivered
                          ? 'bg-brand text-white'
                          : 'bg-ink text-white'
                      }`}
                    >
                      {stop.sequence}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2">
                        <h2 className="text-base font-semibold text-ink">{stop.customerName}</h2>
                        <span className="text-xs text-ink-muted tabular-nums">
                          · {stop.mealCount} box{stop.mealCount > 1 ? 'es' : ''}
                        </span>
                      </div>
                      <p className="text-xs text-ink-secondary mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-ink-muted" />
                        <span>{stop.address}</span>
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5">{stop.mealSummary}</p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold capitalize whitespace-nowrap ${
                      isDelivered
                        ? 'text-brand'
                        : stop.status === 'in_transit'
                        ? 'text-warn'
                        : stop.status === 'unavailable'
                        ? 'text-danger'
                        : 'text-ink-muted'
                    }`}
                  >
                    {stop.status.replace('_', ' ')}
                    {isQueued ? ' (queued)' : ''}
                  </span>
                </div>

                {/* Actions */}
                {isDelivered ? (
                  <div className="pt-2 border-t border-line flex items-center justify-between text-xs text-brand">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      Verified with OTP · {stop.deliveredAt ?? 'Completed'}
                    </span>
                    <span className="text-ink-muted font-mono tabular-nums">
                      {isQueued ? 'Pending sync' : 'Synced'}
                    </span>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-line space-y-2.5">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="flex-1">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={otpInputs[stop.id] ?? ''}
                          onChange={(e) => {
                            setOtpInputs((prev) => ({ ...prev, [stop.id]: e.target.value }));
                            setOtpErrors((prev) => {
                              const next = { ...prev };
                              delete next[stop.id];
                              return next;
                            });
                          }}
                          placeholder={`4-digit OTP (demo: ${stop.otp})`}
                          className="w-full h-11 rounded-lg border border-line bg-canvas px-3 text-sm font-mono tabular-nums"
                        />
                        {err && <p className="text-[11px] text-danger mt-1">{err}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelivered(stop.id, stop.otp)}
                        className="h-11 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
                      >
                        {t(state.locale, 'markDelivered')}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`tel:${stop.phone}`}
                        className="h-10 px-3 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium text-ink inline-flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5 text-ink-muted" />
                        {stop.phone}
                      </a>
                      {stop.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => updateStopStatus(stop.id, 'in_transit')}
                          className="h-10 px-3 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium text-ink inline-flex items-center gap-1.5"
                        >
                          <Navigation className="w-3.5 h-3.5 text-ink-muted" />
                          Start Drop
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => updateStopStatus(stop.id, 'unavailable')}
                        className="h-10 px-3 rounded-lg border border-line bg-surface hover:bg-danger-soft text-xs font-medium text-ink-secondary hover:text-danger transition-colors"
                      >
                        Unavailable
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Route Map */}
        <div className={`lg:col-span-2 lg:sticky lg:top-20 space-y-3 ${mobileView === 'list' ? 'hidden lg:block' : ''}`}>
          <DhakaVectorMap
            mode="route"
            depot={{ x: depot.x, y: depot.y, name: depot.name }}
            stops={stops}
            showOptimized={Boolean(state.routeOptimizedAt[shift])}
          />
          <p className="text-xs text-ink-muted">
            Sequence automatically synced from Vendor Delivery Optimization.
          </p>
        </div>
      </div>

      {/* Mobile bottom switcher between Route List & Map */}
      <nav
        aria-label="Rider mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-line grid grid-cols-2 pb-safe"
      >
        <button
          type="button"
          onClick={() => setMobileView('list')}
          className={`min-h-[54px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            mobileView === 'list' ? 'text-brand' : 'text-ink-muted'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>{t(state.locale, 'riderRoute')}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileView('map')}
          className={`min-h-[54px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            mobileView === 'map' ? 'text-brand' : 'text-ink-muted'
          }`}
        >
          <Navigation className="w-5 h-5" />
          <span>{t(state.locale, 'riderMap')}</span>
        </button>
      </nav>
    </div>
  );
}
