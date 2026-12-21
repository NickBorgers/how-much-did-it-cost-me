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
    label: 'Iran War Cost So Far (Pentagon Tally)',
    value: 47_100_000_000,           // $47.1 billion (Pentagon figure to Congress as of Oct 16, 2026)
    source: 'U.S. Department of Defense (via Al Jazeera / CNN)',
    sourceUrl: 'https://www.aljazeera.com/news/2026/10/29/pentagon-says-iran-war-has-cost-us-taxpayers-47bn-what-that-means',
    lastVerified: '2026-12-21',
    category: 'defense',
    notes: 'The Pentagon told Congress the war had cost at least $47.1B as of Oct 16, 2026, mostly replacing munitions; officials admit the tally is incomplete and some economists put the true cost near $100B. War funding was the central fight in December, when Democrats tried to attach Iran restrictions to the stopgap and talks on a supplemental collapsed'
  },
  trending2: {
    label: 'FY2027 Defense Bill (Failed in Senate)',
    value: 1_150_000_000_000,        // $1.15 trillion (FY2027 NDAA topline)
    source: 'Kyiv Independent / Senate floor vote',
    sourceUrl: 'https://kyivindependent.com/u-s-senate-fails-to-pass-national-defense-bill-stalling-ukraine-funding/',
    lastVerified: '2026-12-21',
    category: 'defense',
    notes: 'On Dec 20, 2026 the Senate fell short of cloture (56-42) on the $1.15T NDAA after the House rejected it three times, mainly over Democratic demands to limit the Iran war. Reports call it the first time in 65 years the bill has not passed. This is an authorization bill, so the topline is a policy ceiling, not money actually spent'
  },
  trending3: {
    label: 'Unlawful Tariffs Being Refunded',
    value: 166_000_000_000,          // $166 billion (estimated IEEPA tariffs collected, now being refunded)
    source: 'U.S. Customs and Border Protection (via Reuters / US News)',
    sourceUrl: 'https://www.usnews.com/news/top-news/articles/2026-12-18/us-agrees-to-extend-trump-tariff-refunds-for-smaller-importers',
    lastVerified: '2026-12-21',
    category: 'general',
    notes: 'The Supreme Court struck down the IEEPA tariffs in February 2026. Customs says about $138B of an estimated $166B collected had been returned by Nov 24. In December the government agreed to open refunds to smaller importers, which could be worth up to $30B more, and a judge ordered refunds in a class action the administration opposed. Totals vary by source'
  },
  trending4: {
    label: 'ICE Detention Expansion (GAO Audit)',
    value: 45_000_000_000,           // $45 billion (detention funding in the 2025 reconciliation law)
    source: 'Government Accountability Office (via ABC News)',
    sourceUrl: 'https://abcnews.com/US/federal-auditors-raise-concerns-billions-ice-spending-expand/story?id=138293636',
    lastVerified: '2026-12-21',
    category: 'general',
    notes: 'GAO found ICE spent billions of its $45B without checking cost-effectiveness: about $1.07B went on 11 warehouses, often bought at 50%+ above assessed value, and ICE now plans to sell seven of them. One Georgia warehouse cost $128.6M after selling for $29.4M in 2023'
  },
  trending5: {
    label: 'Interest on the Debt (First 2 Months of FY2027)',
    value: 216_000_000_000,          // $216 billion (net interest, Oct-Nov 2026)
    source: 'Congressional Budget Office - Monthly Budget Review, November 2026',
    sourceUrl: 'https://www.cbo.gov/publication/61987',
    lastVerified: '2026-12-21',
    category: 'interest',
    notes: 'CBO (Dec 8, 2026): net interest hit $216B in just two months, up 17% from a year earlier, while the deficit reached $588B. Customs duties fell 38% after the tariff ruling, so they now cover only about 18% of the interest bill'
  },
  trending6: {
    label: 'Farm Diesel Relief Payments',
    value: 8_000_000_000,            // $8 billion (Harvest Fuel Relief Program)
    source: 'USDA (via Reuters / GV Wire)',
    sourceUrl: 'https://gvwire.com/2026/12/16/usdas-8-billion-diesel-aid-for-farmers-to-come-in-february-farm-chief-saysrevocation-release-community-supervision/',
    lastVerified: '2026-12-21',
    category: 'general',
    notes: 'Pledged in October when diesel prices spiked. Secretary Rollins said on Dec 16 that payments are delayed to February 2027. The money comes from the Commodity Credit Corporation rather than a new appropriation, on top of the record farm bailouts made earlier in 2026'
  },
  trending7: {
    label: 'Funds GAO Says Were Unlawfully Spent',
    value: 9_000_000_000,            // $9 billion+ (per GAO legal decision as described by House Appropriations Democrats)
    source: 'GAO decision (via House Appropriations Committee Democrats)',
    sourceUrl: 'https://democrats-appropriations.house.gov/news/press-releases/trump-administration-carries-out-9-billion-violation-appropriations-clause',
    lastVerified: '2026-12-21',
    category: 'general',
    notes: 'Ranking Member DeLauro said on Nov 17, 2026 that GAO found the executive branch drew more than $9B from the Treasury without the emergency designation the law required, violating the Antideficiency Act. The characterization comes from a partisan press release, and the GAO decision itself was not independently reviewed here'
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
