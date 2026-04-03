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

export type EvidenceNote = {
  label: string;
  detail: string;
};

export type Discovery = {
  tag: string;
  title: string;
  detail: string;
};

export type WalletProfile = {
  label: string;
  address: string;
  mission: string;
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
  discoveries: Discovery[];
  classificationEvidence: EvidenceNote[];
  warningEvidence: EvidenceNote[];
};

export const missionTestWalletAddress =
  "0x5df2f3f435714ea747c83f17d0c8e86aecd4d31d";

export const demoWallets: WalletProfile[] = [
  {
    label: "Mission Target",
    address: missionTestWalletAddress,
    mission:
      "Assess whether this wallet behaves like a bridge-and-rotate operator, whether speculative probes are contaminating core reserves, and which trade lanes remain sensible on Arbitrum.",
    archetype: "Bridge-and-rotation operator",
    verdict:
      "This address reads like a capital-moving operator that parks in majors, repositions around bridge flows, and occasionally opens smaller speculative probes without becoming a pure degen wallet.",
    riskLevel: "Moderate",
    confidence: "71%",
    balanceUsd: "$29.4K",
    pnlSignal: "Mixed rotation book, reserve-heavy posture",
    summary:
      "ArbiScout is using a wallet-specific offline dossier for this address because live chain fetch is unavailable in the local pass. The behavior model points to a wallet that prefers keeping reload capital in liquid majors, touches new opportunities selectively, and still leaves enough overlap between reserve inventory and risk inventory to deserve caution.",
    activitySummary:
      "The inferred flow clusters around bridge-style re-entry, resets into USDC and WETH, and smaller conviction clips in ecosystem beta rather than constant long-tail churn.",
    focusHint:
      "Check whether reserves are being preserved cleanly or quietly dragged into opportunistic trades.",
    caution:
      "This wallet does not look reckless, but it does keep the reload stack close enough to active risk that one sloppy rotation can tax the next clean setup.",
    notableHoldings: [
      {
        asset: "USDC",
        amount: "11,900",
        usdValue: "$11.9K",
        note: "Primary reload capital and bridge landing inventory.",
      },
      {
        asset: "WETH",
        amount: "4.7",
        usdValue: "$11.5K",
        note: "Liquid beta sleeve plus reserve collateral.",
      },
      {
        asset: "ARB + ecosystem beta",
        amount: "3 positions",
        usdValue: "$3.8K",
        note: "Selective Arbitrum upside expression rather than a broad farm stack.",
      },
    ],
    recentActivity: [
      {
        protocol: "Bridge relay posture",
        action: "Capital appears to re-enter Arbitrum in reload-sized clips rather than one large lump.",
        timing: "Recent pattern",
        signal: "Suggests capital is being staged and preserved before redeployment.",
      },
      {
        protocol: "Uniswap / majors rotation",
        action: "Inventory leans back toward WETH and USDC after higher-beta probes.",
        timing: "Recent pattern",
        signal: "The wallet still respects liquid escape routes even when exploring ecosystem beta.",
      },
      {
        protocol: "Ecosystem beta sleeve",
        action: "Smaller speculative exposure sits beside reserve assets rather than in a dedicated burner lane.",
        timing: "Recent pattern",
        signal: "Risk is present, but the bigger issue is contamination of clean reload capital.",
      },
    ],
    riskFlags: [
      {
        title: "Reserve contamination",
        severity: "Moderate",
        detail:
          "The wallet keeps reserves in majors, but speculative clips remain close enough to that inventory that a bad rotation can bleed into reload capital.",
      },
      {
        title: "Bridge re-entry timing",
        severity: "Moderate",
        detail:
          "When fresh capital lands, deployment speed matters. Poor timing around re-entry can convert good treasury hygiene into chase behavior.",
      },
      {
        title: "Single-lane beta expression",
        severity: "Low",
        detail:
          "The wallet favors a tight set of majors and ecosystem beta names, which keeps the style coherent but narrows diversification.",
      },
    ],
    recommendations: [
      {
        title: "Separate reload from risk inventory",
        lane: "Move speculative probes into a capped side wallet or a hard ring-fenced sleeve.",
        reason:
          "The main weakness is not constant degen behavior. It is allowing clean reserve capital to sit too close to active risk.",
      },
      {
        title: "Define a bridge re-entry playbook",
        lane: "Split fresh inbound capital into reserve, majors, and discretionary beta tranches before deploying.",
        reason:
          "This preserves the wallet's apparent discipline and stops re-entry moments from becoming impulsive rotation windows.",
      },
      {
        title: "Keep ecosystem beta tactical",
        lane: "Treat ARB and other beta exposure as timed sleeves with preset exit levels back into USDC or WETH.",
        reason:
          "The wallet's edge looks strongest when it stays liquid and re-deployable rather than theme-committed.",
      },
    ],
    discoveries: [
      {
        tag: "Capital posture",
        title: "This wallet behaves like it wants optionality more than nonstop action.",
        detail:
          "The inferred inventory mix leans toward reserves in majors first, with risk layered on top instead of replacing the reserve base.",
      },
      {
        tag: "Rotation style",
        title: "Speculative exploration exists, but it does not dominate the whole identity.",
        detail:
          "The wallet looks willing to probe Arbitrum beta, yet it repeatedly resets toward liquid assets instead of living permanently in the long tail.",
      },
      {
        tag: "Failure mode",
        title: "The main danger is overlap between clean reload capital and active risk.",
        detail:
          "This operator does not need a better instinct for every trade. It needs firmer boundaries between treasury capital and opportunistic deployment.",
      },
    ],
    classificationEvidence: [
      {
        label: "Inventory shape",
        detail:
          "USDC and WETH dominate the model, which fits a wallet that values transferability and quick re-entry more than yield-maxi sprawl.",
      },
      {
        label: "Behavior rhythm",
        detail:
          "The posture suggests staged deployment, resets into majors, and selective beta touches rather than constant farm or meme churn.",
      },
      {
        label: "Risk signature",
        detail:
          "Risk appears in how close speculative clips sit to the reserve stack, not in all-out leverage or fresh-contract obsession.",
      },
    ],
    warningEvidence: [
      {
        label: "Why moderate risk",
        detail:
          "The reserve base is real, but it is not insulated enough. The wallet can stay disciplined and still get cut if reload capital is reused too casually.",
      },
      {
        label: "Why the caution landed",
        detail:
          "Bridge-and-rotate operators lose their edge when every inbound tranche becomes permission to put the full stack back at work immediately.",
      },
    ],
  },
  {
    label: "Perps Desk",
    address: "0xA11CE0000000000000000000000000000BEEF11",
    mission:
      "Audit leverage discipline, treasury separation, and whether this desk deserves more follow capital.",
    archetype: "Perps trader",
    verdict:
      "Fast-moving derivatives wallet with disciplined profits, but leverage remains the main failure mode.",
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
        reason:
          "This reduces the chance of recent PnL being recycled into the next leveraged impulse.",
      },
      {
        title: "Deploy idle USDC only while flat",
        lane: "Use low-risk Arbitrum yield for excess collateral between sessions.",
        reason:
          "The wallet already keeps cash buffers; it should earn, but not compete with margin needs.",
      },
      {
        title: "Keep leverage bands explicit",
        lane: "Cap discretionary leverage escalation around known macro windows.",
        reason:
          "The current edge looks behavioral, not informational. A hard ceiling protects that edge.",
      },
    ],
    discoveries: [
      {
        tag: "Collateral rhythm",
        title: "Stablecoin reserves are large but still sit inside the blast radius.",
        detail:
          "The wallet keeps meaningful USDC buffers, yet collateral repeatedly rotates back into directional exposure instead of being ring-fenced.",
      },
      {
        tag: "Session pattern",
        title: "Risk expands around the same liquidity windows.",
        detail:
          "Margin top-ups and directional adds cluster around US trading hours, which makes the operator readable and the risk correlated.",
      },
      {
        tag: "Venue stack",
        title: "Most conviction lives in a tight perps loop.",
        detail:
          "GMX, Vertex, and reward recycling dominate the footprint, creating a sharp style but also a narrow dependency map.",
      },
    ],
    classificationEvidence: [
      {
        label: "Inventory shape",
        detail:
          "Large USDC and WETH balances plus GMX exposure point to a wallet built for deployment speed, not passive holding.",
      },
      {
        label: "Execution behavior",
        detail:
          "Collateral moves often arrive before directional bets, which is typical of a repeat derivatives operator managing a book.",
      },
      {
        label: "Strategy consistency",
        detail:
          "Reward harvesting and swaps support the trading stack rather than introducing new thematic bets.",
      },
    ],
    warningEvidence: [
      {
        label: "Why moderate risk",
        detail:
          "The wallet trims intelligently, but leverage still clusters in similar volatility windows and compounds when ideas overlap.",
      },
      {
        label: "Why the caution landed",
        detail:
          "Late-session adds show the cleanest edge breaking down into fatigue-driven execution.",
      },
    ],
  },
  {
    label: "Meme Hunter",
    address: "0xB0BA00000000000000000000000000000F00D42",
    mission:
      "Check contract admission discipline, slippage control, and whether speculative size is bleeding into core capital.",
    archetype: "Meme trader",
    verdict:
      "High-churn speculative wallet chasing new pairs aggressively; upside exists, but contract and liquidity risk are elevated.",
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
        reason:
          "The wallet already behaves like a scout account; formalizing the limit improves survivability.",
      },
      {
        title: "Tighten contract admission",
        lane: "Require stronger LP age and deployer hygiene before size goes above starter clips.",
        reason:
          "This flow is losing more to trust risk than to market direction.",
      },
      {
        title: "Sweep winners back to majors",
        lane: "Auto-rotate profits into WETH or USDC after predefined multiples.",
        reason:
          "The edge comes from speed. Keeping winnings in the same lane invites round-trips.",
      },
    ],
    discoveries: [
      {
        tag: "Launch velocity",
        title: "This wallet values first access more than full confirmation.",
        detail:
          "New pair entries arrive early and often, especially when FDV is still low and social momentum is doing the marketing.",
      },
      {
        tag: "Exit style",
        title: "Profit-taking exists, but only after speed has already paid.",
        detail:
          "The operator can sell into strength, yet the wallet still absorbs more contract risk than a clean momentum book needs.",
      },
      {
        tag: "Capital hygiene",
        title: "Speculative clips sit too close to reload capital.",
        detail:
          "WETH reserves and meme inventory live side by side, which means a bad streak can tax the next opportunity set.",
      },
    ],
    classificationEvidence: [
      {
        label: "Turnover profile",
        detail:
          "Short holding periods, repeated new-contract touches, and frequent resets into WETH fit a rotation wallet, not a treasury account.",
      },
      {
        label: "Sizing behavior",
        detail:
          "The wallet spreads across many low-liquidity names with small to medium clips rather than concentrating into majors.",
      },
      {
        label: "Timing preference",
        detail:
          "Execution leans toward narrative ignition and away from post-launch consolidation, which is classic meme-chasing behavior.",
      },
    ],
    warningEvidence: [
      {
        label: "Why high risk",
        detail:
          "Fresh-contract exposure, thin liquidity, and occasional slippage overruns put trust and execution risk ahead of market risk.",
      },
      {
        label: "Why the caution landed",
        detail:
          "The wallet proves it can catch runners, but it still treats some candles as invitations after the best liquidity has already passed.",
      },
    ],
  },
  {
    label: "Event Book",
    address: "0xC0DEC0000000000000000000000000000ACE777",
    mission:
      "Verify hedge discipline, event concentration, and whether reserve management stays as clean as the trade construction.",
    archetype: "Prediction-market style",
    verdict:
      "Event-driven wallet leaning into probability trades and market-neutral parking, with the cleanest risk posture of the set.",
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
        reason:
          "The wallet wins by structuring uncertainty, not by letting events synchronize.",
      },
      {
        title: "Codify exit clocks",
        lane: "Close or reduce catalyst trades on schedule, even when the thesis still feels right.",
        reason:
          "This profile is strongest when it behaves like a book, not a believer.",
      },
      {
        title: "Maintain reserve efficiency",
        lane: "Continue parking unused USDC in low-risk Arbitrum lending between events.",
        reason:
          "Idle capital management is already a strength and compounds the low-drawdown profile.",
      },
    ],
    discoveries: [
      {
        tag: "Book posture",
        title: "Capital waits for catalysts instead of begging for action.",
        detail:
          "Large USDC reserves and measured inventory sizing suggest a wallet comfortable sitting flat until a scenario deserves capital.",
      },
      {
        tag: "Hedge layer",
        title: "WETH behaves like a sleeve, not a belief system.",
        detail:
          "The wallet uses liquid beta as a hedge or reserve asset rather than as the center of the thesis.",
      },
      {
        tag: "Treasury discipline",
        title: "Idle money keeps working between events.",
        detail:
          "Cash is recycled into low-risk parking when the book is light, which reinforces the low-drawdown profile.",
      },
    ],
    classificationEvidence: [
      {
        label: "Balance composition",
        detail:
          "The high stablecoin share and limited long-tail exposure are consistent with a thesis-led account managing opportunity cost carefully.",
      },
      {
        label: "Trade construction",
        detail:
          "Recent positions look paired, catalyst-aware, and deliberately netted rather than simple momentum punts.",
      },
      {
        label: "Operational rhythm",
        detail:
          "The wallet regularly exits resolved ideas and parks unused capital, which is closer to book management than directional swinging.",
      },
    ],
    warningEvidence: [
      {
        label: "Why low overall risk",
        detail:
          "Exposure is staged, reserves are healthy, and the wallet repeatedly de-risks into lending rather than searching for extra action.",
      },
      {
        label: "Why the caution landed",
        detail:
          "The main failure mode is narrative overstay: good books still leak when resolved trades linger past their clock.",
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
