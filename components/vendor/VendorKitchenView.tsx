'use client';

import React, { useState } from 'react';
import { Check, Download, UtensilsCrossed } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import { downloadCSV } from '@/lib/logistics';
import { MealType } from '@/types/ecosystem';

export default function VendorKitchenView() {
  const { state, toggleKitchenItem } = useEcosystem();
  const [shift, setShift] = useState<MealType>('lunch');

  const items = state.kitchenItems.filter((k) => k.shift === shift);
  const confirmedMeals =
    shift === 'lunch'
      ? 442 - (state.schedule[state.selectedShiftDate]?.lunch === false ? 1 : 0)
      : 386 - (state.schedule[state.selectedShiftDate]?.dinner === false ? 1 : 0);

  const dietaryCounts = [
    { label: 'Regular', count: Math.round(confirmedMeals * 0.62) },
    { label: 'No Beef', count: Math.round(confirmedMeals * 0.18) },
    { label: 'Low Spice', count: Math.round(confirmedMeals * 0.12) },
    { label: 'Vegetarian', count: confirmedMeals - Math.round(confirmedMeals * 0.92) },
  ];

  const preparedCount = items.filter((i) => i.prepared).length;

  const handleExport = () => {
    downloadCSV(
      `kitchen-prep-${shift}-${state.selectedShiftDate}.csv`,
      ['Item', 'Confirmed Meals', 'Qty Needed', 'Unit', 'Status'],
      items.map((k) => [
        k.item,
        confirmedMeals,
        (k.quantityPerMeal * confirmedMeals).toFixed(1),
        k.unit,
        k.prepared ? 'Ready' : 'Preparing',
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            Dhanmondi Central Kitchen · Consolidated batch quantities
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            Kitchen Preparation Sheet
          </h1>
        </div>
        <div className="flex items-center gap-2">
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
            onClick={handleExport}
            className="h-10 px-3.5 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-medium text-ink inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-brand-soft border border-brand-border rounded-xl p-4">
          <p className="text-xs text-brand font-medium">Confirmed {shift}</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-brand mt-1">
            {confirmedMeals}
          </p>
        </div>
        {dietaryCounts.map((d) => (
          <div key={d.label} className="bg-surface border border-line rounded-xl p-4">
            <p className="text-xs text-ink-muted">{d.label}</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
              {d.count}
            </p>
          </div>
        ))}
      </div>

      {/* Prep checklist */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-brand" />
            <h2 className="text-sm font-semibold text-ink">
              Cook Batch Checklist ({preparedCount}/{items.length} ready)
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-ink-muted">
            Zero-waste forecast
          </span>
        </div>

        <div className="divide-y divide-line">
          {items.map((item) => {
            const totalQty = (item.quantityPerMeal * confirmedMeals).toFixed(
              item.unit === 'pcs' ? 0 : 1
            );
            return (
              <div
                key={item.id}
                onClick={() => toggleKitchenItem(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') toggleKitchenItem(item.id);
                }}
                className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-surface-subtle/50 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      item.prepared
                        ? 'bg-brand border-brand text-white'
                        : 'border-line-strong bg-surface'
                    }`}
                  >
                    {item.prepared && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        item.prepared ? 'line-through text-ink-muted' : 'text-ink'
                      }`}
                    >
                      {item.item}
                    </p>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {item.quantityPerMeal} {item.unit} × {confirmedMeals} portions
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono tabular-nums text-sm font-semibold text-ink">
                    {totalQty} {item.unit}
                  </p>
                  <p className={`text-[11px] font-medium ${item.prepared ? 'text-brand' : 'text-warn'}`}>
                    {item.prepared ? 'Ready to pack' : 'In progress'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
