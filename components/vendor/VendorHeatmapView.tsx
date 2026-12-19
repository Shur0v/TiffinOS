'use client';

import React, { useMemo, useState } from 'react';
import { GitBranch, ShieldCheck } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import DhakaVectorMap from '@/components/DhakaVectorMap';
import { formatBDT } from '@/lib/logistics';

export default function VendorHeatmapView() {
  const { state, addBranchFromZone } = useEcosystem();
  const [selectedZoneId, setSelectedZoneId] = useState<string>('bashundhara');
  const [branchName, setBranchName] = useState('');
  const [managerName, setManagerName] = useState('');

  const sortedZones = useMemo(
    () =>
      [...state.demandZones].sort(
        (a, b) =>
          b.potentialDemand / Math.max(1, b.activeVendors) -
          a.potentialDemand / Math.max(1, a.activeVendors)
      ),
    [state.demandZones]
  );

  const selectedZone =
    state.demandZones.find((z) => z.id === selectedZoneId) ?? sortedZones[0];

  const zoneOpportunityRatio = Math.round(
    selectedZone.potentialDemand / Math.max(1, selectedZone.activeVendors)
  );

  const handlePlanBranch = (e: React.FormEvent) => {
    e.preventDefault();
    addBranchFromZone(
      selectedZone.id,
      branchName.trim() || `${selectedZone.name} Expansion Hub`,
      managerName.trim() || 'To be assigned'
    );
    setBranchName('');
    setManagerName('');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-ink-muted mb-1 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-brand" />
          Regional Demand Intelligence · Aggregated zone data only (no competitor customer data exposed)
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
          Dhaka Demand Heatmap
        </h1>
      </div>

      {/* Map + Selected Zone Expansion Planner */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2">
          <DhakaVectorMap
            mode="heatmap"
            zones={state.demandZones}
            branches={state.branches}
            selectedZoneId={selectedZone.id}
            onSelectZone={(id) => setSelectedZoneId(id)}
          />
        </div>

        <div className="bg-surface border border-line rounded-xl p-5 space-y-5">
          <div>
            <p className="text-xs text-ink-muted">Selected expansion zone</p>
            <h2 className="text-xl font-semibold text-ink mt-0.5">
              {selectedZone.name}{' '}
              <span className="text-sm font-normal text-ink-muted">
                ({selectedZone.nameBn})
              </span>
            </h2>
            <p className="text-xs text-ink-secondary mt-1">
              Top segment: {selectedZone.topCustomerSegment}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-canvas border border-line/70 rounded-lg p-3">
              <p className="text-[11px] text-ink-muted">Potential demand</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-ink mt-0.5">
                {selectedZone.potentialDemand.toLocaleString()}
              </p>
            </div>
            <div className="bg-canvas border border-line/70 rounded-lg p-3">
              <p className="text-[11px] text-ink-muted">Open requests</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-brand mt-0.5">
                {selectedZone.unfulfilledRequests}
              </p>
            </div>
            <div className="bg-canvas border border-line/70 rounded-lg p-3">
              <p className="text-[11px] text-ink-muted">Active vendors</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-ink mt-0.5">
                {selectedZone.activeVendors}
              </p>
            </div>
            <div className="bg-canvas border border-line/70 rounded-lg p-3">
              <p className="text-[11px] text-ink-muted">Demand / vendor</p>
              <p className="font-mono tabular-nums text-lg font-semibold text-ink mt-0.5">
                {zoneOpportunityRatio}
              </p>
            </div>
          </div>

          <p className="text-xs text-ink-secondary tabular-nums">
            Average monthly budget: <strong className="text-ink">{formatBDT(selectedZone.avgBudget)}</strong> · Monthly searches: <strong className="text-ink">{selectedZone.searchVolume.toLocaleString()}</strong>
          </p>

          <form onSubmit={handlePlanBranch} className="pt-4 border-t border-line space-y-3">
            <h3 className="text-sm font-semibold text-ink flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-brand" />
              Plan New Branch in {selectedZone.name}
            </h3>
            <input
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              placeholder={`${selectedZone.name} Kitchen Hub`}
              className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
            />
            <input
              value={managerName}
              onChange={(e) => setManagerName(e.target.value)}
              placeholder="Assigned manager name (optional)"
              className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors"
            >
              Add to Expansion Pipeline
            </button>
          </form>
        </div>
      </div>

      {/* Aggregated comparison table */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">
            Regional Opportunity Ranking (Sorted by Demand per Vendor)
          </h2>
          <span className="text-xs text-ink-muted">Click any row to inspect</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle text-ink-secondary border-b border-line">
              <tr>
                <th className="py-2.5 px-5">Region</th>
                <th className="py-2.5 px-4 text-right">Potential Demand</th>
                <th className="py-2.5 px-4 text-right">Open Requests</th>
                <th className="py-2.5 px-4 text-right">Active Vendors</th>
                <th className="py-2.5 px-4 text-right">Demand / Vendor</th>
                <th className="py-2.5 px-5 text-right">Avg Budget</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sortedZones.map((z) => {
                const ratio = Math.round(z.potentialDemand / Math.max(1, z.activeVendors));
                const isSelected = z.id === selectedZone.id;
                return (
                  <tr
                    key={z.id}
                    onClick={() => setSelectedZoneId(z.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-brand-soft/60' : 'hover:bg-surface-subtle/50'
                    }`}
                  >
                    <td className="py-3 px-5 font-medium text-ink">
                      {z.name}
                      <span className="text-ink-muted font-normal"> · {z.nameBn}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {z.potentialDemand.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-brand font-medium">
                      {z.unfulfilledRequests}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{z.activeVendors}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {ratio}
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums">
                      {formatBDT(z.avgBudget)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live anonymous demand requests submitted from marketplace */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line">
          <h2 className="text-sm font-semibold text-ink">
            Recent Anonymized Demand Requests ({state.demandRequests.length})
          </h2>
        </div>
        <div className="divide-y divide-line">
          {state.demandRequests.map((r) => (
            <div
              key={r.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <p className="font-semibold text-ink">
                  {r.thana} · {r.area}{' '}
                  <span className="font-normal text-ink-muted">
                    ({r.mealsNeeded} · {r.duration})
                  </span>
                </p>
                <p className="text-ink-secondary mt-0.5">{r.note}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono tabular-nums font-semibold text-ink">
                  {formatBDT(r.monthlyBudget)}/mo
                </p>
                <p className="text-[11px] font-mono tabular-nums text-ink-muted">{r.createdAt}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
