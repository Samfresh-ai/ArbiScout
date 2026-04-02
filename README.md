# ArbiScout

ArbiScout is an Arbitrum wallet intelligence and safety agent. It inspects wallet state, summarizes balances and recent activity, flags suspicious patterns, classifies likely behavior, and recommends safer or smarter next actions in a verdict-first report.

## What it does

ArbiScout is built to help agents and users understand what an Arbitrum wallet has been doing before taking action.

Core output includes:
- wallet summary
- notable holdings
- recent activity scan
- suspicious activity and risk flags
- behavior archetype classification
- recommended next actions
- caution notes where relevant

## Product behavior

ArbiScout behaves like a wallet investigator, not a block explorer wrapper.

Its reporting flow is intentionally structured around:
1. Read wallet
2. Inspect activity
3. Classify behavior
4. Flag risk
5. Recommend action

The goal is not to dump raw data. The goal is to produce a useful, agent-style interpretation layer.

## Included report styles

The current product flow supports multiple wallet behavior patterns, including:
- perps-driven wallets
- meme rotation wallets
- event-book / prediction-market style wallets

These profiles are used to drive the verdict, risk framing, behavior classification, and recommendation layer.

## Why it matters

Most wallet tools stop at balances and transaction lists.

ArbiScout adds:
- behavior interpretation
- risk-aware analysis
- action-oriented recommendations
- agent-style reasoning traces

This makes it useful for:
- operators
- analysts
- wallet-aware agents
- protocol teams
- builders experimenting with onchain agent workflows

## Local development

```bash
pnpm install
pnpm dev
```

Then open:

```bash
http://localhost:3000
```

## Build

```bash
pnpm build
```

## Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4

## Next product steps

Planned evolution includes:
- deeper Arbitrum wallet reads
- stronger protocol-aware decoding
- richer suspicious activity heuristics
- reusable API/service surfaces for agents and automation
