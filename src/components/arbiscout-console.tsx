"use client";

import {
  startTransition,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  DataStatus,
  SecurityRisk,
  Severity,
  WalletActivity,
  WalletHolding,
  WalletScanReport,
} from "@/lib/arbiscout-types";

const missionTestWalletAddress =
  "0x5df2f3f435714ea747c83f17d0c8e86aecd4d31d";

const walletAddressPattern = /^0x[a-fA-F0-9]{40}$/;

const scanStages = [
  {
    agent: "Chain Reader",
    label: "Locking the target and checking the native balance rail.",
    trace: "Target accepted. Pulling live ETH balance and basic explorer metadata.",
    durationMs: 650,
  },
  {
    agent: "Inventory Analyst",
    label: "Pulling live holdings and sorting what actually matters.",
    trace: "Token balances are coming back. The agent is cutting noise and ranking real size.",
    durationMs: 900,
  },
  {
    agent: "Risk Desk",
    label: "Testing concentration, reserve quality, and wallet clutter.",
    trace: "Risk desk is scoring concentration, stable reserve strength, and long-tail exposure.",
    durationMs: 850,
  },
  {
    agent: "Behavior Model",
    label: "Turning recent wallet movement into a readable behavior signal.",
    trace: "Recent transfer history is being reduced into something a human can use.",
    durationMs: 850,
  },
  {
    agent: "Roast Desk",
    label: "Packing the final read, caution, and personality note.",
    trace: "The closing voice note is being sealed behind the practical findings.",
    durationMs: 650,
  },
] as const;

const agentOrder = [
  "Chain Reader",
  "Inventory Analyst",
  "Risk Desk",
  "Behavior Model",
  "Roast Desk",
] as const;

type ScanPhase = "idle" | "scanning" | "complete";

type TraceTone = "system" | "agent" | "warning";

type TraceEntry = {
  id: number;
  tone: TraceTone;
  label: string;
  message: string;
};

function shortAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function toneForSeverity(severity: Severity) {
  if (severity === "High") {
    return "border-red-400/35 bg-red-500/10 text-red-100";
  }

  if (severity === "Moderate") {
    return "border-amber-300/35 bg-amber-400/10 text-amber-100";
  }

  return "border-emerald-300/35 bg-emerald-400/10 text-emerald-100";
}

function coverageCopy(status: DataStatus) {
  if (status === "live") {
    return "Live";
  }

  if (status === "partial") {
    return "Partial";
  }

  if (status === "heuristic") {
    return "Heuristic";
  }

  return "Unavailable";
}

function traceTone(entryTone: TraceTone) {
  if (entryTone === "warning") {
    return "border-amber-300/20 bg-amber-400/8 text-amber-50";
  }

  if (entryTone === "agent") {
    return "border-sky-300/20 bg-sky-400/8 text-slate-100";
  }

  return "border-white/10 bg-white/5 text-slate-200";
}

function SectionBlock({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
}) {
  return (
    <section className="glass-card rounded-[32px] px-6 py-6 sm:px-8 sm:py-8">
      {eyebrow ? (
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-100/70">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function AgentStatusCard({
  label,
  state,
}: {
  label: string;
  state: "queued" | "active" | "done";
}) {
  const tone =
    state === "done"
      ? "border-emerald-300/25 bg-emerald-400/10"
      : state === "active"
        ? "agent-active border-sky-300/30 bg-sky-400/12"
        : "border-white/10 bg-white/4";

  return (
    <article className={`rounded-[24px] border px-4 py-4 ${tone}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-white">{label}</p>
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/55">
          {state}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-300">
        {state === "done"
          ? "Finished its pass and handed findings forward."
          : state === "active"
            ? "Currently running the live investigation rail."
            : "Waiting for its turn on the scan."}
      </p>
    </article>
  );
}

function TraceRow({ entry }: { entry: TraceEntry }) {
  return (
    <div className={`rounded-[20px] border px-4 py-3 ${traceTone(entry.tone)}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-white">{entry.label}</p>
        <span className="font-mono text-[11px] text-white/45">#{entry.id}</span>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-300">{entry.message}</p>
    </div>
  );
}

function HoldingRow({ holding }: { holding: WalletHolding }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-white/4 px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-lg font-semibold text-white">{holding.symbol}</p>
          <p className="mt-1 text-sm text-slate-300">{holding.name}</p>
        </div>
        <div className="text-right">
          <p className="text-base font-semibold text-white">{holding.usdLabel}</p>
          <p className="mt-1 text-sm text-slate-300">{holding.amountLabel}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {holding.shareOfTrackedValue !== null ? (
          <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60">
            {Math.round(holding.shareOfTrackedValue * 100)}% of tracked value
          </span>
        ) : null}
        <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60">
          {holding.kind}
        </span>
      </div>
      <p className="mt-4 text-sm leading-7 text-slate-300">{holding.note}</p>
    </article>
  );
}

function RiskCard({ risk }: { risk: SecurityRisk }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-white/4 px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h3 className="text-lg font-semibold text-white">{risk.title}</h3>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${toneForSeverity(
            risk.severity,
          )}`}
        >
          {risk.severity}
        </span>
      </div>
      <p className="mt-4 text-sm leading-7 text-slate-200">{risk.detail}</p>
      <p className="mt-4 text-sm font-medium text-amber-100">
        Practical move: <span className="font-normal text-slate-300">{risk.action}</span>
      </p>
    </article>
  );
}

function ActivityRow({ item }: { item: WalletActivity }) {
  return (
    <article className="rounded-[22px] border border-white/10 bg-black/20 px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="text-sm font-semibold text-white">{item.title}</p>
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/45">
          {item.timestampLabel}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-300">{item.detail}</p>
    </article>
  );
}

export default function ArbiScoutConsole() {
  const [addressInput, setAddressInput] = useState("");
  const [focusInput, setFocusInput] = useState("");
  const [phase, setPhase] = useState<ScanPhase>("idle");
  const [currentStage, setCurrentStage] = useState(0);
  const [report, setReport] = useState<WalletScanReport | null>(null);
  const [pendingReport, setPendingReport] = useState<WalletScanReport | null>(null);
  const [traceEntries, setTraceEntries] = useState<TraceEntry[]>([]);
  const [traceOpen, setTraceOpen] = useState(false);
  const [inputError, setInputError] = useState("");
  const [reportReady, setReportReady] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const traceIdRef = useRef(1);

  const appendTrace = useEffectEvent(
    (tone: TraceTone, label: string, message: string) => {
      const id = traceIdRef.current;
      traceIdRef.current += 1;

      setTraceEntries((current) =>
        [
          ...current,
          {
            id,
            tone,
            label,
            message,
          },
        ].slice(-10),
      );
    },
  );

  const finalizeScan = useEffectEvent((nextReport: WalletScanReport) => {
    appendTrace(
      "system",
      "Dossier sealed",
      "Live facts are in. ArbiScout is opening the balance-first report.",
    );

    startTransition(() => {
      setReport(nextReport);
      setPendingReport(null);
      setPhase("complete");
      setReportReady(true);
      setCurrentStage(scanStages.length - 1);
    });
  });

  useEffect(() => {
    if (phase !== "scanning") {
      return;
    }

    if (currentStage >= scanStages.length - 1) {
      if (pendingReport !== null) {
        finalizeScan(pendingReport);
      }
      return;
    }

    const timer = window.setTimeout(() => {
      const nextStageIndex = currentStage + 1;
      setCurrentStage(nextStageIndex);
      appendTrace(
        "agent",
        scanStages[nextStageIndex].agent,
        scanStages[nextStageIndex].trace,
      );
    }, scanStages[currentStage].durationMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [appendTrace, currentStage, finalizeScan, pendingReport, phase]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  function resetCase() {
    abortRef.current?.abort();
    abortRef.current = null;
    setPhase("idle");
    setCurrentStage(0);
    setReport(null);
    setPendingReport(null);
    setTraceEntries([]);
    setTraceOpen(false);
    setInputError("");
    setReportReady(false);
    traceIdRef.current = 1;
  }

  async function launchScan(address: string, focus: string) {
    const trimmedAddress = address.trim();

    if (!walletAddressPattern.test(trimmedAddress)) {
      setInputError("Enter a valid wallet address before launching the scan.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setInputError("");
    setPhase("scanning");
    setCurrentStage(0);
    setReport(null);
    setPendingReport(null);
    setReportReady(false);
    setTraceEntries([]);
    setTraceOpen(true);
    traceIdRef.current = 1;

    appendTrace(
      "system",
      "Mission intake",
      `${shortAddress(trimmedAddress)} locked. Dispatching the live Arbitrum investigation rail.`,
    );
    appendTrace("agent", scanStages[0].agent, scanStages[0].trace);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address: trimmedAddress,
          focus,
        }),
        signal: controller.signal,
      });

      const json = (await response.json()) as
        | WalletScanReport
        | {
            error?: string;
          };

      if (!response.ok || !("address" in json)) {
        throw new Error(
          "error" in json && typeof json.error === "string"
            ? json.error
            : "The live scan did not return a usable dossier.",
        );
      }

      appendTrace("system", "Live rails synced", json.source.detail);

      if (json.limitations.length > 0) {
        appendTrace("warning", "Coverage note", json.limitations[0]);
      }

      setPendingReport(json);
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : "ArbiScout could not complete the live scan.";

      appendTrace("warning", "Scan fault", message);
      setInputError(message);
      setPhase("idle");
      setPendingReport(null);
      setReportReady(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void launchScan(addressInput, focusInput);
  }

  const progressValue =
    phase === "complete"
      ? 100
      : Math.round(((currentStage + (reportReady ? 1 : 0)) / scanStages.length) * 100);

  const currentStageCopy =
    phase === "complete"
      ? "The dossier is ready. Balance and holdings lead the report."
      : currentStage === scanStages.length - 1 && pendingReport === null
        ? "Agents are waiting on the live Arbitrum response to finish sealing the dossier."
        : scanStages[currentStage].label;

  return (
    <div className="space-y-8 pb-10">
      <section className="hero-shell relative overflow-hidden rounded-[40px] px-6 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        <div className="hero-glow pointer-events-none absolute inset-0" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)] lg:items-start">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-white/12 bg-white/6 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-white">
                ArbiScout
              </span>
              <span className="rounded-full border border-sky-300/20 bg-sky-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-100">
                active wallet investigator
              </span>
            </div>

            <h1 className="mt-6 max-w-4xl text-5xl font-semibold tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
              Drop an Arbitrum wallet.
              <span className="block text-sky-100/90">
                ArbiScout runs the case.
              </span>
            </h1>

            <p className="mt-6 max-w-3xl text-base leading-8 text-slate-200 sm:text-lg">
              Live wallet facts first, readable judgment second. The scan pulls real
              balances and recent activity where the public rails respond, then turns
              that into a sharper risk and behavior read.
            </p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label
                  className="text-xs font-semibold uppercase tracking-[0.28em] text-white/55"
                  htmlFor="wallet-address"
                >
                  Wallet address
                </label>
                <input
                  id="wallet-address"
                  className="w-full rounded-[26px] border border-white/12 bg-black/25 px-5 py-5 font-mono text-base text-white outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-300/25 sm:text-lg"
                  value={addressInput}
                  onChange={(event) => setAddressInput(event.target.value)}
                  placeholder="0x5df2f3f435714ea747c83f17d0c8e86aecd4d31d"
                  spellCheck={false}
                />
                <button
                  type="button"
                  onClick={() => setAddressInput(missionTestWalletAddress)}
                  className="text-sm font-medium text-sky-100 transition hover:text-white"
                >
                  Use the local mission test wallet
                </button>
              </div>

              <div className="space-y-2">
                <label
                  className="text-xs font-semibold uppercase tracking-[0.28em] text-white/55"
                  htmlFor="focus-question"
                >
                  Focus question
                </label>
                <textarea
                  id="focus-question"
                  className="min-h-28 w-full rounded-[24px] border border-white/12 bg-white/5 px-5 py-4 text-sm leading-7 text-white outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-300/25 sm:text-base"
                  value={focusInput}
                  onChange={(event) => setFocusInput(event.target.value)}
                  placeholder="Example: Is this wallet protecting reserve capital or leaking it into risk?"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={phase === "scanning"}
                  className="rounded-full bg-[linear-gradient(120deg,#7dd3fc,#fde68a)] px-7 py-4 text-sm font-semibold uppercase tracking-[0.24em] text-slate-950 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {phase === "scanning" ? "Agents Running" : "Launch Scan"}
                </button>
                {(phase !== "idle" || report !== null) && (
                  <button
                    type="button"
                    onClick={resetCase}
                    className="rounded-full border border-white/12 bg-white/6 px-6 py-4 text-sm font-semibold uppercase tracking-[0.24em] text-white transition hover:border-white/25 hover:bg-white/10"
                  >
                    Reset
                  </button>
                )}
              </div>

              {inputError ? (
                <p className="rounded-[20px] border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                  {inputError}
                </p>
              ) : null}
            </form>
          </div>

          <aside className="glass-card rounded-[32px] px-5 py-5 sm:px-6 sm:py-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/50">
              {phase === "idle"
                ? "What the scan does"
                : phase === "scanning"
                  ? "Agents are running"
                  : "Dossier ready"}
            </p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-white">
              {phase === "idle"
                ? "One clean investigation, not a noisy dashboard."
                : phase === "scanning"
                  ? "The wallet is under active investigation."
                  : `${shortAddress(report?.address ?? addressInput)} is cleared.`}
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              {phase === "idle"
                ? "ArbiScout leads with the balance sheet, trims the noise, and keeps the system chatter inside one compact trace."
                : currentStageCopy}
            </p>

            <div className="mt-6 rounded-full border border-white/10 bg-black/20 p-1">
              <div className="h-2 overflow-hidden rounded-full bg-white/8">
                <div
                  className="status-bar h-full rounded-full bg-[linear-gradient(90deg,#7dd3fc,#86efac,#fde68a)]"
                  style={{ width: `${Math.max(progressValue, phase === "idle" ? 0 : 12)}%` }}
                />
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {agentOrder.map((agent) => {
                const stageIndex = scanStages.findIndex((stage) => stage.agent === agent);
                const state =
                  phase === "idle"
                    ? "queued"
                    : phase === "complete" || currentStage > stageIndex
                      ? "done"
                      : currentStage === stageIndex
                        ? "active"
                        : "queued";

                return <AgentStatusCard key={agent} label={agent} state={state} />;
              })}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div className="rounded-[20px] border border-white/10 bg-black/20 px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/45">
                  Native balance
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {report ? coverageCopy(report.coverage.nativeBalance) : "Live"}
                </p>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-black/20 px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/45">
                  Holdings
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {report ? coverageCopy(report.coverage.holdings) : "Live when available"}
                </p>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-black/20 px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/45">
                  Recent activity
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {report
                    ? coverageCopy(report.coverage.recentActivity)
                    : "Live when available"}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {(phase === "scanning" || report !== null) && (
        <section className="glass-card rounded-[32px] px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/45">
                Compact trace
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Keep it open if you want the agent rail. Collapse it if you just want
                the dossier.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTraceOpen((current) => !current)}
              className="rounded-full border border-white/12 bg-white/6 px-4 py-2 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/10"
            >
              {traceOpen ? "Hide trace" : "Show trace"}
            </button>
          </div>

          {traceOpen ? (
            <div className="mt-5 grid gap-3">
              {traceEntries.map((entry) => (
                <TraceRow key={entry.id} entry={entry} />
              ))}
            </div>
          ) : null}
        </section>
      )}

      {phase === "scanning" && (
        <section className="glass-card rounded-[32px] px-6 py-7 text-center sm:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-sky-100/70">
            Investigation running
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            The dossier stays sealed until the agents clear the rail.
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
            Balance, holdings, risks, behavior, and the closing roast will unlock in
            that order after the live wallet read lands and the pass completes.
          </p>
        </section>
      )}

      {report ? (
        <div className="space-y-6">
          <SectionBlock title={report.balanceHeadline} eyebrow="Wallet overall balance">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
              <div>
                <p className="max-w-3xl text-base leading-8 text-slate-200">
                  {report.balanceDetail}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60">
                    {shortAddress(report.address)}
                  </span>
                  {report.focus ? (
                    <span className="rounded-full border border-sky-300/20 bg-sky-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-100">
                      Focus kept
                    </span>
                  ) : null}
                  <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60">
                    {report.scannedAt}
                  </span>
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-black/20 px-5 py-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/45">
                  Source rail
                </p>
                <p className="mt-3 text-base font-semibold text-white">
                  {report.source.label}
                </p>
                <p className="mt-3 text-sm leading-7 text-slate-300">
                  {report.source.detail}
                </p>
                <div className="mt-5 space-y-2">
                  <p className="text-sm text-slate-200">
                    Native rail:{" "}
                    <span className="font-semibold text-white">
                      {report.nativeBalanceLabel}
                    </span>
                  </p>
                  <p className="text-sm text-slate-200">
                    Visible holdings:{" "}
                    <span className="font-semibold text-white">
                      {report.totalHoldingsTracked}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </SectionBlock>

          <SectionBlock title="Holdings">
            <div className="grid gap-4">
              {report.holdings.map((holding) => (
                <HoldingRow key={`${holding.symbol}-${holding.amountLabel}`} holding={holding} />
              ))}
            </div>
          </SectionBlock>

          <SectionBlock title="Security risks">
            <div className="grid gap-4">
              {report.risks.map((risk) => (
                <RiskCard key={risk.title} risk={risk} />
              ))}
            </div>
          </SectionBlock>

          <SectionBlock title="Signals and behavior">
            <div className="grid gap-4">
              {report.signals.map((signal) => (
                <article
                  key={signal.title}
                  className="rounded-[24px] border border-white/10 bg-white/4 px-5 py-5"
                >
                  <h3 className="text-lg font-semibold text-white">{signal.title}</h3>
                  <p className="mt-4 text-sm leading-7 text-slate-300">
                    {signal.detail}
                  </p>
                </article>
              ))}
            </div>

            {report.recentActivity.length > 0 ? (
              <div className="mt-6 rounded-[28px] border border-white/10 bg-white/4 px-5 py-5">
                <h3 className="text-lg font-semibold text-white">Recent onchain trail</h3>
                <div className="mt-4 grid gap-3">
                  {report.recentActivity.map((item) => (
                    <ActivityRow key={`${item.hash}-${item.timestamp}`} item={item} />
                  ))}
                </div>
              </div>
            ) : null}
          </SectionBlock>

          <SectionBlock title="Roast, caution, and personality">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
              <div className="space-y-4">
                <div className="rounded-[28px] border border-sky-300/20 bg-sky-400/10 px-5 py-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-100/70">
                    Personality
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">
                    {report.personality.archetype}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-slate-100">
                    {report.personality.summary}
                  </p>
                </div>
                <div className="rounded-[28px] border border-amber-300/20 bg-amber-400/10 px-5 py-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-100/80">
                    Caution
                  </p>
                  <p className="mt-4 text-lg font-semibold leading-8 text-amber-50">
                    {report.personality.caution}
                  </p>
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-black/20 px-5 py-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/45">
                  Roast
                </p>
                <p className="mt-4 text-2xl font-semibold tracking-tight text-white">
                  {report.personality.roast}
                </p>

                {report.limitations.length > 0 ? (
                  <div className="mt-6 rounded-[22px] border border-white/10 bg-white/4 px-4 py-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/45">
                      Limitations
                    </p>
                    <div className="mt-3 space-y-2">
                      {report.limitations.map((limitation) => (
                        <p key={limitation} className="text-sm leading-6 text-slate-300">
                          {limitation}
                        </p>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </SectionBlock>
        </div>
      ) : null}
    </div>
  );
}
