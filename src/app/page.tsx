import ArbiScoutConsole from "@/components/arbiscout-console";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 py-8 sm:px-8 lg:px-10">
      <section className="relative overflow-hidden rounded-[36px] border border-black/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.94),rgba(238,244,241,0.9))] px-6 py-8 shadow-[0_22px_80px_rgba(15,23,42,0.08)] sm:px-8 lg:px-10 lg:py-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(15,118,110,0.18),transparent_26%),radial-gradient(circle_at_right,rgba(30,41,59,0.1),transparent_22%)]" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-slate-300 bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-700">
              ArbiScout
            </span>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-800">
              Arbitrum wallet intelligence agent
            </span>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:items-end">
            <div>
              <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                ArbiScout reads an Arbitrum wallet, flags risk, classifies its
                behavior, and suggests the next move.
              </h1>
              <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
                One clean wallet report flow, visible scan reasoning, and believable
                behavior-aware outputs instead of a noisy dashboard or raw chain dump.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              <div className="rounded-[24px] border border-black/8 bg-slate-950 p-4 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/55">
                  Output
                </p>
                <p className="mt-3 text-lg font-semibold">
                  Verdict-first wallet report
                </p>
              </div>
              <div className="rounded-[24px] border border-black/8 bg-white/88 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Flow
                </p>
                <p className="mt-3 text-lg font-semibold text-slate-950">
                  Read, classify, flag, recommend
                </p>
              </div>
              <div className="rounded-[24px] border border-black/8 bg-white/88 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Scope
                </p>
                <p className="mt-3 text-lg font-semibold text-slate-950">
                  Perps, meme, and event-book wallets
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ArbiScoutConsole />
    </main>
  );
}
