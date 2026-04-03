# ArbiScout

ArbiScout is an Arbitrum wallet intelligence, safety, and behavior-aware recommendation agent.

It reads a wallet like an active investigation instead of a flat analytics panel: lock the target, run the scan, surface findings, assign the behavior class, open trade lanes, and close with a caution tied to actual evidence.

## Product flow

ArbiScout is structured as a staged wallet read:

1. target wallet / mission
2. active scan progression
3. emerging findings
4. final verdict
5. suggested actions / trade lane
6. caution / safety note

The goal is to make wallet analysis feel agentic and interpretable without pretending to run heavyweight chain infrastructure in the interface layer.

## Core outputs

- wallet mission setup and scan trace
- surfaced findings during the scan
- behavior archetype classification
- evidence behind the class assignment
- risk posture and warning logic
- recommendation lanes for the next move
- final caution note with a clear failure mode

## Included demo archetypes

The product currently ships with three demo wallet archetypes:

- perps-driven operator
- meme rotation wallet
- prediction-market style book

Each archetype has its own verdict, discoveries, evidence notes, risk framing, and recommended trade lanes.

## Local development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Build

```bash
pnpm build
```

## Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4

## Near-term product direction

- deeper Arbitrum wallet reads
- richer protocol-aware decoding
- stronger behavior evidence and caution heuristics
- reusable agent and API surfaces for wallet-aware workflows
