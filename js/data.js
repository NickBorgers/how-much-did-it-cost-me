// data.js - FY 2024 Federal Tax and Budget Data
// Sources: IRS, CBO, Tax Foundation, U.S. Treasury Fiscal Data

const DATA_YEAR = 2024;
const DATA_LAST_UPDATED = '2025-01-10';  // Updated verification date

// Standard Deductions (2024)
const STANDARD_DEDUCTIONS = {
  single: 14600,
  married: 29200
};

// Federal Income Tax Brackets (2024)
const TAX_BRACKETS = {
  single: [
    { min: 0, max: 11600, rate: 0.10 },
    { min: 11600, max: 47150, rate: 0.12 },
    { min: 47150, max: 100525, rate: 0.22 },
    { min: 100525, max: 191950, rate: 0.24 },
    { min: 191950, max: 243725, rate: 0.32 },
    { min: 243725, max: 609350, rate: 0.35 },
    { min: 609350, max: Infinity, rate: 0.37 }
  ],
  married: [
    { min: 0, max: 23200, rate: 0.10 },
    { min: 23200, max: 94300, rate: 0.12 },
    { min: 94300, max: 201050, rate: 0.22 },
    { min: 201050, max: 383900, rate: 0.24 },
    { min: 383900, max: 487450, rate: 0.32 },
    { min: 487450, max: 731200, rate: 0.35 },
    { min: 731200, max: Infinity, rate: 0.37 }
  ]
};

// FICA (Payroll Tax) Rates (2024)
const FICA = {
  socialSecurity: {
    rate: 0.062,           // 6.2% employee portion
    wageBase: 168600       // Maximum wages subject to SS tax
  },
  medicare: {
    rate: 0.0145,          // 1.45% employee portion
    additionalRate: 0.009, // 0.9% additional Medicare tax
    additionalThreshold: {
      single: 200000,
      married: 250000
    }
  }
};

// FY 2024 Federal Budget (in dollars)
const FEDERAL_BUDGET = {
  revenue: {
    total: 4_900_000_000_000,              // $4.9 trillion
    individualIncomeTax: 2_400_000_000_000, // $2.4 trillion
    payrollTax: 1_700_000_000_000,          // $1.7 trillion (FICA)
    corporateTax: 500_000_000_000,          // $0.5 trillion
    other: 300_000_000_000                  // $0.3 trillion
  },
  spending: {
    total: 6_800_000_000_000,               // $6.8 trillion
    socialSecurity: 1_400_000_000_000,      // $1.4 trillion
    medicareMedicaid: 1_700_000_000_000,    // $1.7 trillion
    defense: 900_000_000_000,               // $0.9 trillion
    otherDiscretionary: 900_000_000_000,    // $0.9 trillion
    otherMandatory: 1_000_000_000_000,      // $1.0 trillion
    netInterest: 900_000_000_000            // $0.9 trillion
  },
  deficit: 1_900_000_000_000                // $1.9 trillion (~28% of spending)
};

// Funding source categories for the selector
const FUNDING_CATEGORIES = {
  defense: {
    name: 'Defense & Military',
    examples: 'Pentagon, weapons systems, military bases, VA healthcare & benefits',
    taxSource: 'income',
    budgetPool: FEDERAL_BUDGET.spending.defense,
    revenuePool: FEDERAL_BUDGET.revenue.individualIncomeTax
  },
  general: {
    name: 'General Government',
    examples: 'SNAP, WIC, TANF, child care (CCAP/CCDBG), education grants, housing assistance, transportation, federal agencies, research',
    taxSource: 'income',
    budgetPool: FEDERAL_BUDGET.spending.otherDiscretionary + FEDERAL_BUDGET.spending.otherMandatory,
    revenuePool: FEDERAL_BUDGET.revenue.individualIncomeTax
  },
  socialSecurity: {
    name: 'Social Security',
    examples: 'Retirement benefits, disability (SSDI), survivors benefits',
    taxSource: 'fica',
    budgetPool: FEDERAL_BUDGET.spending.socialSecurity,
    revenuePool: FEDERAL_BUDGET.revenue.payrollTax
  },
  medicare: {
    name: 'Medicare & Medicaid',
    examples: 'Medicare, Medicaid, CHIP, ACA marketplace subsidies',
    taxSource: 'mixed',
    budgetPool: FEDERAL_BUDGET.spending.medicareMedicaid,
    // Mixed: ~60% from general funds, ~40% from payroll
    incomeSharePercent: 0.60,
    ficaSharePercent: 0.40,
    revenuePool: FEDERAL_BUDGET.revenue.individualIncomeTax * 0.6 + FEDERAL_BUDGET.revenue.payrollTax * 0.4
  },
  interest: {
    name: 'Interest on Debt',
    examples: 'Treasury bond payments, debt service',
    taxSource: 'income',
    budgetPool: FEDERAL_BUDGET.spending.netInterest,
    revenuePool: FEDERAL_BUDGET.revenue.individualIncomeTax
  }
};

// Tangible comparisons for result display
const COMPARISONS = [
  { max: 0.01, text: 'Less than a penny' },
  { max: 0.10, text: 'About {cents} cents' },
  { max: 1.00, text: 'About {cents} cents' },
  { max: 5.00, text: 'About the cost of a coffee' },
  { max: 15.00, text: 'About the cost of a fast food meal' },
  { max: 25.00, text: 'About the cost of a movie ticket' },
  { max: 75.00, text: 'About the cost of a tank of gas' },
  { max: 150.00, text: 'About the cost of a nice dinner out' },
  { max: 500.00, text: 'About the cost of a monthly utility bill' },
  { max: Infinity, text: 'About {days} days of your annual tax contribution' }
];

// Permanent Spending Items - These always appear on the list
// Classic examples of major federal spending projects
const PERMANENT_SPENDING = {
  geraldRFordCarrier: {
    label: 'Gerald R. Ford Aircraft Carrier',
    value: 13_300_000_000,           // $13.3 billion (USS Gerald R. Ford total program cost)
    source: 'Congressional Research Service',
    sourceUrl: 'https://crsreports.congress.gov/product/pdf/RS/RS20643',
    lastVerified: DATA_LAST_UPDATED,
    category: 'defense',
    notes: 'Total acquisition cost for lead ship CVN-78',
    multiYear: true                  // Spent over construction period, not in one year
  },
  jamesWebbTelescope: {
    label: 'James Webb Space Telescope',
    value: 10_000_000_000,           // $10 billion (total development cost)
    source: 'NASA',
    sourceUrl: 'https://www.nasa.gov/mission_pages/webb/about/index.html',
    lastVerified: DATA_LAST_UPDATED,
    category: 'general',
    notes: 'Total lifecycle development cost',
    multiYear: true                  // Spent over development period, not in one year
  }
};

// Trending Spending Items - Updated weekly by the trending-spending workflow
// These rotate based on what federal spending stories are in the news
// The workflow searches for spending scandals, controversies, and hot topics
const TRENDING_SPENDING = {
  trending1: {
    label: 'Pentagon $350B Supplemental Request',
    value: 350_000_000_000,          // $350 billion (administration's military supplemental request)
    source: 'CNN / Washington Examiner / HNGN',
    sourceUrl: 'https://www.hngn.com/articles/273852/20261117/dec-11-funding-fight-iran-war-350b-defense-plan.htm',
    lastVerified: '2026-12-07',
    category: 'defense',
    notes: 'White House wants $350B more for munitions, Golden Dome, drones and AI as part of a $1.5T defense topline; it is the central fight ahead of the Dec. 11 shutdown deadline, with Senate Democrats demanding limits on offensive Iran operations. Sen. Collins predicts the final amount will be "considerably less" - one report says only ~$69B may survive'
  },
  trending2: {
    label: 'Iran War Cost (Pentagon Estimate)',
    value: 48_300_000_000,           // $48.3 billion (DoD estimate as of Nov. 13, 2026)
    source: 'U.S. Department of Defense testimony to Senate Armed Services (via AP)',
    sourceUrl: 'https://www.wcjb.com/2026/11/20/pentagon-puts-iran-war-cost-483-billion-excluding-base-damage/',
    lastVerified: '2026-12-07',
    category: 'defense',
    notes: 'Pentagon told senators on Nov. 19, 2026 the war has cost $48.3B, up from $47.1B in late October; the figure excludes damage to U.S. bases (at least $400M in Bahrain alone, per independent estimates) and lawmakers are demanding the unreleased numbers. Outside analysts have put the true cost far higher'
  },
  trending3: {
    label: 'F-35 Spare Parts the Pentagon Lost Track Of',
    value: 2_500_000_000,            // $2.5 billion (value of 17,000 untracked parts)
    source: 'Government Accountability Office (via Citizens Against Government Waste)',
    sourceUrl: 'https://www.cagw.org/this-week-in-waste-november-20-2026/',
    lastVerified: '2026-12-07',
    category: 'defense',
    notes: 'A Nov. 9, 2026 GAO report found the F-35 logistics system failed to track 17,000 spare parts worth $2.5B; GAO says DoD has made minimal progress on parts accountability since a 2023 report found over one million parts had been lost'
  },
  trending4: {
    label: 'ICE Facility Spending Without Oversight',
    value: 3_000_000_000,            // $3 billion+ (ICE facility spending GAO says lacked proper planning)
    source: 'Government Accountability Office (via Federal News Network)',
    sourceUrl: 'https://federalnewsnetwork.com/federal-newscast/2026/11/new-report-finds-ice-multi-billion-dollar-facilities-expenditures-lacked-oversight/',
    lastVerified: '2026-12-07',
    category: 'general',
    notes: 'GAO found in November 2026 that ICE spent more than $3B on detention facilities without adequately assessing scope, timelines or costs; ICE now plans to sell some of the facilities it bought last year. "More than $3B" is a floor, not an exact total'
  },
  trending5: {
    label: 'FY2026 Federal Deficit',
    value: 2_000_000_000_000,        // $2.0 trillion (CBO, full fiscal year 2026)
    source: 'Congressional Budget Office - Monthly Budget Review',
    sourceUrl: 'https://www.cbo.gov/publication/61986',
    lastVerified: '2026-12-07',
    category: 'general',
    notes: 'CBO says the FY2026 deficit hit about $2.0T, up $217B (12%) from last year and $140B worse than projected, largely because tariff (customs) revenue came in well short of expectations; interest, the big entitlements and military spending drove the outlay growth. This is borrowing, not a single program'
  },
  trending6: {
    label: 'Medicare Advantage Overpayments (2026)',
    value: 76_000_000_000,           // $76 billion (MedPAC estimate for 2026)
    source: 'Medicare Payment Advisory Commission (via Healthcare Dive)',
    sourceUrl: 'https://www.healthcaredive.com/news/medicare-advantage-overpayments-76b-2026-medpac/809859/',
    lastVerified: '2026-12-07',
    category: 'medicare',
    notes: 'MedPAC estimates Medicare will spend ~14% (about $76B) more on Medicare Advantage enrollees in 2026 than if they were in traditional Medicare; insurers dispute the methodology. It is back in the news as CMS proposes new Medicare Advantage audits and payment cuts'
  },
  trending7: {
    label: 'CMS "CRUSH" Fraud Rule (Claimed Savings)',
    value: 90_000_000_000,           // ~$90 billion (CMS's 10-year savings estimate)
    source: 'Centers for Medicare & Medicaid Services proposed rule (via Crowell & Moring)',
    sourceUrl: 'https://www.crowell.com/en/insights/client-alerts/cms-seeks-to-crush-fraud-waste-and-abuse-in-federal-health-programs',
    lastVerified: '2026-12-07',
    category: 'medicare',
    notes: 'The CRUSH proposed rule (published Nov. 19, 2026) revives Medicare Advantage RADV audit clawbacks that a court struck down, plus new fraud-reporting rules; CMS says it would save nearly $90B over 10 years. This is a proposed rule with comments due Jan. 19, 2027, and insurers are expected to fight it',
    isSavings: true
  }
};

// Combined for backwards compatibility
const NOTABLE_SPENDING = {
  ...PERMANENT_SPENDING,
  ...TRENDING_SPENDING
};

// Example spending amounts for the chips
// Permanent items first (always shown), then trending items (updated weekly)
const EXAMPLE_AMOUNTS = [
  // Permanent spending items - always on the list
  { label: PERMANENT_SPENDING.jamesWebbTelescope.label, value: PERMANENT_SPENDING.jamesWebbTelescope.value, category: PERMANENT_SPENDING.jamesWebbTelescope.category, multiYear: PERMANENT_SPENDING.jamesWebbTelescope.multiYear },
  { label: PERMANENT_SPENDING.geraldRFordCarrier.label, value: PERMANENT_SPENDING.geraldRFordCarrier.value, category: PERMANENT_SPENDING.geraldRFordCarrier.category, multiYear: PERMANENT_SPENDING.geraldRFordCarrier.multiYear },
  // Trending spending items - rotated weekly based on news
  { label: TRENDING_SPENDING.trending1.label, value: TRENDING_SPENDING.trending1.value, category: TRENDING_SPENDING.trending1.category, multiYear: TRENDING_SPENDING.trending1.multiYear, isSavings: TRENDING_SPENDING.trending1.isSavings },
  { label: TRENDING_SPENDING.trending2.label, value: TRENDING_SPENDING.trending2.value, category: TRENDING_SPENDING.trending2.category, multiYear: TRENDING_SPENDING.trending2.multiYear, isSavings: TRENDING_SPENDING.trending2.isSavings },
  { label: TRENDING_SPENDING.trending3.label, value: TRENDING_SPENDING.trending3.value, category: TRENDING_SPENDING.trending3.category, multiYear: TRENDING_SPENDING.trending3.multiYear, isSavings: TRENDING_SPENDING.trending3.isSavings },
  { label: TRENDING_SPENDING.trending4.label, value: TRENDING_SPENDING.trending4.value, category: TRENDING_SPENDING.trending4.category, multiYear: TRENDING_SPENDING.trending4.multiYear, isSavings: TRENDING_SPENDING.trending4.isSavings },
  { label: TRENDING_SPENDING.trending5.label, value: TRENDING_SPENDING.trending5.value, category: TRENDING_SPENDING.trending5.category, multiYear: TRENDING_SPENDING.trending5.multiYear, isSavings: TRENDING_SPENDING.trending5.isSavings },
  { label: TRENDING_SPENDING.trending6.label, value: TRENDING_SPENDING.trending6.value, category: TRENDING_SPENDING.trending6.category, multiYear: TRENDING_SPENDING.trending6.multiYear, isSavings: TRENDING_SPENDING.trending6.isSavings },
  { label: TRENDING_SPENDING.trending7.label, value: TRENDING_SPENDING.trending7.value, category: TRENDING_SPENDING.trending7.category, multiYear: TRENDING_SPENDING.trending7.multiYear, isSavings: TRENDING_SPENDING.trending7.isSavings }
];
