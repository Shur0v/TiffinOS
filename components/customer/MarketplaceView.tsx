'use client';

import React, { useMemo, useState } from 'react';
import { MapPin, Star, Send, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import { BANGLADESH_GEOGRAPHY } from '@/data/seed';
import { formatBDT, formatTime12h } from '@/lib/logistics';

export default function MarketplaceView() {
  const { state, assignMealVendor, submitDemandRequest } = useEcosystem();
  const { vendors, primaryCustomer, locale } = state;

  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka Metro');
  const [thana, setThana] = useState('All');
  const [expandedVendorId, setExpandedVendorId] = useState<string | null>(vendors[0]?.id ?? null);

  // Demand request form
  const [reqArea, setReqArea] = useState('');
  const [reqMeals, setReqMeals] = useState<'both' | 'lunch' | 'dinner'>('both');
  const [reqBudget, setReqBudget] = useState(7200);
  const [reqTime, setReqTime] = useState('1:00 PM / 8:00 PM');
  const [reqDuration, setReqDuration] = useState('6 months');
  const [reqNote, setReqNote] = useState('');
  const [reqZoneId, setReqZoneId] = useState('bashundhara');

  const divNode = BANGLADESH_GEOGRAPHY.find((g) => g.division === division) ?? BANGLADESH_GEOGRAPHY[0];
  const distNode = divNode.districts.find((d) => d.name === district) ?? divNode.districts[0];

  const matchedVendors = useMemo(() => {
    const activeDiv = BANGLADESH_GEOGRAPHY.find((g) => g.division === division) ?? BANGLADESH_GEOGRAPHY[0];
    const activeDist = activeDiv.districts.find((d) => d.name === district) ?? activeDiv.districts[0];
    return vendors.filter((v) => {
      if (v.status === 'suspended') return false;
      if (v.division !== division) return false;
      if (thana !== 'All') {
        const thanaObj = activeDist.thanas.find((t) => t.name === thana);
        const zoneKey = thanaObj?.zoneId ?? thana.toLowerCase();
        return v.zonesServed.includes(zoneKey);
      }
      return true;
    });
  }, [vendors, division, district, thana]);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedZone = state.demandZones.find((z) => z.id === reqZoneId);
    submitDemandRequest({
      customerName: primaryCustomer.name,
      division,
      district,
      thana: matchedZone?.thana ?? (thana === 'All' ? 'Bashundhara' : thana),
      zoneId: reqZoneId,
      area: reqArea.trim() || matchedZone?.name || 'Central block',
      mealsNeeded: reqMeals,
      monthlyBudget: Number(reqBudget) || 7000,
      preferredTime: reqTime,
      duration: reqDuration,
      note: reqNote.trim() || 'Looking for hygienic recurring meals.',
    });
    setReqArea('');
    setReqNote('');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-ink-muted mb-1">
          Bangladesh · Division → District → Thana/Zone → Area
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
          Regional Catering Marketplace
        </h1>
      </div>

      {/* Hierarchical location filter bar */}
      <div className="bg-surface border border-line rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-ink-muted mb-1">Division</label>
          <select
            value={division}
            onChange={(e) => {
              const nextDiv = BANGLADESH_GEOGRAPHY.find((g) => g.division === e.target.value);
              setDivision(e.target.value);
              setDistrict(nextDiv?.districts[0]?.name ?? '');
              setThana('All');
            }}
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm cursor-pointer"
          >
            {BANGLADESH_GEOGRAPHY.map((g) => (
              <option key={g.division} value={g.division}>
                {g.division}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-ink-muted mb-1">District / City</label>
          <select
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setThana('All');
            }}
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm cursor-pointer"
          >
            {divNode.districts.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-ink-muted mb-1">Upazila / Thana / Zone</label>
          <select
            value={thana}
            onChange={(e) => {
              setThana(e.target.value);
              const tObj = distNode.thanas.find((item) => item.name === e.target.value);
              if (tObj?.zoneId) setReqZoneId(tObj.zoneId);
            }}
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm cursor-pointer"
          >
            <option value="All">All zones in {district}</option>
            {distNode.thanas.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main split: Marketplace list + Demand Request form */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-4">
          {matchedVendors.length === 0 ? (
            <div className="bg-surface border border-line rounded-xl p-8 text-center">
              <MapPin className="w-6 h-6 text-ink-muted mx-auto mb-2" />
              <h3 className="text-base font-semibold text-ink">
                No verified providers covering {thana === 'All' ? division : thana} yet
              </h3>
              <p className="text-sm text-ink-secondary mt-1 max-w-md mx-auto">
                Submit a Catering Demand Request on the right—local catering businesses monitor aggregated regional demand to open new branches.
              </p>
            </div>
          ) : (
            matchedVendors.map((v) => {
              const isExpanded = expandedVendorId === v.id;
              const isLunchSub = primaryCustomer.lunchVendorId === v.id;
              const isDinnerSub = primaryCustomer.dinnerVendorId === v.id;
              return (
                <div
                  key={v.id}
                  className="bg-surface border border-line rounded-xl overflow-hidden"
                >
                  <div className="p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-semibold text-ink">
                            {locale === 'bn' ? v.nameBn : v.name}
                          </h2>
                          {v.verified && (
                            <span
                              className="inline-flex items-center gap-1 text-xs text-brand font-medium"
                              title="Verified catering business"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Verified
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-secondary mt-1">{v.tagline}</p>
                        <p className="text-xs text-ink-muted mt-1.5 flex flex-wrap items-center gap-x-2">
                          <span className="inline-flex items-center gap-1 text-ink font-medium tabular-nums">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {v.rating} ({v.reviewCount})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{v.activeCustomers} subscribers</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Cutoffs {formatTime12h(v.lunchCutoff)} / {formatTime12h(v.dinnerCutoff)}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => assignMealVendor('lunch', v.id)}
                          className={`h-9 px-3 rounded-lg text-xs font-medium border whitespace-nowrap transition-colors ${
                            isLunchSub
                              ? 'bg-brand border-brand text-white'
                              : 'border-line bg-surface text-ink hover:bg-surface-subtle'
                          }`}
                        >
                          {isLunchSub ? 'Lunch Active' : 'Use for Lunch'}
                        </button>
                        <button
                          type="button"
                          onClick={() => assignMealVendor('dinner', v.id)}
                          className={`h-9 px-3 rounded-lg text-xs font-medium border whitespace-nowrap transition-colors ${
                            isDinnerSub
                              ? 'bg-brand border-brand text-white'
                              : 'border-line bg-surface text-ink hover:bg-surface-subtle'
                          }`}
                        >
                          {isDinnerSub ? 'Dinner Active' : 'Use for Dinner'}
                        </button>
                      </div>
                    </div>

                    {/* Packages strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
                      {v.packages.map((pkg) => (
                        <div
                          key={pkg.id}
                          className="rounded-lg bg-canvas p-3 border border-line/70"
                        >
                          <p className="text-xs font-semibold text-ink">{pkg.name}</p>
                          <p className="text-[11px] text-ink-muted mt-0.5">{pkg.dietary}</p>
                          <p className="font-mono tabular-nums text-xs font-semibold text-brand mt-1.5">
                            L {formatBDT(pkg.lunchPrice)} · D {formatBDT(pkg.dinnerPrice)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedVendorId(isExpanded ? null : v.id)}
                      className="text-xs font-medium text-ink-secondary hover:text-ink inline-flex items-center gap-1 pt-1"
                    >
                      {isExpanded ? 'Hide weekly menu' : 'Preview weekly menu'}
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-line overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-surface-subtle text-ink-secondary border-b border-line">
                          <tr>
                            <th className="py-2.5 px-4 w-16">Day</th>
                            <th className="py-2.5 px-4">Lunch Menu</th>
                            <th className="py-2.5 px-4">Dinner Menu</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {v.weeklyMenu.map((m) => (
                            <tr key={m.day}>
                              <td className="py-2.5 px-4 font-semibold text-ink">
                                {locale === 'bn' ? m.dayBn : m.day}
                              </td>
                              <td className="py-2.5 px-4 text-ink-secondary">{m.lunch}</td>
                              <td className="py-2.5 px-4 text-ink-secondary">{m.dinner}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Catering Demand Request Panel (feeds Vendor Demand Heatmap live!) */}
        <form
          onSubmit={handleRequestSubmit}
          className="bg-surface border border-line rounded-xl p-5 space-y-4 sticky top-20"
        >
          <div>
            <h2 className="text-base font-semibold text-ink">
              Submit Catering Demand Request
            </h2>
            <p className="text-xs text-ink-secondary mt-1">
              Can&apos;t find coverage in your area? Log your need here—your request immediately increases the aggregated demand count on the Vendor Heatmap.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">
              Target Dhaka Zone
            </label>
            <select
              value={reqZoneId}
              onChange={(e) => setReqZoneId(e.target.value)}
              className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
            >
              {state.demandZones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} ({z.unfulfilledRequests} open requests)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">
              Specific Area / Block
            </label>
            <input
              required
              value={reqArea}
              onChange={(e) => setReqArea(e.target.value)}
              placeholder="e.g., Block G, Aftabnagar Gate 2"
              className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">
                Meals Needed
              </label>
              <select
                value={reqMeals}
                onChange={(e) => setReqMeals(e.target.value as 'both' | 'lunch' | 'dinner')}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              >
                <option value="both">Lunch & Dinner</option>
                <option value="lunch">Lunch Only</option>
                <option value="dinner">Dinner Only</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">
                Budget (৳ / mo)
              </label>
              <input
                type="number"
                min={2000}
                step={200}
                value={reqBudget}
                onChange={(e) => setReqBudget(Number(e.target.value))}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">
                Preferred Window
              </label>
              <input
                value={reqTime}
                onChange={(e) => setReqTime(e.target.value)}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">
                Duration
              </label>
              <select
                value={reqDuration}
                onChange={(e) => setReqDuration(e.target.value)}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              >
                <option>1 month</option>
                <option>3 months</option>
                <option>6 months</option>
                <option>1 year+</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">
              Dietary / Delivery Notes
            </label>
            <textarea
              rows={2}
              value={reqNote}
              onChange={(e) => setReqNote(e.target.value)}
              placeholder="e.g., Less oil, office reception drop-off..."
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Send className="w-4 h-4" />
            Submit Demand Request
          </button>
          <p className="text-[11px] text-ink-muted text-center">
            Privacy safe: only anonymous zone demand totals are shown to vendors.
          </p>
        </form>
      </div>
    </div>
  );
}
