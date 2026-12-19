import { Locale } from '@/types/ecosystem';

type Dictionary = Record<string, string>;

const en: Dictionary = {
  // Brand & global controls
  roleCustomer: 'Customer',
  roleVendor: 'Vendor SaaS',
  roleRider: 'Delivery Rider',
  roleAdmin: 'Super Admin',
  demoClock: 'Cutoff Clock',
  resetData: 'Reset Demo',
  lunch: 'Lunch',
  dinner: 'Dinner',
  skipped: 'Skipped',
  active: 'Active',
  locked: 'Locked',
  open: 'Open',
  cutoff: 'Cutoff',
  saved: 'Saved',
  exportCsv: 'Export CSV',
  search: 'Search',

  // Customer nav
  custCalendar: 'Meal Calendar',
  custAddresses: 'Addresses',
  custMarketplace: 'Marketplace',
  custBilling: 'Billing & Credits',

  // Customer calendar
  myMealPlan: 'My Meal Plan',
  monthlySubscription: 'Monthly subscription',
  lunchLocation: 'Lunch location',
  dinnerLocation: 'Dinner location',
  dateColumn: 'Date',
  estimatedTotal: 'Estimated total',
  pauseDates: 'Pause Vacation',
  addGuestMeal: 'Guest Meal',
  auditHistory: 'Audit History',
  requestException: 'Request Exception',
  selectMonth: 'Select Month',
  customerType: 'Customer Profile',

  // Vendor nav
  venOverview: 'Overview',
  venCutoffs: 'Meals & Cutoffs',
  venKitchen: 'Kitchen Prep',
  venDelivery: 'Routes & Delivery',
  venHeatmap: 'Demand Heatmap',
  venCustomers: 'Customers',
  venMenus: 'Menus & Packages',
  venBranches: 'Branches & Team',
  venFinance: 'Finance & Billing',
  venSettings: 'Plans & Settings',

  // Vendor overview
  businessOverview: 'Business Overview',
  activeCustomers: 'Active customers',
  todaysMeals: "Today's meals",
  monthlyRevenue: 'Monthly revenue',
  skippedToday: 'Skipped today',
  weeklyDemand: 'Weekly meal demand',
  todaysOperations: "Today's operations",
  optimizeRoute: 'Optimize Route',
  planNewBranch: 'Plan New Branch',

  // Rider nav
  riderRoute: 'My Route',
  riderMap: 'Route Map',
  riderSummary: 'Shift Summary',
  markDelivered: 'Mark Delivered',
  verifyOtp: 'Verify OTP',
  offlineMode: 'Offline Mode',
  syncNow: 'Sync Queue',

  // Admin nav
  admOverview: 'Ecosystem',
  admVendors: 'Vendors',
  admCalculator: 'SaaS Calculator',
  admRegions: 'Regions & Issues',
};

const bn: Dictionary = {
  // Brand & global controls
  roleCustomer: 'গ্রাহক',
  roleVendor: 'ভেন্ডর ড্যাশবোর্ড',
  roleRider: 'ডেলিভারি রাইডার',
  roleAdmin: 'সুপার অ্যাডমিন',
  demoClock: 'কাটঅফ সময়',
  resetData: 'রিসেট করুন',
  lunch: 'দুপুরের খাবার',
  dinner: 'রাতের খাবার',
  skipped: 'বাদ দেওয়া',
  active: 'সক্রিয়',
  locked: 'লক করা',
  open: 'খোলা',
  cutoff: 'শেষ সময়',
  saved: 'সংরক্ষিত',
  exportCsv: 'CSV ডাউনলোড',
  search: 'অনুসন্ধান',

  // Customer nav
  custCalendar: 'মিল ক্যালেন্ডার',
  custAddresses: 'ঠিকানা',
  custMarketplace: 'মার্কেটপ্লেস',
  custBilling: 'বিল ও ক্রেডিট',

  // Customer calendar
  myMealPlan: 'আমার মিল প্ল্যান',
  monthlySubscription: 'মাসিক সাবস্ক্রিপশন',
  lunchLocation: 'দুপুরের ঠিকানা',
  dinnerLocation: 'রাতের ঠিকানা',
  dateColumn: 'তারিখ',
  estimatedTotal: 'আনুমানিক মোট',
  pauseDates: 'ছুটি/বিরতি',
  addGuestMeal: 'গেস্ট মিল',
  auditHistory: 'পরিবর্তনের ইতিহাস',
  requestException: 'জরুরি অনুরোধ',
  selectMonth: 'মাস নির্বাচন',
  customerType: 'গ্রাহকের ধরন',

  // Vendor nav
  venOverview: 'সংক্ষিপ্ত চিত্র',
  venCutoffs: 'মিল ও কাটঅফ',
  venKitchen: 'কিচেন প্রস্তুতি',
  venDelivery: 'রুট ও ডেলিভারি',
  venHeatmap: 'ডিমান্ড হিটম্যাপ',
  venCustomers: 'গ্রাহক তালিকা',
  venMenus: 'মেনু ও প্যাকেজ',
  venBranches: 'শাখা ও টিম',
  venFinance: 'হিসাব ও বিলিং',
  venSettings: 'প্ল্যান ও সেটিংস',

  // Vendor overview
  businessOverview: 'ব্যবসার সারসংক্ষেপ',
  activeCustomers: 'সক্রিয় গ্রাহক',
  todaysMeals: 'আজকের মোট মিল',
  monthlyRevenue: 'মাসিক আয়',
  skippedToday: 'আজ বাতিল',
  weeklyDemand: 'সাপ্তাহিক মিল চাহিদা',
  todaysOperations: 'আজকের কার্যক্রম',
  optimizeRoute: 'সংক্ষিপ্ত রুট তৈরি',
  planNewBranch: 'নতুন শাখা পরিকল্পনা',

  // Rider nav
  riderRoute: 'আমার রুট',
  riderMap: 'রুট ম্যাপ',
  riderSummary: 'শিফট সারাংশ',
  markDelivered: 'ডেলিভারি সম্পন্ন',
  verifyOtp: 'ওটিপি যাচাই',
  offlineMode: 'অফলাইন মোড',
  syncNow: 'সিঙ্ক করুন',

  // Admin nav
  admOverview: 'ইকোসিস্টেম',
  admVendors: 'ভেন্ডর সমূহ',
  admCalculator: 'আয় ক্যালকুলেটর',
  admRegions: 'অঞ্চল ও অভিযোগ',
};

export function t(locale: Locale, key: string): string {
  const dict = locale === 'bn' ? bn : en;
  return dict[key] ?? en[key] ?? key;
}
