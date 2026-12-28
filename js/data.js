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
    label: 'Iran War Cost (Pentagon Estimate)',
    value: 48_300_000_000,           // $48.3 billion (Pentagon estimate as of Nov. 13, 2026)
    source: 'Pentagon / Associated Press',
    sourceUrl: 'https://www.1011now.com/2026/11/20/pentagon-puts-iran-war-cost-483-billion-excluding-base-damage/',
    lastVerified: '2026-12-28',
    category: 'defense',
    notes: 'Pentagon puts the war at $48.3B as of Nov. 13 (comptroller said ~$48B on Dec. 5), excluding billions in damage to U.S. bases; Congress never appropriated money specifically for it, and the war funding fight nearly shut the government down on Dec. 11. Harvard\'s Linda Bilmes says the true long-term cost will top $1 trillion'
  },
  trending2: {
    label: '$1.5 Trillion FY2027 Defense Budget Request',
    value: 1_500_000_000_000,        // $1.5 trillion (requested FY2027 defense topline)
    source: 'Defense One / Pentagon',
    sourceUrl: 'https://www.defenseone.com/business/2026/12/political-showdown-brews-over-swelling-trillion-dollar-defense-budget/417696/',
    lastVerified: '2026-12-28',
    category: 'defense',
    notes: 'Hegseth called $1.5T a "bare minimum" and 20 top generals and admirals urged Congress to pass it - roughly a $500B jump over current levels; $350B would have to come through a reconciliation bill Republicans lack the votes for, and Democrats taking Congress in January say they could accept about $1.15T'
  },
  trending3: {
    label: 'Rand Paul Festivus Report "Waste"',
    value: 2_054_000_000_000,        // $2.054 trillion (total spending flagged as wasteful)
    source: 'Sen. Rand Paul 2026 Festivus Report (via Political.org)',
    sourceUrl: 'https://political.org/2026/12/23/rand-pauls-12th-annual-festivus-report-tallies-more-than-2-trillion-in-federal-spending-he-calls-wasteful/',
    lastVerified: '2026-12-28',
    category: 'general',
    notes: 'Released Dec. 23, the 12th annual report flags $2.054T, up $415B from last year; over half is $1.1T in debt interest, plus $233B in estimated fraud and $186B in improper payments. Viral examples include $237,595 to study "wine moms." The total is Paul\'s opinion of what is wasteful, not an audit finding'
  },
  trending4: {
    label: 'Interest on the Debt (FY2026)',
    value: 1_050_000_000_000,        // $1.05 trillion (net interest, fiscal year 2026)
    source: 'U.S. Treasury / CBO (via Political.org)',
    sourceUrl: 'https://political.org/2026/12/27/u-s-spent-1-05-trillion-on-debt-interest-in-fiscal-2026-more-than-the-965-billion-it-spent-on-defense/',
    lastVerified: '2026-12-28',
    category: 'interest',
    notes: 'The U.S. spent ~$1.05T on net interest in FY2026 (CBO rounds to $1.1T) - more than the ~$965B spent on defense and about $3B a day; interest now eats 19.5% of federal revenue, and the deficit was about $2T'
  },
  trending5: {
    label: 'ICE $45B Detention Fund (GAO Audit)',
    value: 45_000_000_000,           // $45 billion (detention funding in the 2025 reconciliation law)
    source: 'Government Accountability Office (via AZFamily / Axios)',
    sourceUrl: 'https://www.azfamily.com/2026/11/27/federal-audit-questions-how-ice-is-spending-45-billion-detention-funding/',
    lastVerified: '2026-12-28',
    category: 'general',
    notes: 'GAO found ICE paid at least 50% above assessed value for warehouses ($1B+ for 11, seven now being sold at a likely loss) and ~$13M a month for empty beds; incoming Democratic majorities plan subpoenas starting in January'
  },
  trending6: {
    label: 'Lapsed ACA Subsidies (Federal Savings)',
    value: 35_000_000_000,           // $35 billion (less spent on ACA subsidies in 2026)
    source: 'NPR / Congressional Research Service',
    sourceUrl: 'https://www.npr.org/2026/12/23/nx-s1-6088927/obamaca-aca-marketplace-2027-enrollment-healthcare-costs-uninsured',
    lastVerified: '2026-12-28',
    category: 'medicare',
    notes: 'With enhanced ACA tax credits expired, Washington spent about $35B less on subsidies in 2026 while average enrollee premium costs jumped 58% - some families now face ~$30,000 a year; a House-passed extension stalled in the Senate and open enrollment ends Jan. 15',
    isSavings: true
  },
  trending7: {
    label: 'Procurement Irregularities (Fraud Task Force)',
    value: 13_000_000_000,           // $13 billion (federal procurement irregularities flagged)
    source: 'White House Task Force to Eliminate Fraud (via Political.org)',
    sourceUrl: 'https://political.org/2026/12/28/wigs-dresses-and-phantom-enrollees-fraud-task-force-cites-2026s-biggest-schemes/',
    lastVerified: '2026-12-28',
    category: 'general',
    notes: 'The Vance-led fraud task force\'s year-end roundup flagged $13B+ in federal contracting irregularities, alongside a $730M ACA phantom-enrollee scheme and a $906M wound-care billing case; these are administration tallies and allegations, not independently verified totals'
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
