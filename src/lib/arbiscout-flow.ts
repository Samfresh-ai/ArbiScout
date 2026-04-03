import {
  demoWallets,
  missionTestWalletAddress,
  resolveWalletProfile,
  type Discovery,
  type WalletProfile,
} from "@/lib/arbiscout-demo";

export type DemoReport = {
  address: string;
  focus: string;
  profile: WalletProfile;
  scannedAt: string;
  sourceLabel: string;
  sourceDetail: string;
};

export type ScanStep = {
  label: string;
  detail: string;
  durationMs: number;
  channel: "system" | "bot" | "signal";
};

export type FeedEntry = {
  channel: "system" | "bot" | "signal";
  title: string;
  detail: string;
  state: "done" | "active";
};

export type ConsoleShellState = {
  mode: "intake" | "active" | "complete";
  eyebrow: string;
  title: string;
  detail: string;
  statusLabel: string;
};

function shortAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function createReport(address: string, focus: string): DemoReport {
  const normalizedAddress = address.trim().toLowerCase();
  const profile = resolveWalletProfile(address);
  const focusLine = focus.trim() || profile.focusHint;
  const isMissionWallet = normalizedAddress === missionTestWalletAddress.toLowerCase();
  const isCuratedWallet = demoWallets.some(
    (wallet) => wallet.address.toLowerCase() === normalizedAddress,
  );

  return {
    address: address.trim(),
    focus: focusLine,
    profile,
    scannedAt: new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date()),
    sourceLabel: isMissionWallet
      ? "Wallet-specific offline path"
      : isCuratedWallet
        ? "Curated dossier"
        : "Heuristic fallback",
    sourceDetail: isMissionWallet
      ? "Live chain fetch is not available in this local pass, so ArbiScout is using a dossier written specifically for this exact wallet to keep the investigation grounded during testing."
      : isCuratedWallet
        ? "This target maps to a curated dossier inside the local app, which keeps the scan flow deterministic while preserving a wallet-specific investigation rhythm."
        : "Live chain data is not available in this local pass. ArbiScout is falling back to the nearest behavior model so the console can still run a believable investigation flow.",
  };
}

export function buildScanSteps(report: DemoReport): ScanStep[] {
  return [
    {
      label: "Lock target signature",
      detail: `Target ${shortAddress(report.address)} accepted. Focus question: ${report.focus.toLowerCase()}.`,
      durationMs: 520,
      channel: "system",
    },
    {
      label: "Resolve source rail",
      detail: `${report.sourceLabel} engaged. ${report.sourceDetail}`,
      durationMs: 780,
      channel: "system",
    },
    {
      label: "Map wallet posture",
      detail: report.profile.activitySummary,
      durationMs: 880,
      channel: "bot",
    },
    {
      label: "Surface signal cluster",
      detail:
        report.profile.discoveries[0]?.detail ??
        "No meaningful discovery cluster has formed yet.",
      durationMs: 880,
      channel: "signal",
    },
    {
      label: "Assign operator archetype",
      detail: `${report.profile.archetype} leaning ${report.profile.confidence} from inventory shape, rhythm, and risk placement.`,
      durationMs: 740,
      channel: "bot",
    },
    {
      label: "Seal verdict and next move",
      detail:
        "Final verdict package is being sealed. Recommendations and caution remain withheld until the dossier unlocks.",
      durationMs: 720,
      channel: "signal",
    },
  ];
}

export function buildFeedEntries(
  report: DemoReport,
  steps: ScanStep[],
  completedSteps: number,
  scanState: "idle" | "scanning" | "complete",
): FeedEntry[] {
  const visibleSteps =
    scanState === "complete"
      ? steps.length
      : Math.min(steps.length, completedSteps + 1);

  const entries: FeedEntry[] = [
    {
      channel: "system",
      title: "Mission accepted",
      detail: `${shortAddress(report.address)} queued at ${report.scannedAt}.`,
      state: "done",
    },
    {
      channel: "system",
      title: "Source rail",
      detail: report.sourceDetail,
      state: "done",
    },
  ];

  for (let index = 0; index < visibleSteps; index += 1) {
    entries.push({
      channel: steps[index].channel,
      title: steps[index].label,
      detail: steps[index].detail,
      state:
        scanState === "scanning" && index === completedSteps ? "active" : "done",
    });
  }

  if (scanState === "complete") {
    entries.push({
      channel: "bot",
      title: "Dossier sealed",
      detail: `${report.profile.archetype}. ${report.profile.riskLevel} risk. ${report.profile.confidence} confidence.`,
      state: "done",
    });
  }

  return entries;
}

export function getConsoleShellState(
  report: DemoReport | null,
  scanState: "idle" | "scanning" | "complete",
): ConsoleShellState {
  if (report === null || scanState === "idle") {
    return {
      mode: "intake",
      eyebrow: "Mission intake",
      title:
        "Launch one wallet investigation, then let the console build the case in front of you.",
      detail:
        "ArbiScout now behaves like an active investigator. You set the target, optionally steer the question, and the dossier stays sealed until the scan actually runs.",
      statusLabel: "no dossier until launch",
    };
  }

  if (scanState === "complete") {
    return {
      mode: "complete",
      eyebrow: "Dossier unlocked",
      title: `${shortAddress(report.address)} cleared. Final dossier is now open.`,
      detail:
        "The intake state is closed. The bot has cleared the scan rail, surfaced findings, and unlocked the dossier for review.",
      statusLabel: "dossier unlocked",
    };
  }

  return {
    mode: "active",
    eyebrow: "Active investigation",
    title: `${shortAddress(report.address)} is under active investigation.`,
    detail:
      "The intake state is closed. ArbiScout is stepping through the investigation rail, surfacing findings in sequence, and keeping the final dossier sealed until the last gate clears.",
    statusLabel: "scan in motion",
  };
}

export function getProgressValue(
  steps: ScanStep[],
  completedSteps: number,
  hasCase: boolean,
  scanState: "idle" | "scanning" | "complete",
) {
  if (!hasCase || steps.length === 0) {
    return 0;
  }

  if (scanState === "complete") {
    return 100;
  }

  return Math.max(8, Math.round((completedSteps / steps.length) * 100));
}

export function getVisibleDiscoveries(
  report: DemoReport | null,
  completedSteps: number,
  scanState: "idle" | "scanning" | "complete",
): Discovery[] {
  if (report === null) {
    return [];
  }

  if (scanState === "complete") {
    return report.profile.discoveries;
  }

  return report.profile.discoveries.slice(
    0,
    Math.min(report.profile.discoveries.length, Math.max(0, completedSteps - 2)),
  );
}
