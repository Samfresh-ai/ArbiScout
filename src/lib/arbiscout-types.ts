export type Severity = "Low" | "Moderate" | "High";

export type DataStatus = "live" | "partial" | "heuristic" | "unavailable";

export type ScanCoverage = {
  nativeBalance: DataStatus;
  holdings: DataStatus;
  recentActivity: DataStatus;
};

export type ScanSource = {
  label: string;
  detail: string;
};

export type WalletHolding = {
  symbol: string;
  name: string;
  amountLabel: string;
  usdValue: number | null;
  usdLabel: string;
  shareOfTrackedValue: number | null;
  note: string;
  kind: "native" | "stable" | "major" | "tail";
};

export type WalletActivity = {
  hash: string;
  timestamp: string;
  timestampLabel: string;
  title: string;
  detail: string;
};

export type SecurityRisk = {
  severity: Severity;
  title: string;
  detail: string;
  action: string;
};

export type BehaviorSignal = {
  title: string;
  detail: string;
};

export type PersonalityRead = {
  archetype: string;
  summary: string;
  caution: string;
  roast: string;
};

export type WalletScanReport = {
  address: string;
  focus: string;
  scannedAt: string;
  balanceHeadline: string;
  balanceDetail: string;
  overallBalanceUsd: number | null;
  nativeBalanceLabel: string;
  totalHoldingsTracked: number;
  holdings: WalletHolding[];
  risks: SecurityRisk[];
  signals: BehaviorSignal[];
  recentActivity: WalletActivity[];
  personality: PersonalityRead;
  coverage: ScanCoverage;
  source: ScanSource;
  limitations: string[];
};
