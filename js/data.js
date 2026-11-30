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
    label: 'Iran War Cost So Far (Pentagon Estimate)',
    value: 47_100_000_000,           // $47.1 billion (Pentagon estimate to Congress, as of Oct 16, 2026)
    source: 'Pentagon report to Congress (via AP / PBS NewsHour)',
    sourceUrl: 'https://www.pbs.org/newshour/world/american-taxpayers-bill-for-iran-war-grows-to-estimated-47-1-billion',
    lastVerified: '2026-11-30',
    category: 'defense',
    notes: 'Pentagon says the war has cost $47.1B, about $29B of it for replacing munitions, and the figure leaves out damage to U.S. bases; later reports put it near $48.3B. Congress never appropriated money for the war, and some Democrats want to block war funding at the Dec. 11 shutdown deadline'
  },
  trending2: {
    label: 'Trump-Class "Golden Fleet" Battleships',
    value: 275_000_000_000,          // $275 billion (CBO estimate for 15 ships through 2056)
    source: 'Congressional Budget Office (via House Armed Services Committee Democrats)',
    sourceUrl: 'https://democrats-armedservices.house.gov/2026/8/smith-and-courtney',
    lastVerified: '2026-11-30',
    category: 'defense',
    notes: 'CBO puts 15 battleships at ~$275B, with the lead ship at $23.4B (the Navy had estimated $15.1B); the White House wants an exemption for the battleship in the December stopgap, while Senate appropriators are moving to strip near-term funding after Democratic midterm gains'
  },
  trending3: {
    label: 'ICE Detention Expansion (GAO Audit)',
    value: 45_000_000_000,           // $45 billion (detention funding through FY2029 in the 2025 reconciliation law)
    source: 'Government Accountability Office (via CBS News)',
    sourceUrl: 'https://www.cbsnews.com/news/ice-spending-detention-capacity-gao-report/',
    lastVerified: '2026-11-30',
    category: 'general',
    notes: 'A GAO report released Nov. 19, 2026 says ICE wasted millions in its rush to spend its $45B detention budget: it paid ~$1.07B for 11 warehouses, often 50%+ above assessed value, and now plans to sell seven of them. About $9B has been committed so far'
  },
  trending4: {
    label: 'Tariff Refunds After Supreme Court Ruling',
    value: 126_000_000_000,          // $126 billion (FY2026 tariff refunds incl. interest, per CBO)
    source: 'Congressional Budget Office Monthly Budget Review',
    sourceUrl: 'https://www.cbo.gov/publication/61986',
    lastVerified: '2026-11-30',
    category: 'general',
    notes: 'After the Supreme Court struck down the IEEPA tariffs in February, Treasury returned ~$126B (duties plus interest) in FY2026. The money goes to importers, not to the consumers who paid higher prices, and other estimates of the total run as high as $175B'
  },
  trending5: {
    label: '2022 Omnibus Ruled Unconstitutional',
    value: 1_700_000_000_000,        // $1.7 trillion (2022 Consolidated Appropriations Act)
    source: 'U.S. Court of Appeals for the Fifth Circuit (via CNN)',
    sourceUrl: 'https://www.cnn.com/2026/11/21/politics/biden-funding-bill-unconstitutional-appeals-court',
    lastVerified: '2026-11-30',
    category: 'general',
    notes: 'On Nov. 21, 2026 the full appeals court ruled 9-8 that the $1.7T pandemic-era spending law was passed unconstitutionally because House proxy votes did not count toward a quorum; experts warn the ruling could put other proxy-vote laws in doubt'
  },
  trending6: {
    label: 'Harvest Fuel Relief Farm Payments',
    value: 8_000_000_000,            // $8 billion (one-time farmer fuel-cost relief)
    source: 'USDA Farm Service Agency',
    sourceUrl: 'https://www.fsa.usda.gov/news-events/news/11-30-2026/usda-announces-payment-rates-harvest-fuel-relief-program',
    lastVerified: '2026-11-30',
    category: 'general',
    notes: 'Critics call it another farm bailout: USDA published per-acre payment rates on Nov. 30, 2026, but applications will not open until January 2027. It comes on top of $12B in Farmer Bridge Assistance and ~$14B in ARC/PLC payments'
  },
  trending7: {
    label: 'Interest on the Debt (FY2026)',
    value: 1_400_000_000_000,        // $1.4 trillion (total FY2026 interest per GAO audit)
    source: 'Government Accountability Office audit (via The Center Square / Just the News)',
    sourceUrl: 'https://justthenews.com/nation/states/center-square/interest-debt-cost-14-trillion-last-year-audit-finds',
    lastVerified: '2026-11-30',
    category: 'interest',
    notes: 'GAO says interest on the debt cost $1.4T in FY2026, with ~$1.1T paid to bondholders and the rest credited to trust funds; CBO counts net interest at $1.14T (up 11%), more than Medicare. FY2026 ended with a ~$2T deficit'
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
