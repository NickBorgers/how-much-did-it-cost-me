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
    label: "Trump's $1.5 Trillion Defense Budget Request",
    value: 1_500_000_000_000,        // $1.5 trillion (FY2027 national defense request)
    source: 'White House FY2027 request (via Military.com / Quincy Institute / The Intercept)',
    sourceUrl: 'https://www.military.com/hegseth-calls-1-5-trillion-military-budget-a-bare-minimum-as-iran-war-continues',
    lastVerified: '2026-12-15',
    category: 'defense',
    notes: 'A 42% ($445B) jump over FY2026 - $1.15T in regular appropriations plus the rest via a reconciliation bill Congress has not passed; Hegseth calls it a "bare minimum" while critics in both parties call it unaffordable, and it helped drive the Dec. 11 shutdown standoff. Reports say a compromise nearer $1-1.1T is more likely'
  },
  trending2: {
    label: 'Iran War Cost So Far (Pentagon Figure)',
    value: 48_300_000_000,           // $48.3 billion (Pentagon comptroller estimate)
    source: 'Pentagon Comptroller / DoD Inspector General (via Army Times / Gray News)',
    sourceUrl: 'https://www.armytimes.com/news/pentagon-congress/2026/12/09/iran-war-costs-have-surged-past-46-billion-watchdog-report-shows/',
    lastVerified: '2026-12-15',
    category: 'defense',
    notes: 'The Pentagon puts the war at ~$48B, mostly munitions, and a DoD IG report this month said nearly $47B was spent by the end of September; the figure excludes damage to U.S. bases, veterans health care and fuel costs, and independent estimates run $113B-$150B+. Democrats tried to bar stopgap funds from offensive action against Iran'
  },
  trending3: {
    label: 'Tariff Refunds Paid to Importers',
    value: 130_900_000_000,          // $130.9 billion (refunds processed incl. interest as of Nov. 24)
    source: 'U.S. Customs and Border Protection court filings (via Fortune / Yahoo Finance)',
    sourceUrl: 'https://fortune.com/2026/12/04/tariff-refunds-companies-price-cuts-bonuses/',
    lastVerified: '2026-12-15',
    category: 'general',
    notes: 'After the Supreme Court struck down the IEEPA tariffs, the government has refunded ~$131B (with interest) to importers - Walmart alone got ~$3B and Apple $2.2B - while consumers who paid higher prices get nothing directly, sparking 100+ class-action suits. CBO says refunds helped cut customs revenue 38% this fiscal year. Technically a refund of revenue, not program spending'
  },
  trending4: {
    label: 'ICE Purchases of Private Prisons',
    value: 3_600_000_000,            // $3.6 billion (detention facilities bought from private prison firms)
    source: 'NPR / Government Accountability Office',
    sourceUrl: 'https://www.npr.org/2026/12/11/nx-s1-6068135/ice-buys-immigration-detention-facilities-from-private-prisons-for-billions-of-dollars',
    lastVerified: '2026-12-15',
    category: 'general',
    notes: 'ICE has bought at least seven detention facilities in CA, KS, MN, WA and NJ for over $3.6B, part of the $45B detention budget from the 2025 law; a GAO report found ICE paid for nearly 10,000 empty beds a day and bought warehouses it now plans to sell, including one for $128.6M that sold for $29.4M in 2023'
  },
  trending5: {
    label: 'House-Passed Farm Bill',
    value: 1_300_000_000_000,        // $1.3 trillion (approximate 10-year cost as reported)
    source: 'Townhall / Yahoo News (House vote Dec. 11, 2026)',
    sourceUrl: 'https://townhall.com/columnists/jeffcrouere/2026/12/14/gop-gave-away-the-farm-in-pork-barrel-bill-n2688006',
    lastVerified: '2026-12-15',
    category: 'general',
    notes: 'Passed the House 376-43 on Dec. 11; critics call it a "pork barrel" bill over E15 ethanol provisions, a two-year delay of SNAP cuts, and crop subsidies, and Rep. Burchett urged a veto. The $1.3T figure comes from an opinion column, not a CBO score - most of a farm bill\'s 10-year cost is SNAP. Senate action is pending'
  },
  trending6: {
    label: 'Trump-Class Battleship Fleet',
    value: 275_000_000_000,          // $275 billion (CBO estimate for 15 ships, excluding R&D)
    source: 'Congressional Budget Office (via 19FortyFive / Baird Maritime)',
    sourceUrl: 'https://www.19fortyfive.com/2026/12/the-us-navy-says-its-15-new-battleships-would-cost-10400000000-each-but-the-cbo-says-18300000000/',
    lastVerified: '2026-12-15',
    category: 'defense',
    notes: 'CBO estimates ~$18.3B per ship ($23.4B for the lead ship) versus the Navy\'s $10.4B, because the Navy left out nuclear propulsion; CBO calls its estimate "highly uncertain" and some outside lifecycle projections reach $500-700B. Democrats have targeted the program in the defense budget fight'
  },
  trending7: {
    label: 'Interest on the Debt (First 2 Months of FY2027)',
    value: 216_000_000_000,          // $216 billion (net interest, Oct-Nov 2026)
    source: 'Congressional Budget Office Monthly Budget Review',
    sourceUrl: 'https://www.cbo.gov/system/files/2026-12/61987-MBR.pdf',
    lastVerified: '2026-12-15',
    category: 'interest',
    notes: 'CBO (Dec. 8): net interest rose 17% to $216B in just October and November - over $3.5B a day - as the two-month deficit hit $588B; customs duties fell 38% as tariff refunds were paid out'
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
