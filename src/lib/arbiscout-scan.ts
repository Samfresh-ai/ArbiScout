import type {
  BehaviorSignal,
  DataStatus,
  PersonalityRead,
  ScanCoverage,
  SecurityRisk,
  Severity,
  WalletActivity,
  WalletHolding,
  WalletScanReport,
} from "@/lib/arbiscout-types";

const BLOCKSCOUT_API_BASE = "https://arbitrum.blockscout.com/api/v2";
const ARBITRUM_RPC_URL = "https://arb1.arbitrum.io/rpc";

const STABLE_SYMBOLS = new Set([
  "USDC",
  "USDC.E",
  "USDT",
  "DAI",
  "LUSD",
  "USDE",
  "USDS",
  "USD+",
  "FDUSD",
]);

const MAJOR_SYMBOLS = new Set([
  "ETH",
  "WETH",
  "WBTC",
  "ARB",
  "USDC",
  "USDC.E",
  "USDT",
  "DAI",
]);

type AddressRef = {
  hash?: string;
  name?: string;
  is_contract?: boolean;
};

type BlockscoutAddressResponse = {
  hash?: string;
  coin_balance?: string;
  exchange_rate?: string;
  is_contract?: boolean;
  name?: string;
};

type BlockscoutCountersResponse = {
  transactions_count?: string;
  token_transfers_count?: string;
};

type BlockscoutTokenBalance = {
  value?: string;
  token?: {
    name?: string;
    symbol?: string;
    decimals?: string;
    exchange_rate?: string;
    type?: string;
  };
};

type BlockscoutTokenTransfer = {
  timestamp?: string;
  transaction_hash?: string;
  from?: AddressRef;
  to?: AddressRef;
  total?: {
    value?: string;
    decimals?: string;
  };
  token?: {
    name?: string;
    symbol?: string;
    decimals?: string;
    exchange_rate?: string;
    type?: string;
  };
};

type BlockscoutTokenTransfersResponse = {
  items?: BlockscoutTokenTransfer[];
};

type BlockscoutTransaction = {
  timestamp?: string;
  hash?: string;
  method?: string;
  from?: AddressRef;
  to?: AddressRef;
  value?: string;
};

type BlockscoutTransactionsResponse = {
  items?: BlockscoutTransaction[];
};

type NormalizedHolding = {
  symbol: string;
  name: string;
  amount: number;
  amountLabel: string;
  usdValue: number | null;
  usdLabel: string;
  kind: "native" | "stable" | "major" | "tail";
};

type ScanMetrics = {
  stableUsd: number;
  majorUsd: number;
  tailUsd: number;
  trackedUsd: number;
  tailCount: number;
  dustCount: number;
  topHolding: WalletHolding | null;
  latestActivityAt: Date | null;
  recentActivityCount: number;
  txCount: number | null;
  transferCount: number | null;
};

type FetchBundle = {
  addressInfo: BlockscoutAddressResponse | null;
  counters: BlockscoutCountersResponse | null;
  tokenBalances: BlockscoutTokenBalance[] | null;
  tokenTransfers: BlockscoutTokenTransfer[] | null;
  transactions: BlockscoutTransaction[] | null;
  nativeWei: bigint | null;
};

function normalizeAddress(address: string) {
  return address.trim().toLowerCase();
}

function safeNumber(value: string | number | null | undefined) {
  const parsed =
    typeof value === "number" ? value : value === undefined || value === null ? NaN : Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

function safeInt(value: string | number | null | undefined) {
  const parsed =
    typeof value === "number" ? value : value === undefined || value === null ? NaN : Number.parseInt(value, 10);

  return Number.isFinite(parsed) ? parsed : null;
}

function trimTrailingZeroes(input: string) {
  return input.replace(/\.?0+$/, "");
}

function formatUnits(rawValue: string, decimals: number, fractionDigits = 4) {
  const sanitized = rawValue.replace(/^0+/, "") || "0";

  if (decimals <= 0) {
    return sanitized;
  }

  const padded = sanitized.padStart(decimals + 1, "0");
  const whole = padded.slice(0, -decimals);
  const fraction = padded.slice(-decimals, -Math.max(decimals - fractionDigits, 0));

  if (!fraction || /^0+$/.test(fraction)) {
    return whole;
  }

  return trimTrailingZeroes(`${whole}.${fraction}`);
}

function formatTokenAmount(value: string, decimals: number, fractionDigits = 4) {
  return formatUnits(value, decimals, fractionDigits);
}

function formatEthFromWei(wei: bigint) {
  return formatUnits(wei.toString(), 18, 4);
}

function formatUsd(value: number | null) {
  if (value === null) {
    return "Unpriced";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 1000 ? 0 : 2,
  }).format(value);
}

function formatCompactUsd(value: number | null) {
  if (value === null) {
    return "Unpriced";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function percentLabel(value: number) {
  return `${Math.round(value * 100)}%`;
}

function shortAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function classifyHolding(symbol: string, kind: "native" | "token") {
  const upperSymbol = symbol.toUpperCase();

  if (kind === "native") {
    return "native" as const;
  }

  if (STABLE_SYMBOLS.has(upperSymbol)) {
    return "stable" as const;
  }

  if (MAJOR_SYMBOLS.has(upperSymbol)) {
    return "major" as const;
  }

  return "tail" as const;
}

function noteForHolding(kind: WalletHolding["kind"], shareOfTrackedValue: number | null) {
  if (shareOfTrackedValue !== null && shareOfTrackedValue >= 0.5) {
    return "This position is steering most of the wallet.";
  }

  if (kind === "stable") {
    return "Stable reserve capital parked on Arbitrum.";
  }

  if (kind === "major") {
    return "Liquid major exposure with cleaner exits than long-tail positions.";
  }

  if (kind === "tail") {
    return "Satellite exposure. Watch sizing, liquidity, and contract quality.";
  }

  return "Native gas and liquidity rail for the wallet.";
}

function relativeTimeLabel(date: Date) {
  const deltaMs = date.getTime() - Date.now();
  const deltaMinutes = Math.round(deltaMs / 60_000);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (Math.abs(deltaMinutes) < 60) {
    return formatter.format(deltaMinutes, "minute");
  }

  const deltaHours = Math.round(deltaMinutes / 60);
  if (Math.abs(deltaHours) < 48) {
    return formatter.format(deltaHours, "hour");
  }

  const deltaDays = Math.round(deltaHours / 24);
  return formatter.format(deltaDays, "day");
}

function timestampLabel(timestamp: string) {
  const date = new Date(timestamp);

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function addressLabel(reference: AddressRef | undefined, fallback: string) {
  if (!reference) {
    return fallback;
  }

  if (reference.name && reference.name.trim().length > 0) {
    return reference.name.trim();
  }

  if (reference.hash && reference.hash.length >= 10) {
    return shortAddress(reference.hash);
  }

  return fallback;
}

function asItemArray<T>(value: unknown): T[] | null {
  if (Array.isArray(value)) {
    return value as T[];
  }

  if (
    value !== null &&
    typeof value === "object" &&
    "items" in value &&
    Array.isArray((value as { items?: unknown }).items)
  ) {
    return (value as { items: T[] }).items;
  }

  return null;
}

async function fetchJson<T>(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
    signal: init?.signal ?? AbortSignal.timeout(12_000),
  });

  if (!response.ok) {
    throw new Error(`Request failed for ${url} with ${response.status}`);
  }

  return (await response.json()) as T;
}

async function fetchNativeBalanceWei(address: string) {
  const response = await fetch(ARBITRUM_RPC_URL, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "eth_getBalance",
      params: [address, "latest"],
    }),
    signal: AbortSignal.timeout(12_000),
  });

  if (!response.ok) {
    throw new Error(`RPC request failed with ${response.status}`);
  }

  const json = (await response.json()) as { result?: string };

  if (!json.result || !json.result.startsWith("0x")) {
    throw new Error("RPC response did not include a balance");
  }

  return BigInt(json.result);
}

async function fetchWalletBundle(address: string): Promise<FetchBundle> {
  const encodedAddress = encodeURIComponent(address);

  const [
    addressInfo,
    counters,
    tokenBalances,
    tokenTransfers,
    transactions,
    nativeWei,
  ] = await Promise.allSettled([
    fetchJson<BlockscoutAddressResponse>(`${BLOCKSCOUT_API_BASE}/addresses/${encodedAddress}`),
    fetchJson<BlockscoutCountersResponse>(
      `${BLOCKSCOUT_API_BASE}/addresses/${encodedAddress}/counters`,
    ),
    fetchJson<BlockscoutTokenBalance[] | { items?: BlockscoutTokenBalance[] }>(
      `${BLOCKSCOUT_API_BASE}/addresses/${encodedAddress}/token-balances`,
    ),
    fetchJson<BlockscoutTokenTransfer[] | BlockscoutTokenTransfersResponse>(
      `${BLOCKSCOUT_API_BASE}/addresses/${encodedAddress}/token-transfers?type=ERC-20`,
    ),
    fetchJson<BlockscoutTransaction[] | BlockscoutTransactionsResponse>(
      `${BLOCKSCOUT_API_BASE}/addresses/${encodedAddress}/transactions`,
    ),
    fetchNativeBalanceWei(address),
  ]);

  return {
    addressInfo: addressInfo.status === "fulfilled" ? addressInfo.value : null,
    counters: counters.status === "fulfilled" ? counters.value : null,
    tokenBalances:
      tokenBalances.status === "fulfilled" ? asItemArray(tokenBalances.value) : null,
    tokenTransfers:
      tokenTransfers.status === "fulfilled" ? asItemArray(tokenTransfers.value) : null,
    transactions:
      transactions.status === "fulfilled" ? asItemArray(transactions.value) : null,
    nativeWei: nativeWei.status === "fulfilled" ? nativeWei.value : null,
  };
}

function normalizeHoldings(bundle: FetchBundle, limitations: string[]) {
  const holdings: NormalizedHolding[] = [];
  const nativeRate = safeNumber(bundle.addressInfo?.exchange_rate);
  const nativeWei = bundle.nativeWei ?? (bundle.addressInfo?.coin_balance ? BigInt(bundle.addressInfo.coin_balance) : null);

  if (nativeWei !== null) {
    const nativeBalance = Number(formatEthFromWei(nativeWei));
    const nativeUsd = nativeRate === null ? null : nativeBalance * nativeRate;

    holdings.push({
      symbol: "ETH",
      name: "Ether",
      amount: nativeBalance,
      amountLabel: `${formatEthFromWei(nativeWei)} ETH`,
      usdValue: nativeUsd,
      usdLabel: formatUsd(nativeUsd),
      kind: "native",
    });
  } else {
    limitations.push("Live ETH balance could not be fetched from the public Arbitrum RPC.");
  }

  const tokenBalances = bundle.tokenBalances ?? [];

  for (const item of tokenBalances) {
    const token = item.token;
    const value = item.value ?? "0";

    if (!token || token.type !== "ERC-20" || value === "0") {
      continue;
    }

    const symbol = token.symbol?.trim() || "TOKEN";
    const name = token.name?.trim() || symbol;
    const decimals = safeInt(token.decimals) ?? 18;
    const amount = Number(formatTokenAmount(value, decimals, 6));

    if (!Number.isFinite(amount) || amount <= 0) {
      continue;
    }

    const exchangeRate = safeNumber(token.exchange_rate);
    const usdValue = exchangeRate === null ? null : amount * exchangeRate;

    holdings.push({
      symbol,
      name,
      amount,
      amountLabel: `${formatTokenAmount(value, decimals, 4)} ${symbol}`,
      usdValue,
      usdLabel: formatUsd(usdValue),
      kind: classifyHolding(symbol, "token"),
    });
  }

  const pricedHoldings = holdings.filter((holding) => holding.usdValue !== null);
  const trackedUsd = pricedHoldings.reduce(
    (sum, holding) => sum + (holding.usdValue ?? 0),
    0,
  );

  const mappedHoldings = holdings
    .sort((left, right) => {
      const leftValue = left.usdValue ?? left.amount;
      const rightValue = right.usdValue ?? right.amount;
      return rightValue - leftValue;
    })
    .slice(0, 8)
    .map<WalletHolding>((holding) => {
      const share =
        trackedUsd > 0 && holding.usdValue !== null ? holding.usdValue / trackedUsd : null;

      return {
        symbol: holding.symbol,
        name: holding.name,
        amountLabel: holding.amountLabel,
        usdValue: holding.usdValue,
        usdLabel: holding.usdLabel,
        shareOfTrackedValue: share,
        note: noteForHolding(holding.kind, share),
        kind: holding.kind,
      };
    });

  if (bundle.tokenBalances === null) {
    limitations.push(
      "Token balances were unavailable from Blockscout, so only the native ETH rail may be live.",
    );
  }

  if (trackedUsd === 0 && mappedHoldings.length > 0) {
    limitations.push(
      "Some token exchange rates were unavailable, so the tracked USD total may undercount long-tail holdings.",
    );
  }

  return {
    holdings: mappedHoldings,
    trackedUsd,
  };
}

function buildActivityFromTransfers(
  address: string,
  transfers: BlockscoutTokenTransfer[],
): WalletActivity[] {
  const normalized = normalizeAddress(address);

  return transfers
    .filter((item) => item.transaction_hash && item.timestamp && item.token)
    .slice(0, 5)
    .map((item) => {
      const token = item.token;
      const symbol = token?.symbol?.trim() || token?.name?.trim() || "token";
      const decimals = safeInt(item.total?.decimals ?? token?.decimals) ?? 18;
      const rawAmount = item.total?.value ?? "0";
      const amountLabel =
        rawAmount !== "0" ? `${formatTokenAmount(rawAmount, decimals, 4)} ${symbol}` : symbol;
      const isOutgoing = normalizeAddress(item.from?.hash ?? "") === normalized;
      const isIncoming = normalizeAddress(item.to?.hash ?? "") === normalized;
      const action = isOutgoing && !isIncoming ? "Sent" : isIncoming && !isOutgoing ? "Received" : "Moved";
      const counterparty = isOutgoing
        ? addressLabel(item.to, "another address")
        : addressLabel(item.from, "another address");

      return {
        hash: item.transaction_hash ?? "",
        timestamp: item.timestamp ?? "",
        timestampLabel: timestampLabel(item.timestamp ?? ""),
        title: `${action} ${amountLabel}`,
        detail: `${relativeTimeLabel(new Date(item.timestamp ?? ""))} with ${counterparty}.`,
      };
    });
}

function buildActivityFromTransactions(
  transactions: BlockscoutTransaction[],
): WalletActivity[] {
  return transactions
    .filter((item) => item.hash && item.timestamp)
    .slice(0, 5)
    .map((item) => {
      const method = item.method?.trim();
      const destination = addressLabel(item.to, "unknown destination");
      const title = method && method.length > 0 ? method : "Contract interaction";

      return {
        hash: item.hash ?? "",
        timestamp: item.timestamp ?? "",
        timestampLabel: timestampLabel(item.timestamp ?? ""),
        title,
        detail: `${relativeTimeLabel(new Date(item.timestamp ?? ""))} touching ${destination}.`,
      };
    });
}

function buildCoverage(bundle: FetchBundle): ScanCoverage {
  const nativeBalance: DataStatus =
    bundle.nativeWei !== null || Boolean(bundle.addressInfo?.coin_balance) ? "live" : "unavailable";

  const holdings: DataStatus =
    bundle.tokenBalances !== null
      ? nativeBalance === "live"
        ? "live"
        : "partial"
      : nativeBalance === "live"
        ? "partial"
        : "unavailable";

  const recentActivity: DataStatus =
    bundle.tokenTransfers !== null || bundle.transactions !== null ? "live" : "unavailable";

  return {
    nativeBalance,
    holdings,
    recentActivity,
  };
}

function computeMetrics(
  holdings: WalletHolding[],
  activity: WalletActivity[],
  counters: BlockscoutCountersResponse | null,
): ScanMetrics {
  const stableUsd = holdings.reduce(
    (sum, holding) =>
      holding.kind === "stable" && holding.usdValue !== null ? sum + holding.usdValue : sum,
    0,
  );
  const majorUsd = holdings.reduce(
    (sum, holding) =>
      holding.kind === "major" && holding.usdValue !== null ? sum + holding.usdValue : sum,
    0,
  );
  const tailUsd = holdings.reduce(
    (sum, holding) =>
      holding.kind === "tail" && holding.usdValue !== null ? sum + holding.usdValue : sum,
    0,
  );
  const trackedUsd = holdings.reduce(
    (sum, holding) => sum + (holding.usdValue ?? 0),
    0,
  );
  const tailCount = holdings.filter((holding) => holding.kind === "tail").length;
  const dustCount = holdings.filter(
    (holding) => holding.usdValue !== null && holding.usdValue < 100,
  ).length;
  const latestActivity = activity[0]?.timestamp ? new Date(activity[0].timestamp) : null;

  return {
    stableUsd,
    majorUsd,
    tailUsd,
    trackedUsd,
    tailCount,
    dustCount,
    topHolding: holdings[0] ?? null,
    latestActivityAt: latestActivity,
    recentActivityCount: activity.length,
    txCount: safeInt(counters?.transactions_count),
    transferCount: safeInt(counters?.token_transfers_count),
  };
}

function addRisk(
  risks: SecurityRisk[],
  severity: Severity,
  title: string,
  detail: string,
  action: string,
) {
  if (risks.some((risk) => risk.title === title)) {
    return;
  }

  risks.push({ severity, title, detail, action });
}

function buildRisks(
  holdings: WalletHolding[],
  metrics: ScanMetrics,
  coverage: ScanCoverage,
  limitations: string[],
): SecurityRisk[] {
  const risks: SecurityRisk[] = [];
  const topHolding = metrics.topHolding;
  const topHoldingShare = topHolding?.shareOfTrackedValue ?? null;

  if (topHolding !== null && topHoldingShare !== null && topHoldingShare >= 0.65) {
    addRisk(
      risks,
      topHolding.kind === "stable" ? "Moderate" : "High",
      `${topHolding.symbol} concentration`,
      `${percentLabel(topHoldingShare)} of the tracked wallet value sits in ${topHolding.symbol}. A single asset is deciding most of the outcome.`,
      "Confirm whether this is intentional treasury concentration or accidental one-name risk.",
    );
  }

  const stableShare = metrics.trackedUsd > 0 ? metrics.stableUsd / metrics.trackedUsd : 0;
  if (metrics.trackedUsd > 0 && stableShare < 0.15) {
    addRisk(
      risks,
      "Moderate",
      "Thin stable reserve",
      `Only ${percentLabel(stableShare)} of tracked value is sitting in stablecoins, so exits depend on market liquidity rather than a clean cash sleeve.`,
      "If this is an active wallet, keep a clearer reserve lane for resets and fees.",
    );
  }

  if (metrics.tailCount >= 3 || metrics.dustCount >= 3) {
    addRisk(
      risks,
      metrics.tailCount >= 5 ? "High" : "Moderate",
      "Long-tail clutter",
      `ArbiScout found ${metrics.tailCount} long-tail positions in the visible book and ${metrics.dustCount} low-value lines. Review quality before treating the wallet as cleanly diversified.`,
      "Cull stale or unsolicited tokens so risk review stays readable and intentional.",
    );
  }

  if (metrics.latestActivityAt !== null) {
    const daysSinceActivity = Math.max(
      0,
      Math.round((Date.now() - metrics.latestActivityAt.getTime()) / 86_400_000),
    );

    if (daysSinceActivity >= 30) {
      addRisk(
        risks,
        "Low",
        "Stale behavior read",
        `The latest surfaced movement is ${daysSinceActivity} day${daysSinceActivity === 1 ? "" : "s"} old, so recent intent may have changed.`,
        "Treat the balance read as live, but treat the behavior model as slower-moving.",
      );
    }
  }

  if (coverage.recentActivity !== "live") {
    addRisk(
      risks,
      "Low",
      "Activity coverage gap",
      "Recent token transfer history was not fully available, so behavior scoring is lighter than the balance read.",
      "Use the live holdings confidently, but read signals as partial until the explorer rail responds.",
    );
  }

  if (risks.length === 0) {
    addRisk(
      risks,
      "Low",
      "No immediate concentration alarm",
      "The visible wallet mix does not show a single obvious blow-up vector from concentration or wallet clutter.",
      "Keep watching new transfers, because clean inventory can still hide sloppy execution.",
    );
  }

  if (coverage.holdings !== "live") {
    limitations.push(
      "Security risks are still based on the live data that landed, but they may miss explorer-side holdings that failed to load.",
    );
  }

  return risks.slice(0, 3);
}

function buildSignals(
  holdings: WalletHolding[],
  metrics: ScanMetrics,
  focus: string,
): BehaviorSignal[] {
  const signals: BehaviorSignal[] = [];
  const stableShare = metrics.trackedUsd > 0 ? metrics.stableUsd / metrics.trackedUsd : 0;
  const majorShare = metrics.trackedUsd > 0 ? metrics.majorUsd / metrics.trackedUsd : 0;
  const tailShare = metrics.trackedUsd > 0 ? metrics.tailUsd / metrics.trackedUsd : 0;
  const topSymbols = holdings.slice(0, 3).map((holding) => holding.symbol).join(", ");

  if (metrics.trackedUsd > 0) {
    signals.push({
      title:
        stableShare >= 0.5
          ? "This wallet still thinks about exits before excitement."
          : stableShare <= 0.15
            ? "This wallet is living on beta, not on cash discipline."
            : "This wallet is balancing reserves and risk, but not quietly.",
      detail: `${percentLabel(stableShare)} of tracked value is in stables, ${percentLabel(majorShare)} sits in majors, and ${percentLabel(tailShare)} is in the tail. Top visible names: ${topSymbols || "none surfaced"}.`,
    });
  }

  if (metrics.latestActivityAt !== null) {
    signals.push({
      title:
        metrics.recentActivityCount >= 4
          ? "Recent movement is real enough to read, not ancient enough to ignore."
          : "The wallet moved recently, but not enough to mistake it for nonstop churn.",
      detail: `ArbiScout surfaced ${metrics.recentActivityCount} recent onchain activity items, with the latest ${relativeTimeLabel(metrics.latestActivityAt)}. This keeps the behavior read anchored in recent wallet movement.`,
    });
  } else {
    signals.push({
      title: "Behavior confidence is lighter than balance confidence.",
      detail:
        "The live balance rail responded better than the recent activity rail, so this read leans harder on inventory posture than on transaction cadence.",
    });
  }

  if (focus.trim().length > 0) {
    signals.push({
      title: "The scan stayed pointed at your question.",
      detail: `Focus asked: "${focus.trim()}". The strongest live answer is that the visible wallet posture reads ${stableShare >= 0.5 ? "reserve-first" : tailShare >= 0.25 ? "risk-hungry" : "mixed but manageable"}.`,
    });
  }

  return signals.slice(0, 3);
}

function buildPersonality(metrics: ScanMetrics, risks: SecurityRisk[]): PersonalityRead {
  const stableShare = metrics.trackedUsd > 0 ? metrics.stableUsd / metrics.trackedUsd : 0;
  const tailShare = metrics.trackedUsd > 0 ? metrics.tailUsd / metrics.trackedUsd : 0;
  const topHolding = metrics.topHolding;

  if (stableShare >= 0.55) {
    return {
      archetype: "Reserve-led operator",
      summary:
        "The wallet reads like someone who wants optionality intact before taking swings. It is closer to a reload stack than a constant thrill account.",
      caution: risks[0]?.action ?? "Do not let a clean reserve stack drift into opportunistic overtrading.",
      roast:
        "For a wallet that claims to be on offense, it spends an impressive amount of time dressed like cash.",
    };
  }

  if (tailShare >= 0.3) {
    return {
      archetype: "Narrative chaser",
      summary:
        "The book is willing to carry tail exposure and clutter, which usually means the operator values fresh upside more than a clean balance sheet.",
      caution: risks[0]?.action ?? "Cut weak tail exposure faster and keep a clearer survival lane.",
      roast:
        "This wallet calls it discovery. The balance sheet calls it a crowded group chat with bad contract hygiene.",
    };
  }

  if (topHolding?.kind === "major" || topHolding?.kind === "native") {
    return {
      archetype: "Major-asset allocator",
      summary:
        "The wallet is not pretending to be neutral. It prefers larger liquid names and accepts concentration when conviction feels earned.",
      caution: risks[0]?.action ?? "Keep the core book liquid enough to survive being wrong quickly.",
      roast:
        "This is what happens when conviction and concentration decide they are the same personality trait.",
    };
  }

  return {
    archetype: "Mixed-rotation wallet",
    summary:
      "The wallet mixes reserves, majors, and side bets without collapsing into either a pure treasury account or a pure casino account.",
    caution: risks[0]?.action ?? "Keep the reserve lane separate enough to matter when markets get ugly.",
    roast:
      "The wallet says it has range. The spreadsheet says it has commitment issues.",
  };
}

export async function buildWalletScanReport(
  address: string,
  focus: string,
): Promise<WalletScanReport> {
  const limitations: string[] = [];
  const bundle = await fetchWalletBundle(address);
  const coverage = buildCoverage(bundle);
  const { holdings, trackedUsd } = normalizeHoldings(bundle, limitations);
  const activity =
    bundle.tokenTransfers && bundle.tokenTransfers.length > 0
      ? buildActivityFromTransfers(address, bundle.tokenTransfers)
      : bundle.transactions
        ? buildActivityFromTransactions(bundle.transactions)
        : [];
  const metrics = computeMetrics(holdings, activity, bundle.counters);
  const risks = buildRisks(holdings, metrics, coverage, limitations);
  const signals = buildSignals(holdings, metrics, focus);
  const personality = buildPersonality(metrics, risks);

  const sourceLabel =
    coverage.holdings === "live" && coverage.recentActivity === "live"
      ? "Live Arbitrum wallet rails"
      : coverage.nativeBalance === "live"
        ? "Partially live wallet rails"
        : "Heuristic fallback rail";

  const sourceDetail =
    coverage.holdings === "live" && coverage.recentActivity === "live"
      ? "Native ETH balance, token holdings, and recent activity were fetched live at scan time."
      : coverage.nativeBalance === "live"
        ? "The scan landed live ETH balance and some explorer data, but parts of holdings or recent activity were incomplete."
        : "Public explorer rails did not fully respond, so the report is using lighter evidence than intended.";

  const totalTrackedValue = trackedUsd > 0 ? trackedUsd : null;
  const balanceHeadline =
    totalTrackedValue !== null
      ? formatCompactUsd(totalTrackedValue)
      : holdings[0]
        ? holdings[0].amountLabel
        : "Balance unavailable";

  const balanceDetail =
    totalTrackedValue !== null
      ? `${holdings.length} visible holdings tracked live on Arbitrum. Native rail: ${holdings.find((holding) => holding.kind === "native")?.amountLabel ?? "unavailable"}.`
      : "Tracked USD pricing is incomplete, so the headline falls back to the strongest live balance rail that responded.";

  if (activity.length === 0) {
    limitations.push(
      "Recent activity could not be surfaced from the explorer, so behavior notes lean more on current holdings than on transaction cadence.",
    );
  }

  return {
    address,
    focus: focus.trim(),
    scannedAt: new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date()),
    balanceHeadline,
    balanceDetail,
    overallBalanceUsd: totalTrackedValue,
    nativeBalanceLabel:
      holdings.find((holding) => holding.kind === "native")?.amountLabel ?? "Unavailable",
    totalHoldingsTracked: holdings.length,
    holdings,
    risks,
    signals,
    recentActivity: activity,
    personality,
    coverage,
    source: {
      label: sourceLabel,
      detail: sourceDetail,
    },
    limitations: Array.from(new Set(limitations)),
  };
}
