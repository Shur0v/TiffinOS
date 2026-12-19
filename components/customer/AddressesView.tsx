'use client';

import React, { useState } from 'react';
import { MapPin, Plus, Trash2, Building2, Home, Cross, BedDouble } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import { SavedAddress } from '@/types/ecosystem';

const TYPE_META = {
  office: { label: 'Office', Icon: Building2 },
  home: { label: 'Home', Icon: Home },
  hospital: { label: 'Hospital', Icon: Cross },
  hostel: { label: 'Hostel', Icon: BedDouble },
};

export default function AddressesView() {
  const {
    state,
    assignMealAddress,
    assignMealVendor,
    addSavedAddress,
    deleteSavedAddress,
  } = useEcosystem();

  const { addresses, primaryCustomer, vendors, demandZones } = state;

  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState('');
  const [type, setType] = useState<SavedAddress['type']>('office');
  const [zoneId, setZoneId] = useState('banani');
  const [area, setArea] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [landmark, setLandmark] = useState('');

  const activeVendors = vendors.filter((v) => v.status !== 'suspended');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !streetAddress.trim()) return;
    const z = demandZones.find((d) => d.id === zoneId) ?? demandZones[0];
    addSavedAddress({
      label: label.trim(),
      type,
      zoneId: z.id,
      zoneName: z.name,
      area: area.trim() || z.name,
      streetAddress: streetAddress.trim(),
      landmark: landmark.trim() || 'Main gate',
      x: Math.max(12, Math.min(88, z.x + (Math.random() * 6 - 3))),
      y: Math.max(12, Math.min(88, z.y + (Math.random() * 6 - 3))),
    });
    setLabel('');
    setArea('');
    setStreetAddress('');
    setLandmark('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-ink-muted mb-1">
            Flexible routing · Split Lunch & Dinner independently
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            Addresses & Meal Routing
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="h-10 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Address
        </button>
      </div>

      {/* Independent Lunch & Dinner assignments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(['lunch', 'dinner'] as const).map((meal) => {
          const selectedAddrId =
            meal === 'lunch' ? primaryCustomer.lunchAddressId : primaryCustomer.dinnerAddressId;
          const selectedVendorId =
            meal === 'lunch' ? primaryCustomer.lunchVendorId : primaryCustomer.dinnerVendorId;

          return (
            <div key={meal} className="bg-surface border border-line rounded-xl p-5 space-y-4">
              <div>
                <h2 className="text-base font-semibold text-ink capitalize">
                  {meal} Assignment
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Choose any saved destination and catering provider separately for {meal}.
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                  Delivery Address
                </label>
                <select
                  value={selectedAddrId}
                  onChange={(e) => assignMealAddress(meal, e.target.value)}
                  className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm text-ink cursor-pointer"
                >
                  {addresses.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label} — {a.zoneName} ({TYPE_META[a.type].label})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                  Catering Provider
                </label>
                <select
                  value={selectedVendorId}
                  onChange={(e) => assignMealVendor(meal, e.target.value)}
                  className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm text-ink cursor-pointer"
                >
                  {activeVendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} · {v.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add address form */}
      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-surface border border-brand-border rounded-xl p-5 space-y-4"
        >
          <h3 className="text-sm font-semibold text-ink">New Saved Delivery Location</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-ink-muted mb-1">Location Label</label>
              <input
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Gulshan Client Office"
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-ink-muted mb-1">Location Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as SavedAddress['type'])}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              >
                <option value="office">Office</option>
                <option value="home">Home</option>
                <option value="hospital">Hospital</option>
                <option value="hostel">Hostel</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-ink-muted mb-1">Dhaka Zone</label>
              <select
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value)}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              >
                {demandZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-ink-muted mb-1">Area / Block</label>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Road 11 / Block C"
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-ink-muted mb-1">Full Street Address</label>
              <input
                required
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="House, floor, road number"
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs text-ink-muted mb-1">Landmark (Optional)</label>
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Opposite mosque, reception gate, etc."
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="h-10 px-4 rounded-lg border border-line text-sm text-ink-secondary hover:bg-surface-subtle"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      {/* Saved addresses list */}
      <div className="bg-surface border border-line rounded-xl divide-y divide-line overflow-hidden">
        {addresses.map((addr) => {
          const { Icon, label: typeLabel } = TYPE_META[addr.type];
          const isLunch = primaryCustomer.lunchAddressId === addr.id;
          const isDinner = primaryCustomer.dinnerAddressId === addr.id;
          return (
            <div
              key={addr.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-surface-subtle flex items-center justify-center shrink-0 text-ink-secondary">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-sm">
                    <span className="font-semibold text-ink">{addr.label}</span>
                    <span className="text-ink-muted">· {typeLabel}</span>
                    {isLunch && <span className="text-brand font-medium text-xs">· Default Lunch</span>}
                    {isDinner && <span className="text-brand font-medium text-xs">· Default Dinner</span>}
                  </div>
                  <p className="text-xs text-ink-secondary mt-0.5">{addr.streetAddress}</p>
                  <p className="text-xs text-ink-muted mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {addr.area}, {addr.zoneName} · {addr.landmark}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => assignMealAddress('lunch', addr.id)}
                  className="h-9 px-3 rounded-lg border border-line text-xs font-medium text-ink-secondary hover:bg-surface-subtle whitespace-nowrap"
                >
                  Set Lunch
                </button>
                <button
                  type="button"
                  onClick={() => assignMealAddress('dinner', addr.id)}
                  className="h-9 px-3 rounded-lg border border-line text-xs font-medium text-ink-secondary hover:bg-surface-subtle whitespace-nowrap"
                >
                  Set Dinner
                </button>
                <button
                  type="button"
                  onClick={() => deleteSavedAddress(addr.id)}
                  aria-label={`Delete ${addr.label}`}
                  className="h-9 w-9 rounded-lg border border-line flex items-center justify-center text-ink-muted hover:text-danger hover:border-red-200 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
