'use client';

import React, { useState } from 'react';
import { Clock, RotateCcw, Globe, LogIn, X } from 'lucide-react';
import { EcosystemProvider, useEcosystem } from '@/context/EcosystemContext';
import { PortalRole } from '@/types/ecosystem';
import { t } from '@/lib/i18n';
import { formatTime12h } from '@/lib/logistics';
import CustomerPortal from './customer/CustomerPortal';
import VendorPortal from './vendor/VendorPortal';
import RiderPortal from './rider/RiderPortal';
import AdminPortal from './admin/AdminPortal';
import ToastStack from './ToastStack';

function AppShell() {
  const {
    state,
    setActiveRole,
    setActiveVendorStaffId,
    toggleLocale,
    setSimulatedTime,
    resetDemoData,
    pushToast,
  } = useEcosystem();

  const [showUtility, setShowUtility] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginId, setLoginId] = useState('SHAD-OWN-01');
  const [loginPassword, setLoginPassword] = useState('••••••••');

  const roles: { id: PortalRole; label: string }[] = [
    { id: 'customer', label: t(state.locale, 'roleCustomer') },
    { id: 'vendor', label: t(state.locale, 'roleVendor') },
    { id: 'rider', label: t(state.locale, 'roleRider') },
    { id: 'admin', label: t(state.locale, 'roleAdmin') },
  ];

  const handleStaffSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = state.staff.find(
      (s) => s.loginId.toUpperCase() === loginId.trim().toUpperCase()
    );
    if (!matched) {
      pushToast('No staff account found for that Login ID (try SHAD-OWN-01 or SHAD-RDR-01)', 'warn');
      return;
    }
    setActiveVendorStaffId(matched.id);
    setActiveRole(matched.roleId === 'role_rider' ? 'rider' : 'vendor');
    setShowLoginModal(false);
    pushToast(`Signed in as ${matched.name} (${matched.loginId})`, 'success');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Clean 3-zone top bar (h-14 = 56px) */}
      <header className="sticky top-0 z-40 h-14 bg-white/95 backdrop-blur-md border-b border-line px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => setActiveRole('customer')}
          className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          TiffinOS
        </button>

        {/* Zone 2: Clean single-line role links on desktop */}
        <nav
          aria-label="Portal role switcher"
          className="hidden md:flex items-center gap-6"
        >
          {roles.map((r) => {
            const active = state.activeRole === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveRole(r.id)}
                className={`h-14 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? 'border-brand text-brand'
                    : 'border-transparent text-ink-secondary hover:text-ink'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single compact primary language toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Toggle English or Bangla language"
            className="h-9 px-3 rounded-lg border border-line bg-surface hover:bg-surface-subtle text-xs font-semibold text-ink inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-ink-muted" />
            <span>{state.locale === 'en' ? 'বাংলা' : 'EN'}</span>
          </button>
        </div>
      </header>

      {/* Compact workspace utility bar (below top bar — mobile role switcher + demo cutoff clock + staff login) */}
      <div className="border-b border-line bg-surface px-4 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Mobile role pills */}
          <div className="flex md:hidden items-center gap-1 overflow-x-auto no-scrollbar">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveRole(r.id)}
                className={`h-8 px-2.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  state.activeRole === r.id
                    ? 'bg-brand text-white'
                    : 'text-ink-secondary bg-surface-subtle'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Desktop subtle ecosystem status note */}
          <p className="hidden md:block text-xs text-ink-muted">
            Dhaka Pilot Ecosystem · Local browser sync enabled · Clock{' '}
            <span className="font-mono tabular-nums text-ink font-medium">
              {formatTime12h(state.simulatedTime)}
            </span>
          </p>

          {/* Compact utility triggers */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => setShowUtility((v) => !v)}
              className="h-7 px-2.5 rounded-md text-[11px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-subtle inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Clock className="w-3 h-3" />
              <span>{t(state.locale, 'demoClock')}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLoginModal(true)}
              className="h-7 px-2.5 rounded-md text-[11px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-subtle inline-flex items-center gap-1 whitespace-nowrap"
            >
              <LogIn className="w-3 h-3" />
              <span>Staff ID</span>
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="h-7 px-2.5 rounded-md text-[11px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-subtle inline-flex items-center gap-1 whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">{t(state.locale, 'resetData')}</span>
            </button>
          </div>
        </div>

        {/* Expandable Cutoff Clock Simulator */}
        {showUtility && (
          <div className="max-w-7xl mx-auto mt-2 pt-2 border-t border-line flex flex-wrap items-center gap-2 text-xs">
            <span className="text-ink-muted mr-1">Simulate Dhaka cutoff time:</span>
            {[
              { value: '08:15', label: '08:15 AM (Both open)' },
              { value: '11:00', label: '11:00 AM (Lunch locked)' },
              { value: '17:30', label: '05:30 PM (Both locked)' },
            ].map((slot) => (
              <button
                key={slot.value}
                type="button"
                onClick={() => {
                  setSimulatedTime(slot.value);
                  setShowUtility(false);
                }}
                className={`h-7 px-2.5 rounded-md border font-mono tabular-nums text-[11px] transition-colors ${
                  state.simulatedTime === slot.value
                    ? 'bg-brand-soft border-brand-border text-brand font-semibold'
                    : 'bg-canvas border-line text-ink-secondary hover:text-ink'
                }`}
              >
                {slot.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Active Portal View */}
      {state.activeRole === 'customer' && <CustomerPortal />}
      {state.activeRole === 'vendor' && <VendorPortal />}
      {state.activeRole === 'rider' && <RiderPortal />}
      {state.activeRole === 'admin' && <AdminPortal />}

      {/* Vendor / Rider Credential Sign-In Modal */}
      {showLoginModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Staff credential sign in"
        >
          <form
            onSubmit={handleStaffSignIn}
            className="w-full max-w-sm bg-surface border border-line rounded-xl p-5 space-y-4 shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-ink">Vendor & Staff Sign-In</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Demo IDs: SHAD-OWN-01, SHAD-MGR-02, SHAD-RDR-01
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                aria-label="Close sign in dialog"
                className="p-1 text-ink-muted hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">
                Staff Login ID
              </label>
              <input
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1">
                Password (demo preview)
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors"
            >
              Access Account
            </button>
          </form>
        </div>
      )}

      <ToastStack />
    </div>
  );
}

export default function TiffinOSApp() {
  return (
    <EcosystemProvider>
      <AppShell />
    </EcosystemProvider>
  );
}
