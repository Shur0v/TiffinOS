'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  Branch,
  ComplaintItem,
  CustomerType,
  CustomRole,
  DemandRequest,
  Locale,
  MealType,
  PortalRole,
  SaasTier,
  SavedAddress,
  StaffAccount,
  TiffinOSState,
} from '@/types/ecosystem';
import {
  CUSTOMER_TYPE_PRESETS,
  SAAS_PLANS,
  TODAY_DEMO_DATE,
  createInitialSeedState,
} from '@/data/seed';
import {
  formatTime12h,
  getMonthDays,
  isMealLocked,
  optimizeStopsNearestNeighbor,
} from '@/lib/logistics';

const STORAGE_KEY = 'tiffinos_ecosystem_state_v1';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warn';
}

interface EcosystemContextValue {
  state: TiffinOSState;
  hydrated: boolean;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  // Global controls
  setActiveRole: (role: PortalRole) => void;
  setActiveVendorStaffId: (staffId: string) => void;
  toggleLocale: () => void;
  setSimulatedTime: (hhmm: string) => void;
  setSelectedMonth: (ym: string) => void;
  resetDemoData: () => void;
  // Customer actions
  toggleMealDay: (date: string, meal: MealType) => void;
  updateGuestMeal: (date: string, meal: MealType, delta: number) => void;
  pauseDateRange: (fromDate: string, toDate: string) => void;
  setCustomerTypePreset: (type: CustomerType) => void;
  assignMealAddress: (meal: MealType, addressId: string) => void;
  assignMealVendor: (meal: MealType, vendorId: string) => void;
  addSavedAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  deleteSavedAddress: (id: string) => void;
  submitExceptionRequest: (
    date: string,
    meal: MealType,
    requestedAction: 'skip' | 'add',
    reason: string
  ) => void;
  submitDemandRequest: (
    req: Omit<DemandRequest, 'id' | 'createdAt' | 'status'>
  ) => void;
  submitComplaint: (
    vendorName: string,
    category: ComplaintItem['category'],
    summary: string
  ) => void;
  // Vendor actions
  updateVendorCutoffs: (lunchCutoff: string, dinnerCutoff: string) => void;
  reviewException: (exceptionId: string, decision: 'approved' | 'rejected') => void;
  toggleKitchenItem: (itemId: string) => void;
  runRouteOptimization: (shift: MealType) => void;
  assignStopRider: (stopId: string, riderId: string) => void;
  addBranchFromZone: (zoneId: string, branchName: string, managerName: string) => void;
  addCustomRole: (role: Omit<CustomRole, 'id'>) => void;
  updateRolePermissions: (roleId: string, permissions: CustomRole['permissions']) => void;
  addStaffAccount: (staff: Omit<StaffAccount, 'id' | 'lastActive'>) => void;
  updateVendorPlan: (tier: SaasTier) => void;
  // Rider actions
  toggleRiderOfflineMode: () => void;
  syncOfflineQueue: () => void;
  updateStopStatus: (
    stopId: string,
    status: 'in_transit' | 'delivered' | 'unavailable',
    otpAttempt?: string
  ) => { ok: boolean; error?: string };
  // Admin actions
  setVendorStatus: (
    vendorId: string,
    status: 'active' | 'pending' | 'suspended',
    verified: boolean
  ) => void;
  updateComplaintStatus: (
    complaintId: string,
    status: ComplaintItem['status']
  ) => void;
}

const EcosystemContext = createContext<EcosystemContextValue | null>(null);

function makeId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function nowLabel(): string {
  const d = new Date();
  return `${TODAY_DEMO_DATE} ${d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function EcosystemProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TiffinOSState>(() => createInitialSeedState());
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = makeId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  // Hydrate from localStorage on mount (deferred to avoid sync setState inside effect)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<TiffinOSState>;
          if (parsed && parsed.schedule && parsed.vendors) {
            setState((prev) => ({ ...prev, ...parsed }));
          }
        }
      } catch {
        // Corrupt cache ignored gracefully
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist to localStorage on state mutations after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota fallback silently ignored
    }
  }, [state, hydrated]);

  const setActiveRole = useCallback((role: PortalRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const setActiveVendorStaffId = useCallback((staffId: string) => {
    setState((prev) => ({ ...prev, activeVendorStaffId: staffId }));
    pushToast('Switched staff account context', 'info');
  }, [pushToast]);

  const toggleLocale = useCallback(() => {
    setState((prev) => ({ ...prev, locale: prev.locale === 'en' ? 'bn' : 'en' }));
  }, []);

  const setSimulatedTime = useCallback(
    (hhmm: string) => {
      setState((prev) => ({ ...prev, simulatedTime: hhmm }));
      pushToast(`Demo clock set to ${formatTime12h(hhmm)}`, 'info');
    },
    [pushToast]
  );

  const setSelectedMonth = useCallback((ym: string) => {
    setState((prev) => ({ ...prev, selectedMonth: ym }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSeedState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast('Demo ecosystem reset to default Dhaka dataset', 'info');
  }, [pushToast]);

  const toggleMealDay = useCallback(
    (date: string, meal: MealType) => {
      setState((prev) => {
        const activeVendor = prev.vendors.find(
          (v) => v.id === (meal === 'lunch' ? prev.primaryCustomer.lunchVendorId : prev.primaryCustomer.dinnerVendorId)
        ) ?? prev.vendors[0];

        if (
          isMealLocked(
            date,
            prev.selectedShiftDate,
            meal,
            prev.simulatedTime,
            activeVendor.lunchCutoff,
            activeVendor.dinnerCutoff
          )
        ) {
          pushToast(
            `${meal === 'lunch' ? 'Lunch' : 'Dinner'} cutoff passed (${formatTime12h(
              meal === 'lunch' ? activeVendor.lunchCutoff : activeVendor.dinnerCutoff
            )}). Use Request Exception.`,
            'warn'
          );
          return prev;
        }

        const existing = prev.schedule[date] ?? {
          date,
          lunch: true,
          dinner: true,
          lunchAddressId: prev.primaryCustomer.lunchAddressId,
          dinnerAddressId: prev.primaryCustomer.dinnerAddressId,
          guestLunch: 0,
          guestDinner: 0,
        };

        const prevVal = existing[meal];
        const nextVal = !prevVal;
        const nextSchedule = {
          ...prev.schedule,
          [date]: { ...existing, [meal]: nextVal },
        };

        // Sync today's primary customer flag & stop list for live Vendor/Rider visibility
        const isToday = date === prev.selectedShiftDate;
        const nextCustomers = isToday
          ? prev.customers.map((c) =>
              c.id === prev.primaryCustomer.id
                ? {
                    ...c,
                    todayLunch: meal === 'lunch' ? nextVal : c.todayLunch,
                    todayDinner: meal === 'dinner' ? nextVal : c.todayDinner,
                  }
                : c
            )
          : prev.customers;

        const mealUnit =
          meal === 'lunch'
            ? prev.primaryCustomer.lunchPrice
            : prev.primaryCustomer.dinnerPrice;
        const creditDelta = nextVal ? -mealUnit : mealUnit;

        return {
          ...prev,
          schedule: nextSchedule,
          customers: nextCustomers,
          primaryCustomer: {
            ...prev.primaryCustomer,
            creditBalance: Math.max(0, prev.primaryCustomer.creditBalance + creditDelta),
          },
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: prev.primaryCustomer.name,
              actorRole: 'customer',
              action: nextVal ? 'Meal resumed' : 'Meal skipped before cutoff',
              target: `${date} · ${meal === 'lunch' ? 'Lunch' : 'Dinner'}`,
              previousValue: prevVal ? 'Scheduled' : 'Skipped',
              newValue: nextVal ? 'Scheduled' : `Skipped (৳${mealUnit} credit)`,
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    [pushToast]
  );

  const updateGuestMeal = useCallback(
    (date: string, meal: MealType, delta: number) => {
      setState((prev) => {
        const existing = prev.schedule[date] ?? {
          date,
          lunch: true,
          dinner: true,
          lunchAddressId: prev.primaryCustomer.lunchAddressId,
          dinnerAddressId: prev.primaryCustomer.dinnerAddressId,
          guestLunch: 0,
          guestDinner: 0,
        };
        const field = meal === 'lunch' ? 'guestLunch' : 'guestDinner';
        const nextCount = Math.max(0, Math.min(10, existing[field] + delta));
        if (nextCount === existing[field]) return prev;

        return {
          ...prev,
          schedule: {
            ...prev.schedule,
            [date]: { ...existing, [field]: nextCount },
          },
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: prev.primaryCustomer.name,
              actorRole: 'customer',
              action: 'Guest meal updated',
              target: `${date} · ${meal === 'lunch' ? 'Lunch' : 'Dinner'}`,
              previousValue: `${existing[field]} guest`,
              newValue: `${nextCount} guest`,
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    []
  );

  const pauseDateRange = useCallback(
    (fromDate: string, toDate: string) => {
      setState((prev) => {
        if (!fromDate || !toDate || fromDate > toDate) {
          pushToast('Please pick a valid start and end date range', 'warn');
          return prev;
        }
        const monthDays = getMonthDays(prev.selectedMonth);
        const nextSchedule = { ...prev.schedule };
        let count = 0;
        for (const d of monthDays) {
          if (d.date >= fromDate && d.date <= toDate && d.date > prev.selectedShiftDate) {
            const existing = nextSchedule[d.date] ?? {
              date: d.date,
              lunch: true,
              dinner: true,
              lunchAddressId: prev.primaryCustomer.lunchAddressId,
              dinnerAddressId: prev.primaryCustomer.dinnerAddressId,
              guestLunch: 0,
              guestDinner: 0,
            };
            nextSchedule[d.date] = { ...existing, lunch: false, dinner: false };
            count++;
          }
        }
        if (count === 0) {
          pushToast('Select future dates inside the active month to pause', 'warn');
          return prev;
        }
        pushToast(`Paused ${count} day(s) for vacation`, 'success');
        return {
          ...prev,
          schedule: nextSchedule,
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: prev.primaryCustomer.name,
              actorRole: 'customer',
              action: 'Vacation pause applied',
              target: `${fromDate} → ${toDate}`,
              previousValue: 'Scheduled',
              newValue: `Paused (${count} days)`,
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    [pushToast]
  );

  const setCustomerTypePreset = useCallback(
    (type: CustomerType) => {
      const preset = CUSTOMER_TYPE_PRESETS[type];
      setState((prev) => {
        const monthDays = getMonthDays(prev.selectedMonth);
        const nextSchedule = { ...prev.schedule };
        for (const d of monthDays) {
          if (d.date > prev.selectedShiftDate) {
            const existing = nextSchedule[d.date] ?? {
              date: d.date,
              lunch: true,
              dinner: true,
              lunchAddressId: prev.primaryCustomer.lunchAddressId,
              dinnerAddressId: prev.primaryCustomer.dinnerAddressId,
              guestLunch: 0,
              guestDinner: 0,
            };
            nextSchedule[d.date] = {
              ...existing,
              lunch: preset.lunchDefault,
              dinner: preset.dinnerDefault,
            };
          }
        }
        return {
          ...prev,
          primaryCustomer: { ...prev.primaryCustomer, type },
          schedule: nextSchedule,
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: prev.primaryCustomer.name,
              actorRole: 'customer',
              action: 'Customer profile preset applied',
              target: 'Upcoming month schedule',
              previousValue: CUSTOMER_TYPE_PRESETS[prev.primaryCustomer.type].label,
              newValue: preset.label,
            },
            ...prev.auditLogs,
          ],
        };
      });
      pushToast(`Applied ${preset.label} schedule preset`, 'success');
    },
    [pushToast]
  );

  const assignMealAddress = useCallback(
    (meal: MealType, addressId: string) => {
      setState((prev) => {
        const addr = prev.addresses.find((a) => a.id === addressId);
        if (!addr) return prev;
        return {
          ...prev,
          primaryCustomer: {
            ...prev.primaryCustomer,
            lunchAddressId:
              meal === 'lunch' ? addressId : prev.primaryCustomer.lunchAddressId,
            dinnerAddressId:
              meal === 'dinner' ? addressId : prev.primaryCustomer.dinnerAddressId,
          },
          deliveryStops: prev.deliveryStops.map((s) =>
            s.isPrimaryCustomer && s.shift === meal
              ? {
                  ...s,
                  zoneId: addr.zoneId,
                  zoneName: addr.zoneName,
                  area: addr.area,
                  address: addr.streetAddress,
                  x: addr.x,
                  y: addr.y,
                }
              : s
          ),
        };
      });
      pushToast(`Updated ${meal} delivery address`, 'success');
    },
    [pushToast]
  );

  const assignMealVendor = useCallback(
    (meal: MealType, vendorId: string) => {
      setState((prev) => {
        const vendor = prev.vendors.find((v) => v.id === vendorId);
        if (!vendor) return prev;
        const pkg = vendor.packages[0];
        return {
          ...prev,
          primaryCustomer: {
            ...prev.primaryCustomer,
            lunchVendorId:
              meal === 'lunch' ? vendorId : prev.primaryCustomer.lunchVendorId,
            dinnerVendorId:
              meal === 'dinner' ? vendorId : prev.primaryCustomer.dinnerVendorId,
            lunchPrice:
              meal === 'lunch' && pkg ? pkg.lunchPrice : prev.primaryCustomer.lunchPrice,
            dinnerPrice:
              meal === 'dinner' && pkg ? pkg.dinnerPrice : prev.primaryCustomer.dinnerPrice,
          },
        };
      });
      pushToast(`Subscribed ${meal} provider updated`, 'success');
    },
    [pushToast]
  );

  const addSavedAddress = useCallback(
    (addr: Omit<SavedAddress, 'id'>) => {
      setState((prev) => ({
        ...prev,
        addresses: [...prev.addresses, { ...addr, id: makeId('addr') }],
      }));
      pushToast(`Saved address "${addr.label}"`, 'success');
    },
    [pushToast]
  );

  const deleteSavedAddress = useCallback(
    (id: string) => {
      setState((prev) => {
        if (prev.addresses.length <= 1) {
          pushToast('Keep at least one saved address', 'warn');
          return prev;
        }
        return {
          ...prev,
          addresses: prev.addresses.filter((a) => a.id !== id),
        };
      });
    },
    [pushToast]
  );

  const submitExceptionRequest = useCallback(
    (date: string, meal: MealType, requestedAction: 'skip' | 'add', reason: string) => {
      setState((prev) => ({
        ...prev,
        exceptions: [
          {
            id: makeId('exc'),
            customerId: prev.primaryCustomer.id,
            customerName: prev.primaryCustomer.name,
            date,
            meal,
            requestedAction,
            reason,
            status: 'pending',
            createdAt: formatTime12h(prev.simulatedTime),
          },
          ...prev.exceptions,
        ],
        auditLogs: [
          {
            id: makeId('log'),
            timestamp: nowLabel(),
            actor: prev.primaryCustomer.name,
            actorRole: 'customer',
            action: 'Post-cutoff exception requested',
            target: `${date} · ${meal === 'lunch' ? 'Lunch' : 'Dinner'}`,
            previousValue: 'Locked',
            newValue: `Pending (${requestedAction})`,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast('Emergency exception sent to vendor queue', 'success');
    },
    [pushToast]
  );

  const submitDemandRequest = useCallback(
    (req: Omit<DemandRequest, 'id' | 'createdAt' | 'status'>) => {
      setState((prev) => {
        const newReq: DemandRequest = {
          ...req,
          id: makeId('req'),
          createdAt: TODAY_DEMO_DATE,
          status: 'open',
        };
        const nextZones = prev.demandZones.map((z) =>
          z.id === req.zoneId
            ? {
                ...z,
                unfulfilledRequests: z.unfulfilledRequests + 1,
                potentialDemand: z.potentialDemand + 1,
                searchVolume: z.searchVolume + 3,
              }
            : z
        );
        return {
          ...prev,
          demandRequests: [newReq, ...prev.demandRequests],
          demandZones: nextZones,
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: prev.primaryCustomer.name,
              actorRole: 'customer',
              action: 'Regional demand request submitted',
              target: `${req.thana} · ${req.area}`,
              previousValue: 'Uncovered demand',
              newValue: `Logged (৳${req.monthlyBudget}/mo)`,
            },
            ...prev.auditLogs,
          ],
        };
      });
      pushToast('Demand request logged — Vendor heatmap updated live!', 'success');
    },
    [pushToast]
  );

  const submitComplaint = useCallback(
    (vendorName: string, category: ComplaintItem['category'], summary: string) => {
      setState((prev) => ({
        ...prev,
        complaints: [
          {
            id: makeId('cmp'),
            customerName: prev.primaryCustomer.name,
            vendorName,
            category,
            summary,
            status: 'open',
            createdAt: TODAY_DEMO_DATE,
          },
          ...prev.complaints,
        ],
      }));
      pushToast('Support issue submitted for review', 'success');
    },
    [pushToast]
  );

  const updateVendorCutoffs = useCallback(
    (lunchCutoff: string, dinnerCutoff: string) => {
      setState((prev) => {
        const activeVendor = prev.vendors.find((v) => v.id === prev.activeVendorId);
        if (!activeVendor) return prev;
        return {
          ...prev,
          vendors: prev.vendors.map((v) =>
            v.id === prev.activeVendorId ? { ...v, lunchCutoff, dinnerCutoff } : v
          ),
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: 'Mahmudul Hasan',
              actorRole: 'vendor',
              action: 'Cutoff deadlines updated',
              target: activeVendor.name,
              previousValue: `${formatTime12h(activeVendor.lunchCutoff)} / ${formatTime12h(activeVendor.dinnerCutoff)}`,
              newValue: `${formatTime12h(lunchCutoff)} / ${formatTime12h(dinnerCutoff)}`,
            },
            ...prev.auditLogs,
          ],
        };
      });
      pushToast('Cutoff times updated across customer calendars', 'success');
    },
    [pushToast]
  );

  const reviewException = useCallback(
    (exceptionId: string, decision: 'approved' | 'rejected') => {
      setState((prev) => {
        const exc = prev.exceptions.find((e) => e.id === exceptionId);
        if (!exc) return prev;

        const nextSchedule = { ...prev.schedule };
        if (decision === 'approved' && exc.customerId === prev.primaryCustomer.id) {
          const day = nextSchedule[exc.date];
          if (day) {
            nextSchedule[exc.date] = {
              ...day,
              [exc.meal]: exc.requestedAction === 'add',
              lunchLockedByException: exc.meal === 'lunch' ? true : day.lunchLockedByException,
              dinnerLockedByException: exc.meal === 'dinner' ? true : day.dinnerLockedByException,
            };
          }
        }

        return {
          ...prev,
          schedule: nextSchedule,
          exceptions: prev.exceptions.map((e) =>
            e.id === exceptionId ? { ...e, status: decision } : e
          ),
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: 'Mahmudul Hasan',
              actorRole: 'vendor',
              action: `Exception ${decision}`,
              target: `${exc.customerName} · ${exc.date} ${exc.meal}`,
              previousValue: 'Pending',
              newValue: decision === 'approved' ? 'Approved' : 'Rejected',
            },
            ...prev.auditLogs,
          ],
        };
      });
      pushToast(`Exception request ${decision}`, decision === 'approved' ? 'success' : 'info');
    },
    [pushToast]
  );

  const toggleKitchenItem = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      kitchenItems: prev.kitchenItems.map((k) =>
        k.id === itemId ? { ...k, prepared: !k.prepared } : k
      ),
    }));
  }, []);

  const runRouteOptimization = useCallback(
    (shift: MealType) => {
      setState((prev) => {
        const depot =
          prev.branches.find((b) => b.id === 'br_dhanmondi') ?? prev.branches[0];
        const shiftStops = prev.deliveryStops.filter((s) => s.shift === shift);
        const otherStops = prev.deliveryStops.filter((s) => s.shift !== shift);
        const result = optimizeStopsNearestNeighbor(depot, shiftStops);
        const stamp = formatTime12h(prev.simulatedTime);
        pushToast(
          `Optimized ${shift} route: saved ${result.savedKm} km (${result.savedPercent}%)`,
          'success'
        );
        return {
          ...prev,
          deliveryStops: [...result.ordered, ...otherStops],
          routeOptimizedAt: {
            ...prev.routeOptimizedAt,
            [shift]: stamp,
          },
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: 'Mahmudul Hasan',
              actorRole: 'vendor',
              action: 'Shortest route generated',
              target: `${shift === 'lunch' ? 'Lunch' : 'Dinner'} · ${shiftStops.length} stops`,
              previousValue: `${result.naiveKm} km`,
              newValue: `${result.optimizedKm} km (-${result.savedPercent}%)`,
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    [pushToast]
  );

  const assignStopRider = useCallback(
    (stopId: string, riderId: string) => {
      setState((prev) => ({
        ...prev,
        deliveryStops: prev.deliveryStops.map((s) =>
          s.id === stopId ? { ...s, assignedRiderId: riderId } : s
        ),
      }));
      pushToast('Delivery stop reassigned', 'success');
    },
    [pushToast]
  );

  const addBranchFromZone = useCallback(
    (zoneId: string, branchName: string, managerName: string) => {
      setState((prev) => {
        const zone = prev.demandZones.find((z) => z.id === zoneId);
        if (!zone) return prev;
        const newBranch: Branch = {
          id: makeId('br'),
          vendorId: prev.activeVendorId,
          name: branchName,
          zoneId: zone.id,
          zoneName: zone.name,
          address: `Proposed Kitchen Hub, ${zone.name}, Dhaka`,
          managerName,
          kitchenCapacity: 350,
          activeCustomers: 0,
          ridersCount: 4,
          status: 'planning',
          x: zone.x,
          y: zone.y,
        };
        return {
          ...prev,
          branches: [...prev.branches, newBranch],
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: 'Mahmudul Hasan',
              actorRole: 'vendor',
              action: 'New branch planned from heatmap',
              target: `${branchName} (${zone.name})`,
              previousValue: 'Heatmap opportunity',
              newValue: 'Planning stage',
            },
            ...prev.auditLogs,
          ],
        };
      });
      pushToast(`Added "${branchName}" to branch expansion pipeline`, 'success');
    },
    [pushToast]
  );

  const addCustomRole = useCallback(
    (role: Omit<CustomRole, 'id'>) => {
      setState((prev) => ({
        ...prev,
        roles: [...prev.roles, { ...role, id: makeId('role') }],
      }));
      pushToast(`Created custom role "${role.name}"`, 'success');
    },
    [pushToast]
  );

  const updateRolePermissions = useCallback(
    (roleId: string, permissions: CustomRole['permissions']) => {
      setState((prev) => ({
        ...prev,
        roles: prev.roles.map((r) =>
          r.id === roleId ? { ...r, permissions } : r
        ),
      }));
    },
    []
  );

  const addStaffAccount = useCallback(
    (staff: Omit<StaffAccount, 'id' | 'lastActive'>) => {
      setState((prev) => ({
        ...prev,
        staff: [
          ...prev.staff,
          { ...staff, id: makeId('staff'), lastActive: 'Invited just now' },
        ],
      }));
      pushToast(`Staff login "${staff.loginId}" created`, 'success');
    },
    [pushToast]
  );

  const updateVendorPlan = useCallback(
    (tier: SaasTier) => {
      const plan = SAAS_PLANS.find((p) => p.id === tier);
      if (!plan) return;
      setState((prev) => ({
        ...prev,
        vendors: prev.vendors.map((v) =>
          v.id === prev.activeVendorId
            ? { ...v, saasTier: tier, monthlyFee: plan.price }
            : v
        ),
      }));
      pushToast(`Switched vendor plan to ${plan.name} (৳${plan.price}/mo)`, 'success');
    },
    [pushToast]
  );

  const toggleRiderOfflineMode = useCallback(() => {
    setState((prev) => {
      const next = !prev.riderOfflineMode;
      pushToast(
        next ? 'Offline simulation active — updates queued locally' : 'Back online',
        next ? 'warn' : 'success'
      );
      return { ...prev, riderOfflineMode: next };
    });
  }, [pushToast]);

  const syncOfflineQueue = useCallback(() => {
    setState((prev) => {
      const count = prev.offlineQueueIds.length;
      if (count === 0) return prev;
      pushToast(`Synced ${count} offline delivery update(s)`, 'success');
      return {
        ...prev,
        riderOfflineMode: false,
        offlineQueueIds: [],
        deliveryStops: prev.deliveryStops.map((s) =>
          prev.offlineQueueIds.includes(s.id) ? { ...s, synced: true } : s
        ),
      };
    });
  }, [pushToast]);

  const updateStopStatus = useCallback(
    (
      stopId: string,
      status: 'in_transit' | 'delivered' | 'unavailable',
      otpAttempt?: string
    ): { ok: boolean; error?: string } => {
      const target = state.deliveryStops.find((s) => s.id === stopId);
      if (!target) return { ok: false, error: 'Stop not found' };
      if (status === 'delivered' && otpAttempt !== undefined && otpAttempt.trim() !== target.otp) {
        return { ok: false, error: `Invalid OTP. Expected demo OTP: ${target.otp}` };
      }

      setState((prev) => {
        const queueNext =
          prev.riderOfflineMode && !prev.offlineQueueIds.includes(stopId)
            ? [...prev.offlineQueueIds, stopId]
            : prev.offlineQueueIds;

        return {
          ...prev,
          offlineQueueIds: queueNext,
          deliveryStops: prev.deliveryStops.map((s) =>
            s.id === stopId
              ? {
                  ...s,
                  status,
                  deliveredAt:
                    status === 'delivered' ? formatTime12h(prev.simulatedTime) : s.deliveredAt,
                  synced: !prev.riderOfflineMode,
                }
              : s
          ),
          auditLogs: [
            {
              id: makeId('log'),
              timestamp: nowLabel(),
              actor: 'Shakil Mia',
              actorRole: 'rider',
              action:
                status === 'delivered'
                  ? 'Delivery confirmed (OTP)'
                  : status === 'unavailable'
                  ? 'Marked customer unavailable'
                  : 'Delivery started',
              target: `${target.customerName} · ${target.area}`,
              previousValue: target.status,
              newValue: prev.riderOfflineMode ? `${status} (queued offline)` : status,
            },
            ...prev.auditLogs,
          ],
        };
      });

      pushToast(
        state.riderOfflineMode
          ? `Saved offline: ${target.customerName}`
          : status === 'delivered'
          ? `Delivered to ${target.customerName}`
          : `Updated ${target.customerName}`,
        state.riderOfflineMode ? 'warn' : 'success'
      );
      return { ok: true };
    },
    [pushToast, state.deliveryStops, state.riderOfflineMode]
  );

  const setVendorStatus = useCallback(
    (
      vendorId: string,
      status: 'active' | 'pending' | 'suspended',
      verified: boolean
    ) => {
      setState((prev) => ({
        ...prev,
        vendors: prev.vendors.map((v) =>
          v.id === vendorId ? { ...v, status, verified } : v
        ),
      }));
      pushToast(`Vendor status updated to ${status}`, 'success');
    },
    [pushToast]
  );

  const updateComplaintStatus = useCallback(
    (complaintId: string, status: ComplaintItem['status']) => {
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId ? { ...c, status } : c
        ),
      }));
      pushToast(`Issue marked ${status}`, 'info');
    },
    [pushToast]
  );

  return (
    <EcosystemContext.Provider
      value={{
        state,
        hydrated,
        toasts,
        dismissToast,
        pushToast,
        setActiveRole,
        setActiveVendorStaffId,
        toggleLocale,
        setSimulatedTime,
        setSelectedMonth,
        resetDemoData,
        toggleMealDay,
        updateGuestMeal,
        pauseDateRange,
        setCustomerTypePreset,
        assignMealAddress,
        assignMealVendor,
        addSavedAddress,
        deleteSavedAddress,
        submitExceptionRequest,
        submitDemandRequest,
        submitComplaint,
        updateVendorCutoffs,
        reviewException,
        toggleKitchenItem,
        runRouteOptimization,
        assignStopRider,
        addBranchFromZone,
        addCustomRole,
        updateRolePermissions,
        addStaffAccount,
        updateVendorPlan,
        toggleRiderOfflineMode,
        syncOfflineQueue,
        updateStopStatus,
        setVendorStatus,
        updateComplaintStatus,
      }}
    >
      {children}
    </EcosystemContext.Provider>
  );
}

export function useEcosystem() {
  const ctx = useContext(EcosystemContext);
  if (!ctx) throw new Error('useEcosystem must be used inside EcosystemProvider');
  return ctx;
}
