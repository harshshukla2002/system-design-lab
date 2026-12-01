# system-design-lab

One concept at a time, implemented from scratch, each proven by a test I wrote.
Backend-weighted (Node / Postgres / Redis / queues / distributed), building toward
a wallet/payment capstone that reuses the earlier blocks.

**House rule:** I write all the implementation code and tests myself. The scaffolding,
specs-in-words, concept explanations, and code review come from my pair — never the
solution.

## How a block works

1. Read the block's spec (the **Done when** list below — the behaviour, in words).
2. Write the test first in `blocks/NN-*/*.test.ts` so the spec becomes executable.
3. Implement in `blocks/NN-*/*.ts` until the test is green.
4. Jot trade-offs / what bit me in that block's `NOTES.md`.
5. Ask for a review before ticking the box.

```bash
npm install
npm test                 # run every block
npm run test:watch       # TDD loop
npx vitest run blocks/01-lru-cache   # one block
npm run typecheck        # tsc, strict
```

Infra (needed from Block 06 onward only):

```bash
docker compose up -d     # Postgres :5432, Redis :6379
cp .env.example .env
```

## The ladder

Each block stands alone, then the capstone wires them together.
Tick the box only after the review passes.

- [ ] **01 · LRU cache** — fixed-capacity cache; `get`/`set` are O(1); least-recently-used
      entry is evicted first. _Pure data structures; no deps._
- [ ] **02 · Idempotency middleware** — same idempotency key ⇒ the side effect runs once;
      retries replay the stored response. _Builds on 01 as the key store._
- [ ] **03 · Rate limiter** — allow N actions per window per key; decide allow/deny and
      time-to-reset. _Token-bucket or sliding-window; start in-memory._
- [ ] **04 · Retry + backoff** — wrap a flaky call; retry transient failures with
      exponential backoff + jitter + a cap; never retry non-transient ones.
- [ ] **05 · Circuit breaker** — closed → open on a failure threshold → half-open probe →
      close on success. Fails fast while open. _Composes with 04._
- [ ] **06 · Cache-aside + stampede control** — read-through cache; on a miss, only one
      caller recomputes while the rest wait or serve stale. _Redis._
- [ ] **07 · BullMQ + DLQ** — enqueue jobs, process with retries, route exhausted jobs to a
      dead-letter queue you can inspect and replay. _Redis._
- [ ] **08 · Transactional outbox** — write domain change + outbox row in one DB tx; a
      relay publishes the event at-least-once. _Postgres (+ 07 as the relay)._
- [ ] **09 · Cursor pagination** — stable keyset pagination over an ordered table; opaque
      cursor; correct under inserts. _Postgres._
- [ ] **10 · Webhook producer** — deliver events to subscriber URLs with signing, retries
      (04/05), and the outbox (08) as the source of truth.
- [ ] **11 · Wallet-service capstone** — credit/debit/transfer with idempotency (02),
      double-entry ledger, atomic balances, outbox events (08), webhooks (10), rate
      limits (03), all behind retries/breakers (04/05). _The integration exam._

## Layout

```
blocks/NN-name/
  name.ts         # my implementation
  name.test.ts    # my tests (write these first)
  NOTES.md        # trade-offs, gotchas, what I'd change
docker-compose.yml  # Postgres + Redis for blocks 06+
infra/              # shared SQL / seed helpers when blocks need them
scripts/            # one-off runners (e.g. the outbox relay)
```
