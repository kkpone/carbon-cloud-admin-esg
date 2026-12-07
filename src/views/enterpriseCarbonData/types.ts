export interface Page<T> {
  records: T[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export interface Company {
  companyId: string;
  name: string;
  shortName: string | null;
  unifiedSocialCreditCode: string | null;
  industryCategory: string | null;
  legalRepresentative: string | null;
  companyState: string | null;
  companyType: string | null;
  foundationDate: string | null;
  registeredRegion: string | null;
  detailComplete: boolean;
  sourceUpdatedAt: string | null;
}

export interface CompanyDetail extends Company {
  labels: string[];
  basicInfoSource: 'synchronized';
  securities: { marketCode: string; code: string; name: string | null }[];
  basicCrawledAt: string | null;
  registeredAddress: string | null;
  businessScope: string | null;
  registeredCapital: string | null;
  registeredCapitalUnit: string | null;
  businessTermStartDate: string | null;
  businessTermEndDate: string | null;
  companyFormerName: string | null;
  phoneNumbers: string[];
  emailAddresses: string[];
  snapshotTypes: string[];
}

export interface Metric {
  indicatorCode: string;
  name: string;
  dimension: string;
  categoryCode: string | null;
  categoryName: string | null;
  parentCode: string | null;
  path: string[];
  statisticalPeriod: string;
  marketCode: string;
  valueText: string | null;
  valueNumeric: string | null;
  unit: string | null;
  currency: string | null;
  sourceModule: string;
}

export type MetricTab = 'carbon' | 'esg';

export interface Metrics {
  dimensions?: string[];
  categories?: string[];
  total?: number;
  pageNum?: number;
  pageSize?: number;
  markets: string[];
  marketCode: string | null;
  availablePeriods: string[];
  periods: string[];
  records: Metric[];
}

export interface Report {
  reportId: string;
  title: string;
  reportType: string | null;
  reportYear: number | null;
  reportPeriod: string | null;
  disclosureDate: string | null;
  source: string | null;
  fileType: string | null;
  fileStatus: string | null;
  linkExpiresAt: string | null;
  linkUrl: string | null;
  linkKind: 'file' | 'source' | null;
}

export interface OverviewRecentCompany {
  securities?: CompanyDetail['securities'];
  companyId: string;
  name: string;
  industry: string | null;
  detailComplete: boolean;
  reportCount: number;
  sourceUpdatedAt: string | null;
}

export interface Overview {
  days: number;
  generatedAt: string;
  timeZone: string;
  counts: {
    companyTotal: number;
    reportTotal: number;
    detailCompleteTotal: number;
    newCompanies: number;
    newReports: number;
  };
  trend: { date: string; companies: number; reports: number }[];
  industries: { industry: string | null; count: number }[];
  recentCompanies: OverviewRecentCompany[];
}
