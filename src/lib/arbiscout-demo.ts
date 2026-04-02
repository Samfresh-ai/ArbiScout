export type Severity = "Low" | "Moderate" | "High";

export type Holding = {
  asset: string;
  amount: string;
  usdValue: string;
  note: string;
};

export type ActivityItem = {
  protocol: string;
  action: string;
  timing: string;
  signal: string;
};

export type RiskFlag = {
  title: string;
  severity: Severity;
  detail: string;
};

export type Recommendation = {
  title: string;
  lane: string;
  reason: string;
};

export type ReasoningNote = {
  label: string;
  detail: string;
};

export type WalletProfile = {
  label: string;
  address: string;
  archetype: string;
  verdict: string;
  riskLevel: Severity;
  confidence: string;
  balanceUsd: string;
  pnlSignal: string;
  summary: string;
  activitySummary: string;
  focusHint: string;
  caution: string;
  notableHoldings: Holding[];
  recentActivity: ActivityItem[];
  riskFlags: RiskFlag[];
  recommendations: Recommendation[];
  reasoningNotes: ReasoningNote[];
};

export const demoWallets: WalletProfile[] = [
  {
    label: "Perps Desk",
    address: "0xA11CE0000000000000000000000000000BEEF11",
    archetype: "Perps trader",
    verdict: "Fast-moving derivatives wallet with disciplined profits, but leverage remains the main failure mode.",
    riskLevel: "Moderate",
    confidence: "82%",
    balanceUsd: "$184.2K",
    pnlSignal: "+14.8% realized over 30d",
    summary:
      "This wallet behaves like a repeat Arbitrum perps operator. Capital rotates through margin venues quickly, profit is skimmed back into stablecoins, and sizing expands during US session volatility.",
    activitySummary:
      "Recent flow shows repeated GMX and Vertex margin management, quick ETH beta expression, and limited experimentation outside the trading stack.",
    focusHint: "Check leverage discipline and idle collateral placement.",
    caution:
      "Conviction is not collateral discipline. One sloppy weekend position can erase a month of clean execution.",
    notableHoldings: [
      {
        asset: "USDC",
        amount: "74,400",
        usdValue: "$74.4K",
        note: "Dry powder parked between trading sessions.",
      },
      {
        asset: "WETH",
        amount: "23.1",
        usdValue: "$56.8K",
        note: "Directional beta plus margin collateral.",
      },
      {
        asset: "GMX",
        amount: "6,200",
        usdValue: "$28.2K",
        note: "Venue alignment and fee exposure.",
      },
    ],
    recentActivity: [
      {
        protocol: "GMX",
        action: "Reduced ETH long, recycled collateral into USDC.",
        timing: "4h ago",
        signal: "Shows active risk trimming rather than full de-risking.",
      },
      {
        protocol: "Vertex",
        action: "Topped up margin before NY open.",
        timing: "9h ago",
        signal: "Prefers execution liquidity around macro sessions.",
      },
      {
        protocol: "Camelot",
        action: "Swapped ARB rewards into WETH.",
        timing: "2d ago",
        signal: "Rewards are treated as trading inventory, not long-term holdings.",
      },
    ],
    riskFlags: [
      {
        title: "Leverage clustering",
        severity: "Moderate",
        detail:
          "Position sizing repeatedly expands around the same volatility windows, increasing correlation between ideas and liquidation risk.",
      },
      {
        title: "Venue concentration",
        severity: "Moderate",
        detail:
          "Most meaningful activity depends on a narrow set of perps venues, so operational or oracle issues would hit hard.",
      },
      {
        title: "Late-session risk appetite",
        severity: "Low",
        detail:
          "A pattern of adding size late in the day suggests occasional fatigue trades rather than pre-planned entries.",
      },
    ],
    recommendations: [
      {
        title: "Split treasury from execution",
        lane: "Move a fixed share of profits into a non-trading wallet weekly.",
        reason: "This reduces the chance of recent PnL being recycled into the next leveraged impulse.",
      },
      {
        title: "Deploy idle USDC only while flat",
        lane: "Use low-risk Arbitrum yield for excess collateral between sessions.",
        reason: "The wallet already keeps cash buffers; it should earn, but not compete with margin needs.",
      },
      {
        title: "Keep leverage bands explicit",
        lane: "Cap discretionary leverage escalation around known macro windows.",
        reason: "The current edge looks behavioral, not informational. A hard ceiling protects that edge.",
      },
    ],
    reasoningNotes: [
      {
        label: "Wallet read",
        detail: "Stablecoin buffers and margin venue overlap imply operator-style capital management, not passive exposure.",
      },
      {
        label: "Activity lens",
        detail: "Trades cluster around liquid market hours and collateral moves precede directional bets.",
      },
      {
        label: "Behavior call",
        detail: "Reward harvesting is secondary. The primary motive is repeated derivative expression.",
      },
    ],
  },
  {
    label: "Meme Hunter",
    address: "0xB0BA00000000000000000000000000000F00D42",
    archetype: "Meme trader",
    verdict: "High-churn speculative wallet chasing new pairs aggressively; upside exists, but contract and liquidity risk are elevated.",
    riskLevel: "High",
    confidence: "89%",
    balanceUsd: "$41.7K",
    pnlSignal: "Highly volatile, +3.2% net over 30d",
    summary:
      "This wallet hunts fast-moving narrative coins on Arbitrum. It rotates small to mid-size clips across fresh contracts, cuts weak runners quickly, and rarely holds conviction positions for long.",
    activitySummary:
      "The flow is dominated by Uniswap and Camelot memecoin entries, short hold times, and frequent exits back into WETH after liquidity thins.",
    focusHint: "Check rug risk, slippage discipline, and containment of core capital.",
    caution:
      "This wallet knows how to chase a candle. It does not always know when the candle is the exit liquidity.",
    notableHoldings: [
      {
        asset: "WETH",
        amount: "7.4",
        usdValue: "$18.1K",
        note: "Core reload asset between meme rotations.",
      },
      {
        asset: "ARB",
        amount: "8,600",
        usdValue: "$6.9K",
        note: "Governance token kept as a semi-stable bet on ecosystem beta.",
      },
      {
        asset: "PEPE-style basket",
        amount: "12 positions",
        usdValue: "$9.8K",
        note: "Spread across low-liquidity meme contracts and recent launches.",
      },
    ],
    recentActivity: [
      {
        protocol: "Uniswap",
        action: "Entered two new sub-$2M FDV meme pairs within 30 minutes.",
        timing: "2h ago",
        signal: "Strong appetite for early narrative velocity over confirmation.",
      },
      {
        protocol: "Camelot",
        action: "Exited a 5x runner into WETH in three clips.",
        timing: "11h ago",
        signal: "Profit-taking exists, but only after sharp moves.",
      },
      {
        protocol: "Custom token router",
        action: "Interacted with a newly deployed contract.",
        timing: "1d ago",
        signal: "Contract trust assumptions are weaker than the sizing suggests.",
      },
    ],
    riskFlags: [
      {
        title: "Fresh-contract exposure",
        severity: "High",
        detail:
          "The wallet repeatedly touches recently deployed tokens with thin verification and short LP histories.",
      },
      {
        title: "Slippage creep",
        severity: "Moderate",
        detail:
          "Entry sizes occasionally outrun pool depth, turning a good narrative read into poor execution.",
      },
      {
        title: "Core capital contamination",
        severity: "Moderate",
        detail:
          "WETH reload reserves and high-risk meme clips sit too close together, making losses bleed into core inventory.",
      },
    ],
    recommendations: [
      {
        title: "Quarantine high-risk entries",
        lane: "Route meme punts through a capped burner wallet.",
        reason: "The wallet already behaves like a scout account; formalizing the limit improves survivability.",
      },
      {
        title: "Tighten contract admission",
        lane: "Require stronger LP age and deployer hygiene before size goes above starter clips.",
        reason: "This flow is losing more to trust risk than to market direction.",
      },
      {
        title: "Sweep winners back to majors",
        lane: "Auto-rotate profits into WETH or USDC after predefined multiples.",
        reason: "The edge comes from speed. Keeping winnings in the same lane invites round-trips.",
      },
    ],
    reasoningNotes: [
      {
        label: "Wallet read",
        detail: "Balance composition points to a reload-and-rotate strategy rather than a treasury wallet.",
      },
      {
        label: "Activity lens",
        detail: "Short holding periods and rapid contract turnover fit meme momentum behavior.",
      },
      {
        label: "Behavior call",
        detail: "Execution is opportunistic and timing-sensitive, with limited patience for post-launch digestion.",
      },
    ],
  },
  {
    label: "Event Book",
    address: "0xC0DEC0000000000000000000000000000ACE777",
    archetype: "Prediction-market style",
    verdict: "Event-driven wallet leaning into probability trades and market-neutral parking, with the cleanest risk posture of the set.",
    riskLevel: "Low",
    confidence: "76%",
    balanceUsd: "$67.5K",
    pnlSignal: "+7.1% over 30d with low drawdown",
    summary:
      "This wallet behaves like an event and outcome trader. Exposure is staged around catalysts, idle capital is preserved, and positions are often paired or hedged rather than left naked.",
    activitySummary:
      "Recent moves look like catalyst-driven sizing, paired yes/no style positioning, and steady recycling of unused cash into low-risk lending.",
    focusHint: "Check event concentration, hedge discipline, and idle treasury usage.",
    caution:
      "Being early to a probability edge is useful. Being too proud to close a resolved narrative is not.",
    notableHoldings: [
      {
        asset: "USDC",
        amount: "38,900",
        usdValue: "$38.9K",
        note: "Primary inventory for event positioning and collateral.",
      },
      {
        asset: "WETH",
        amount: "8.6",
        usdValue: "$21.1K",
        note: "Macro hedge and liquid reserve.",
      },
      {
        asset: "Outcome basket",
        amount: "6 active tickets",
        usdValue: "$5.4K",
        note: "Small, catalyst-specific positions managed like a book.",
      },
    ],
    recentActivity: [
      {
        protocol: "Aave",
        action: "Parked idle USDC after trimming resolved event exposure.",
        timing: "6h ago",
        signal: "Treasury discipline is part of the strategy, not an afterthought.",
      },
      {
        protocol: "Outcome adapter",
        action: "Opened a paired catalyst trade with limited net delta.",
        timing: "18h ago",
        signal: "Behavior favors scenario pricing over raw momentum.",
      },
      {
        protocol: "Uniswap",
        action: "Bought WETH after a macro headline pullback.",
        timing: "3d ago",
        signal: "Uses liquid beta as a hedge sleeve, not the main thesis.",
      },
    ],
    riskFlags: [
      {
        title: "Catalyst stacking",
        severity: "Moderate",
        detail:
          "Several positions resolve in similar windows, which could create correlated exits if news surprises the whole book.",
      },
      {
        title: "Adapter dependency",
        severity: "Low",
        detail:
          "Outcome positions rely on niche rails and wrappers, so tooling and liquidity can degrade faster than majors.",
      },
      {
        title: "Narrative overstay",
        severity: "Low",
        detail:
          "Resolved catalysts are occasionally held a touch too long before being recycled into cash.",
      },
    ],
    recommendations: [
      {
        title: "Keep events laddered",
        lane: "Stagger exposure windows so one headline cannot force the whole book to reprice at once.",
        reason: "The wallet wins by structuring uncertainty, not by letting events synchronize.",
      },
      {
        title: "Codify exit clocks",
        lane: "Close or reduce catalyst trades on schedule, even when the thesis still feels right.",
        reason: "This profile is strongest when it behaves like a book, not a believer.",
      },
      {
        title: "Maintain reserve efficiency",
        lane: "Continue parking unused USDC in low-risk Arbitrum lending between events.",
        reason: "Idle capital management is already a strength and compounds the low-drawdown profile.",
      },
    ],
    reasoningNotes: [
      {
        label: "Wallet read",
        detail: "Large stablecoin share and limited long-tail token count indicate a controlled, thesis-led account.",
      },
      {
        label: "Activity lens",
        detail: "Positioning responds to catalysts and resolution windows rather than pure chart momentum.",
      },
      {
        label: "Behavior call",
        detail: "The wallet resembles a probability trader using Arbitrum as a fast execution and treasury layer.",
      },
    ],
  },
];

export function resolveWalletProfile(address: string): WalletProfile {
  const normalizedAddress = address.trim().toLowerCase();
  const exactMatch = demoWallets.find(
    (wallet) => wallet.address.toLowerCase() === normalizedAddress,
  );

  if (exactMatch) {
    return exactMatch;
  }

  const fallbackHex = normalizedAddress.at(-1) ?? "0";
  const bucket = Number.parseInt(fallbackHex, 16);
  const walletIndex = Number.isNaN(bucket) ? 0 : bucket % demoWallets.length;

  return demoWallets[walletIndex];
}
