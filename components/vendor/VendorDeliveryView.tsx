'use client';

import React, { useMemo, useState } from 'react';
import { Route, Download, Navigation } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import DhakaVectorMap from '@/components/DhakaVectorMap';
import { calcTotalRouteDistance, downloadCSV } from '@/lib/logistics';
import { MealType } from '@/types/ecosystem';

export default function VendorDeliveryView() {
  const { state, runRouteOptimization, assignStopRider } = useEcosystem();
  const [shift, setShift] = useState<MealType>('lunch');
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);

  const depot =
    state.branches.find((b) => b.id === 'br_dhanmondi') ?? state.branches[0];
  const riders = state.staff.filter((s) => s.roleId === 'role_rider');

  const stops = useMemo(
    () =>
      state.deliveryStops
        .filter((s) => s.shift === shift)
        .sort((a, b) => a.sequence - b.sequence),
    [state.deliveryStops, shift]
  );

  const totalDistanceKm = useMemo(
    () => calcTotalRouteDistance(depot, stops),
    [depot, stops]
  );
  const optimizedAt = state.routeOptimizedAt[shift];
  const deliveredCount = stops.filter((s) => s.status === 'delivered').length;

  const handleExportManifest = () => {
    downloadCSV(
      `delivery-route-${shift}-${state.selectedShiftDate}.csv`,
      ['Seq', 'Customer', 'Phone', 'Zone', 'Area', 'Address', 'Meals', 'OTP', 'Status'],
      stops.map((s) => [
        s.sequence,
        s.customerName,
        s.phone,
        s.zoneName,
        s.area,
        s.address,
        s.mealCount,
        s.otp,
        s.status,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            Automated Shortest-Route Engine · Synced to Delivery Rider app
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            Delivery Routes & Dispatch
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
            onClick={() => runRouteOptimization(shift)}
            className="h-10 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Route className="w-4 h-4" />
            Optimize Short Route
          </button>
          <button
            type="button"
            onClick={handleExportManifest}
            className="h-10 px-3.5 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium text-ink inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">Total stops</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {stops.length}
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">Estimated road distance</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {totalDistanceKm} km
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">Delivered</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-brand mt-1">
            {deliveredCount}/{stops.length}
          </p>
        </div>
        <div className="bg-surface border border-line rounded-xl p-4">
          <p className="text-xs text-ink-muted">Route status</p>
          <p className={`text-sm font-semibold mt-2 ${optimizedAt ? 'text-brand' : 'text-warn'}`}>
            {optimizedAt ? `Optimized · ${optimizedAt}` : 'Manual order'}
          </p>
        </div>
      </div>

      {/* Map + ordered stop table */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">
        <div className="xl:col-span-3 space-y-3">
          <DhakaVectorMap
            mode="route"
            depot={{ x: depot.x, y: depot.y, name: depot.name }}
            stops={stops}
            selectedStopId={selectedStopId}
            onSelectStop={(id) => setSelectedStopId(id)}
            showOptimized={Boolean(optimizedAt)}
          />
          <p className="text-xs text-ink-muted flex items-center gap-1.5">
            <Navigation className="w-3.5 h-3.5" />
            Click &ldquo;Optimize Short Route&rdquo; to apply deterministic nearest-neighbor road sequencing starting from {depot.name}.
          </p>
        </div>

        <div className="xl:col-span-2 bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-line flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink capitalize">
              {shift} Stop Sequence
            </h2>
            <span className="text-xs font-mono tabular-nums text-ink-muted">
              From {depot.zoneName}
            </span>
          </div>
          <div className="divide-y divide-line">
            {stops.map((s) => (
              <div
                key={s.id}
                onClick={() => setSelectedStopId(s.id)}
                className={`p-4 space-y-2 cursor-pointer transition-colors ${
                  selectedStopId === s.id ? 'bg-brand-soft/60' : 'hover:bg-surface-subtle/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-ink text-white font-mono tabular-nums text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {s.sequence}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{s.customerName}</p>
                      <p className="text-xs text-ink-secondary truncate">
                        {s.area}, {s.zoneName} · {s.mealCount} box{s.mealCount > 1 ? 'es' : ''}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold capitalize whitespace-nowrap ${
                      s.status === 'delivered'
                        ? 'text-brand'
                        : s.status === 'in_transit'
                        ? 'text-warn'
                        : s.status === 'unavailable'
                        ? 'text-danger'
                        : 'text-ink-muted'
                    }`}
                  >
                    {s.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pl-8">
                  <select
                    aria-label={`Assign rider for ${s.customerName}`}
                    value={s.assignedRiderId}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => assignStopRider(s.id, e.target.value)}
                    className="h-8 rounded-md border border-line bg-canvas px-2 text-xs text-ink"
                  >
                    {riders.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                  <span className="text-[11px] font-mono tabular-nums text-ink-muted">
                    ETA +{s.etaMinutes}m
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
