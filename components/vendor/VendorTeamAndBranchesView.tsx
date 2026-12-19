'use client';

import React, { useState } from 'react';
import { Plus, Shield, UserPlus, Check } from 'lucide-react';
import { useEcosystem } from '@/context/EcosystemContext';
import { ALL_PERMISSIONS } from '@/data/seed';
import { PermissionKey } from '@/types/ecosystem';

export default function VendorTeamAndBranchesView() {
  const {
    state,
    addCustomRole,
    updateRolePermissions,
    addStaffAccount,
    setActiveVendorStaffId,
  } = useEcosystem();

  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRolePerms, setNewRolePerms] = useState<PermissionKey[]>(['view_overview', 'manage_kitchen']);

  const [staffName, setStaffName] = useState('');
  const [staffLoginId, setStaffLoginId] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRoleId, setStaffRoleId] = useState(state.roles[1]?.id ?? 'role_branch_mgr');
  const [staffBranchId, setStaffBranchId] = useState(state.branches[0]?.id ?? 'br_dhanmondi');

  const toggleNewPerm = (p: PermissionKey) => {
    setNewRolePerms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    addCustomRole({
      name: newRoleName.trim(),
      description: newRoleDesc.trim() || 'Owner-defined staff permission profile.',
      permissions: newRolePerms,
    });
    setNewRoleName('');
    setNewRoleDesc('');
  };

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffLoginId.trim()) return;
    addStaffAccount({
      name: staffName.trim(),
      loginId: staffLoginId.trim().toUpperCase(),
      email: staffEmail.trim() || `${staffLoginId.toLowerCase()}@shadkitchen.bd`,
      phone: staffPhone.trim() || '01700-000000',
      roleId: staffRoleId,
      branchId: staffBranchId,
      status: 'active',
    });
    setStaffName('');
    setStaffLoginId('');
    setStaffEmail('');
    setStaffPhone('');
  };

  const toggleExistingRolePerm = (roleId: string, perm: PermissionKey) => {
    const role = state.roles.find((r) => r.id === roleId);
    if (!role || role.isSystem) return;
    const next = role.permissions.includes(perm)
      ? role.permissions.filter((p) => p !== perm)
      : [...role.permissions, perm];
    updateRolePermissions(roleId, next);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-ink-muted mb-1">
          Multi-tenant SaaS · Branches, Login Accounts & Custom RBAC
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
          Branches, Employees & Permissions
        </h1>
      </div>

      {/* Branches grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {state.branches.map((b) => (
          <div key={b.id} className="bg-surface border border-line rounded-xl p-5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-ink">{b.name}</h2>
                <p className="text-xs text-ink-muted">{b.zoneName}</p>
              </div>
              <span
                className={`text-xs font-medium capitalize ${
                  b.status === 'active' ? 'text-brand' : 'text-warn'
                }`}
              >
                {b.status}
              </span>
            </div>
            <p className="text-xs text-ink-secondary">{b.address}</p>
            <div className="pt-2 border-t border-line flex items-center justify-between text-xs text-ink-muted tabular-nums">
              <span>Manager: {b.managerName}</span>
              <span>{b.activeCustomers} cust · {b.ridersCount} riders</span>
            </div>
          </div>
        ))}
      </div>

      {/* Staff Accounts Table + Registration */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">
              Employee Login Accounts ({state.staff.length})
            </h2>
            <span className="text-xs text-ink-muted">Click Switch to preview access</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-subtle text-ink-secondary border-b border-line">
                <tr>
                  <th className="py-2.5 px-5">Staff Member</th>
                  <th className="py-2.5 px-4">Login ID</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Branch</th>
                  <th className="py-2.5 px-5 text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {state.staff.map((s) => {
                  const role = state.roles.find((r) => r.id === s.roleId);
                  const branch = state.branches.find((b) => b.id === s.branchId);
                  const isCurrent = state.activeVendorStaffId === s.id;
                  return (
                    <tr key={s.id} className={isCurrent ? 'bg-brand-soft/50' : 'hover:bg-surface-subtle/50'}>
                      <td className="py-3 px-5">
                        <p className="font-medium text-ink">{s.name}</p>
                        <p className="text-[11px] text-ink-muted">{s.email}</p>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-ink-secondary">
                        {s.loginId}
                      </td>
                      <td className="py-3 px-4 text-ink">{role?.name ?? 'Custom'}</td>
                      <td className="py-3 px-4 text-ink-secondary">{branch?.name ?? 'All'}</td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setActiveVendorStaffId(s.id)}
                          className={`h-7 px-2.5 rounded-md text-[11px] font-medium border whitespace-nowrap ${
                            isCurrent
                              ? 'bg-brand border-brand text-white'
                              : 'border-line bg-surface text-ink hover:bg-surface-subtle'
                          }`}
                        >
                          {isCurrent ? 'Active' : 'Switch'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Register new staff account */}
        <form
          onSubmit={handleCreateStaff}
          className="bg-surface border border-line rounded-xl p-5 space-y-3.5"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-brand" />
            <h2 className="text-sm font-semibold text-ink">Register Employee Account</h2>
          </div>
          <input
            required
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
            placeholder="Full name"
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
          />
          <input
            required
            value={staffLoginId}
            onChange={(e) => setStaffLoginId(e.target.value)}
            placeholder="Login ID (e.g., SHAD-KTC-09)"
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm font-mono"
          />
          <input
            type="email"
            value={staffEmail}
            onChange={(e) => setStaffEmail(e.target.value)}
            placeholder="Work email (optional)"
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
          />
          <input
            value={staffPhone}
            onChange={(e) => setStaffPhone(e.target.value)}
            placeholder="Phone (e.g., 017XX-XXXXXX)"
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
          />
          <select
            value={staffRoleId}
            onChange={(e) => setStaffRoleId(e.target.value)}
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
          >
            {state.roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            value={staffBranchId}
            onChange={(e) => setStaffBranchId(e.target.value)}
            className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
          >
            {state.branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="w-full h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors"
          >
            Create Staff Login
          </button>
        </form>
      </div>

      {/* Custom RBAC Role Matrix & Creator */}
      <div className="bg-surface border border-line rounded-xl p-5 space-y-5">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-brand" />
          <h2 className="text-base font-semibold text-ink">Custom Roles & Permission Matrix</h2>
        </div>

        <div className="overflow-x-auto border border-line rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-subtle border-b border-line text-ink-secondary">
              <tr>
                <th className="py-2.5 px-4 min-w-[200px]">Permission</th>
                {state.roles.map((r) => (
                  <th key={r.id} className="py-2.5 px-3 text-center whitespace-nowrap">
                    {r.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ALL_PERMISSIONS.map((perm) => (
                <tr key={perm.key} className="hover:bg-surface-subtle/40">
                  <td className="py-2.5 px-4 font-medium text-ink">{perm.label}</td>
                  {state.roles.map((r) => {
                    const has = r.permissions.includes(perm.key);
                    return (
                      <td key={r.id} className="py-2 px-3 text-center">
                        <button
                          type="button"
                          disabled={Boolean(r.isSystem)}
                          onClick={() => toggleExistingRolePerm(r.id, perm.key)}
                          aria-label={`${r.name}: ${perm.label}`}
                          className={`w-6 h-6 rounded mx-auto flex items-center justify-center border transition-colors ${
                            has
                              ? 'bg-brand border-brand text-white'
                              : 'border-line-strong bg-surface hover:bg-surface-subtle'
                          } disabled:opacity-65`}
                        >
                          {has && <Check className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Create new custom role */}
        <form
          onSubmit={handleCreateRole}
          className="pt-4 border-t border-line grid grid-cols-1 lg:grid-cols-4 gap-4 items-end"
        >
          <div className="lg:col-span-1">
            <label className="block text-xs text-ink-muted mb-1">New Custom Role Name</label>
            <input
              required
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="e.g., Night Dispatch Lead"
              className="w-full h-10 rounded-lg border border-line bg-canvas px-3 text-sm"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs text-ink-muted mb-1">Quick Permissions</label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_PERMISSIONS.slice(0, 6).map((p) => {
                const selected = newRolePerms.includes(p.key);
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => toggleNewPerm(p.key)}
                    className={`px-2.5 py-1.5 rounded-md border text-[11px] font-medium transition-colors ${
                      selected
                        ? 'bg-brand-soft border-brand-border text-brand'
                        : 'bg-canvas border-line text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {p.label.split(' ')[0]} {p.label.split(' ')[1]}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-ink hover:bg-ink/90 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Role
          </button>
        </form>
      </div>
    </div>
  );
}
