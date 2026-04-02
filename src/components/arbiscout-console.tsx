"use client";

import {
  startTransition,
  useEffect,
  useEffectEvent,
  useState,
  type ReactNode,
} from "react";
import {
  demoWallets,
  resolveWalletProfile,
  type RiskFlag,
  type Severity,
  type WalletProfile,
} from "@/lib/arbiscout-demo";

type DemoReport = {
  address: string;
  focus: string;
  profile: WalletProfile;
  scannedAt: string;
};

type ScanStep = {
  label: string;
  detail: string;
  durationMs: number;
};

const walletAddressPattern = /^0x[a-fA-F0-9]{40}$/;

function shortAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function buildScanSteps(profile: WalletProfile, focus: string): ScanStep[] {
  const focusLine = focus.trim();

  return [
    {
      label: "Read wallet",
      detail: `Resolved ${shortAddress(profile.address)} on Arbitrum and matched its capital shape.`,
      durationMs: 450,
    },
    {
      label: "Inspect activity",
      detail: profile.activitySummary,
      durationMs: 650,
    },
    {
      label: "Classify behavior",
      detail: `Pattern fit points to a ${profile.archetype.toLowerCase()} with ${profile.confidence} confidence.`,
      durationMs: 550,
    },
    {
      label: "Flag risk",
      detail: profile.riskFlags[0]?.detail ?? "No material risk flag found.",
      durationMs: 600,
    },
    {
      label: "Recommend action",
      detail:
        focusLine.length > 0
          ? `Biasing the output toward: ${focusLine}`
          : profile.recommendations[0]?.lane ?? "No next action generated.",
      durationMs: 500,
    },
  ];
}

function createReport(address: string, focus: string): DemoReport {
  const profile = resolveWalletProfile(address);

  return {
    address,
    focus,
    profile,
    scannedAt: new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date()),
  };
}

function severityTone(severity: Severity) {
  if (severity === "High") {
    return "bg-red-500/12 text-red-800 ring-red-500/30";
  }

  if (severity === "Moderate") {
    return "bg-amber-400/16 text-amber-900 ring-amber-500/30";
  }

  return "bg-emerald-500/12 text-emerald-800 ring-emerald-500/30";
}

function reportTone(riskLevel: Severity) {
  if (riskLevel === "High") {
    return "from-red-950 via-slate-950 to-zinc-950";
  }

  if (riskLevel === "Moderate") {
    return "from-slate-950 via-stone-950 to-emerald-950";
  }

  return "from-slate-950 via-teal-950 to-emerald-950";
}

function DetailCard({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] border border-black/10 bg-white/88 p-5 shadow-[0_16px_50px_rgba(15,23,42,0.08)] backdrop-blur">
      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
        {eyebrow}
      </p>
      <h3 className="mt-2 text-lg font-semibold text-slate-950">{title}</h3>
      <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
        {children}
      </div>
    </section>
  );
}

function SeverityPill({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ${severityTone(
        severity,
      )}`}
    >
      {severity} risk
    </span>
  );
}

function StepIndicator({
  index,
  label,
  detail,
  state,
}: {
  index: number;
  label: string;
  detail: string;
  state: "done" | "active" | "pending";
}) {
  const stateStyles =
    state === "done"
      ? "border-emerald-500/30 bg-emerald-500/12"
      : state === "active"
        ? "border-sky-500/40 bg-sky-500/10 scan-beam"
        : "border-black/8 bg-white/70";

  const dotStyles =
    state === "done"
      ? "bg-emerald-500"
      : state === "active"
        ? "bg-sky-500"
        : "bg-slate-300";

  return (
    <div className={`rounded-[22px] border p-4 transition-all ${stateStyles}`}>
      <div className="flex items-center gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${dotStyles}`}
        >
          {index + 1}
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-950">{label}</p>
          <p className="mt-1 text-sm leading-6 text-slate-600">{detail}</p>
        </div>
      </div>
    </div>
  );
}

function RiskRow({ flag }: { flag: RiskFlag }) {
  return (
    <div className="rounded-[20px] border border-black/8 bg-slate-50/85 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-950">{flag.title}</p>
        <SeverityPill severity={flag.severity} />
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{flag.detail}</p>
    </div>
  );
}

export default function ArbiScoutConsole() {
  const initialFocus = demoWallets[0].focusHint;
  const initialReport = createReport(demoWallets[0].address, initialFocus);
  const [addressInput, setAddressInput] = useState(initialReport.address);
  const [focusInput, setFocusInput] = useState(initialReport.focus);
  const [report, setReport] = useState<DemoReport>(initialReport);
  const [activeReport, setActiveReport] = useState<DemoReport>(initialReport);
  const [scanSteps, setScanSteps] = useState<ScanStep[]>(
    buildScanSteps(initialReport.profile, initialFocus),
  );
  const [completedSteps, setCompletedSteps] = useState(scanSteps.length);
  const [scanState, setScanState] = useState<"idle" | "scanning" | "complete">(
    "complete",
  );
  const [inputError, setInputError] = useState("");

  const finishScan = useEffectEvent(() => {
    startTransition(() => {
      setReport(activeReport);
      setCompletedSteps(scanSteps.length);
      setScanState("complete");
    });
  });

  useEffect(() => {
    if (scanState !== "scanning") {
      return;
    }

    if (completedSteps >= scanSteps.length) {
      finishScan();
      return;
    }

    const timer = window.setTimeout(() => {
      setCompletedSteps((current) => current + 1);
    }, scanSteps[completedSteps].durationMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [completedSteps, scanState, scanSteps]);

  const displayedReport = scanState === "scanning" ? activeReport : report;

  function startScan(nextAddress: string, nextFocus: string) {
    const trimmedAddress = nextAddress.trim();
    const trimmedFocus = nextFocus.trim();

    if (!walletAddressPattern.test(trimmedAddress)) {
      setInputError("Enter a valid wallet address to run the scan.");
      return;
    }

    const nextReport = createReport(trimmedAddress, trimmedFocus);

    setInputError("");
    setActiveReport(nextReport);
    setScanSteps(buildScanSteps(nextReport.profile, trimmedFocus));
    setCompletedSteps(0);
    setScanState("scanning");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startScan(addressInput, focusInput);
  }

  function loadDemoWallet(wallet: WalletProfile) {
    setAddressInput(wallet.address);
    setFocusInput(wallet.focusHint);
    startScan(wallet.address, wallet.focusHint);
  }

  return (
    <section className="agent-grid mt-12 items-start">
      <div className="rounded-[32px] border border-black/10 bg-white/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur xl:sticky xl:top-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-500">
              Wallet Console
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Scan one Arbitrum wallet like an operator.
            </h2>
          </div>
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-800">
            Wallet investigator mode
          </span>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Wallet address
            </span>
            <input
              className="mt-2 w-full rounded-[18px] border border-black/10 bg-slate-950 px-4 py-3 font-mono text-sm text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-300/30"
              value={addressInput}
              onChange={(event) => setAddressInput(event.target.value)}
              placeholder="0x..."
              spellCheck={false}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Optional focus
            </span>
            <textarea
              className="mt-2 min-h-28 w-full rounded-[18px] border border-black/10 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-300/30"
              value={focusInput}
              onChange={(event) => setFocusInput(event.target.value)}
              placeholder="What should ArbiScout inspect?"
            />
          </label>

          <button
            type="submit"
            className="flex w-full items-center justify-center rounded-[18px] bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            disabled={scanState === "scanning"}
          >
            {scanState === "scanning" ? "Scanning wallet..." : "Run wallet scan"}
          </button>

          {inputError ? (
            <p className="rounded-[16px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {inputError}
            </p>
          ) : null}
        </form>

        <div className="mt-8">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-950">Demo wallets</p>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
              3 archetypes
            </p>
          </div>
          <div className="mt-3 space-y-3">
            {demoWallets.map((wallet) => (
              <button
                key={wallet.address}
                type="button"
                onClick={() => loadDemoWallet(wallet)}
                className="flex w-full items-start justify-between rounded-[20px] border border-black/8 bg-slate-50/80 px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    {wallet.label}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {wallet.archetype}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {shortAddress(wallet.address)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-[26px] border border-black/8 bg-slate-50/75 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
            Agent trace
          </p>
          <div className="mt-4 space-y-3">
            {scanSteps.map((step, index) => {
              const state =
                index < completedSteps
                  ? "done"
                  : index === completedSteps && scanState === "scanning"
                    ? "active"
                    : scanState === "complete"
                      ? "done"
                      : "pending";

              return (
                <StepIndicator
                  key={step.label}
                  index={index}
                  label={step.label}
                  detail={step.detail}
                  state={state}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <section
          className={`relative overflow-hidden rounded-[34px] bg-gradient-to-br ${reportTone(
            displayedReport.profile.riskLevel,
          )} p-6 text-white shadow-[0_28px_90px_rgba(15,23,42,0.18)]`}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(148,163,184,0.22),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(45,212,191,0.18),transparent_24%)]" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/75">
                ArbiScout verdict
              </span>
              <span className="rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-white/85">
                {displayedReport.profile.archetype}
              </span>
              <span className="rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-white/85">
                {displayedReport.profile.confidence} confidence
              </span>
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(220px,0.7fr)]">
              <div>
                <h3 className="max-w-3xl text-3xl font-semibold leading-tight text-white">
                  {scanState === "scanning"
                    ? "Compiling wallet verdict..."
                    : displayedReport.profile.verdict}
                </h3>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-white/72">
                  {displayedReport.profile.summary}
                </p>
              </div>

              <div className="rounded-[26px] border border-white/10 bg-black/16 p-4 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-[0.24em] text-white/55">
                  Scan target
                </p>
                <p className="mt-3 font-mono text-sm text-white/90">
                  {shortAddress(displayedReport.address)}
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-white/55">
                      Wallet balance
                    </p>
                    <p className="mt-2 text-xl font-semibold">
                      {displayedReport.profile.balanceUsd}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-white/55">
                      Scan time
                    </p>
                    <p className="mt-2 text-sm text-white/80">
                      {displayedReport.scannedAt}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-white/55">
                      PnL / posture
                    </p>
                    <p className="mt-2 text-sm text-white/80">
                      {displayedReport.profile.pnlSignal}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-white/55">
                      Focus lens
                    </p>
                    <p className="mt-2 text-sm text-white/80">
                      {displayedReport.focus || displayedReport.profile.focusHint}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="card-grid">
          <DetailCard title="Wallet summary" eyebrow="Overview">
            <p>{displayedReport.profile.summary}</p>
            <div className="rounded-[20px] border border-black/8 bg-slate-50/85 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                Primary read
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {displayedReport.profile.activitySummary}
              </p>
            </div>
          </DetailCard>

          <DetailCard title="Balances and holdings" eyebrow="Inventory">
            {displayedReport.profile.notableHoldings.map((holding) => (
              <div
                key={holding.asset}
                className="rounded-[20px] border border-black/8 bg-slate-50/85 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      {holding.asset}
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-500">
                      {holding.amount}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-slate-950">
                    {holding.usdValue}
                  </p>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {holding.note}
                </p>
              </div>
            ))}
          </DetailCard>

          <DetailCard title="Recent activity" eyebrow="Flow">
            {displayedReport.profile.recentActivity.map((item) => (
              <div
                key={`${item.protocol}-${item.action}`}
                className="rounded-[20px] border border-black/8 bg-slate-50/85 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      {item.protocol}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {item.action}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
                    {item.timing}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {item.signal}
                </p>
              </div>
            ))}
          </DetailCard>

          <DetailCard title="Risk flags" eyebrow="Safety">
            <div className="flex items-center justify-between gap-4 rounded-[20px] border border-black/8 bg-slate-50/85 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-950">
                  Current risk posture
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Ranked from wallet behavior, venue mix, and execution patterns.
                </p>
              </div>
              <SeverityPill severity={displayedReport.profile.riskLevel} />
            </div>
            {displayedReport.profile.riskFlags.map((flag) => (
              <RiskRow key={flag.title} flag={flag} />
            ))}
          </DetailCard>

          <DetailCard
            title="Next actions and trade lanes"
            eyebrow="Recommendations"
          >
            {displayedReport.profile.recommendations.map((recommendation) => (
              <div
                key={recommendation.title}
                className="rounded-[20px] border border-black/8 bg-slate-50/85 p-4"
              >
                <p className="text-sm font-semibold text-slate-950">
                  {recommendation.title}
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {recommendation.reason}
                </p>
                <p className="mt-3 rounded-[16px] bg-white px-3 py-2 font-mono text-xs text-slate-500">
                  Lane: {recommendation.lane}
                </p>
              </div>
            ))}
          </DetailCard>

          <DetailCard title="Reasoning and caution" eyebrow="Agent notes">
            {displayedReport.profile.reasoningNotes.map((note) => (
              <div
                key={note.label}
                className="rounded-[20px] border border-black/8 bg-slate-50/85 p-4"
              >
                <p className="text-sm font-semibold text-slate-950">
                  {note.label}
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {note.detail}
                </p>
              </div>
            ))}
            <div className="rounded-[22px] border border-amber-300/50 bg-amber-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-800">
                Caution
              </p>
              <p className="mt-3 text-sm leading-6 text-amber-950">
                {displayedReport.profile.caution}
              </p>
            </div>
          </DetailCard>
        </div>
      </div>
    </section>
  );
}
