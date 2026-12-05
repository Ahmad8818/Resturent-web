# Phase 1.2B-R1-C1-W1 — Stripe Webhook Ambiguous Commit Reconciliation Plan

**Planning status:** Revised read-only implementation plan; no application or test files changed
**Database operations / live Stripe calls:** None
**C1 dependency:** C1 is not implemented. The rollout must deploy and verify a webhook compatibility bridge before enabling the transaction helper to emit `AmbiguousTransactionOutcomeError`.

## Executive finding

The webhook currently treats every error from the order/reservation/confirmation transaction as a confirmed business failure. It immediately requests a Stripe refund, then attempts a separate MongoDB cancellation, and can return HTTP 200 after those actions. That is unsafe for an unknown commit result: the order transaction may have committed even though the helper reported an error. The refund is not idempotency-keyed or represented in the existing Refund collection, and cancellation can restore stock for a confirmed reservation. A failure between these independent actions can therefore leave a paid/refunded/cancelled order and stock in inconsistent combinations.

There are also material baseline findings:

1. Both the webhook and `healStripeOrder()` create an order without `restaurantId`, although the Order schema requires it. With normal Mongoose validation this prevents those creation callbacks from succeeding. The intended branch-to-restaurant resolution must be made explicit before the flow can be considered operational.
2. The public `healStripeOrder()` path is a second order-creation implementation. It lists only the latest 20 Checkout Sessions, swallows every error, creates an order marked paid before stock confirmation, and is not a safe reconciliation mechanism.
3. There is no durable Stripe event receipt or payment-operation record. Stripe event IDs are not persisted or examined.

The safest supported design is a durable `CheckoutAttempt` created before contacting Stripe, a `PaymentOperation` keyed by the resulting Checkout Session ID, and a durable webhook event receipt keyed by Stripe event ID. A stable Stripe idempotency key reduces duplicate Session creation but is not a permanent local identity. The order, reservation/stock confirmation and operation's `PROCESSED` transition must commit atomically and be fenced by the current worker lease. Webhooks are durably accepted before 2xx acknowledgement; a recoverable worker/manual queue owns all accepted nonterminal work independently of Stripe retries.

Rollout order resolves the C1/W1 dependency: first deploy a compatibility bridge that recognizes the raw `UnknownTransactionCommitResult` label and the future typed error, and never compensates either; verify all webhook-serving instances run it. Only then enable the shared helper's typed ambiguous outcome. Durable attempts, operations, inbox and recovery follow. No mixed fleet may route webhook work to an old handler that still refunds/cancels on raw commit ambiguity.

## 1. Source audit and execution trace

### Webhook registration and signature

- `server/src/app.ts:74` installs `express.raw({ type: 'application/json' })` for `/api/orders/stripe-webhook`.
- `server/src/modules/order/order.routes.ts:31-32` registers the public route to `handleStripeWebhook`.
- `server/src/controllers/webhookController.ts:10-27` reads the Stripe signature, requires `STRIPE_WEBHOOK_SECRET`, verifies the raw body with `stripe.webhooks.constructEvent()`, and logs only the event type.
- Invalid signature or missing configuration returns HTTP 400. Event ID is not persisted, and the handler does not use it as an idempotency key.

Stripe is initialized in `server/src/config/stripe.ts:1-9` with SDK package version `17.7.0` and API version `2025-02-24.acacia` (`server/package-lock.json:4603-4605`).

### `checkout.session.completed`

In `server/src/controllers/webhookController.ts:30-229`:

1. Reads the Checkout Session ID from the event payload and retrieves the current Session from Stripe, expanding `payment_intent` (`:32-37`).
2. Reads `orderCode`, `branchId`, item/customer/order fields from Session metadata (`:39-58`).
3. Returns HTTP 200 if required metadata is missing (`:59-62`).
4. Looks up an order by `orderCode`; returns HTTP 200 for any existing order, without checking its payment status, order state, Stripe IDs, reservation or stock state (`:64-68`).
5. Only after that lookup, checks `session.payment_status === 'paid'`; a non-paid Session is acknowledged with HTTP 200 (`:70-73`).
6. Parses metadata-serialized items, loads current menu items, recalculates totals, and enters the transaction (`:75-108`).
7. The transaction creates an order, reserves stock, then calls `OrderOrchestrator.handlePaymentSuccess()` to confirm stock and save payment/Stripe identifiers (`:110-161`).
8. The `OrderModel.create()` payload includes `branchId` but does **not** include `restaurantId` (`:114-151`). `server/src/modules/order/order.model.ts:154-159` declares `restaurantId` required. This is a confirmed source/schema mismatch; validate branch ownership and derive `restaurantId` from the persisted Branch record rather than trusting metadata.
9. After the helper returns, it emits a socket event; socket errors are caught separately and do not undo the committed order (`:163-175`).
10. Every error escaping the order transaction helper enters the same `stockError` catch (`:176-211`). It creates a Stripe refund without an idempotency key or refund record (`:182-195`), then separately starts a cancellation transaction if the in-memory `order` object has an ID (`:197-207`).
11. The inner catch does not rethrow after a successful refund/cancellation attempt. Execution reaches the end of the switch and returns HTTP 200 (`:211-237`), even if cancellation failed but was caught.
12. Errors outside that inner catch reach the outer catch and return HTTP 500 (`:234-237`).

The two external/DB compensation actions are not atomic. If refund creation succeeds and cancellation fails, the customer may be refunded while a confirmed order and consumed stock remain. If refund creation throws, cancellation is skipped. When the transaction outcome is ambiguous, neither action can safely be selected without reconciliation.

### Other webhook events and response behavior

- `checkout.session.expired` retrieves the Session, logs the order code and returns 200; it does not change order or reservation state (`webhookController.ts:216-222`).
- `payment_intent.payment_failed` logs metadata and returns 200; it does not reconcile or persist payment state (`:224-229`).
- Unknown event types are logged and acknowledged with 200 (`:231-233`).
- A successfully reconciled or duplicate event currently receives 200, but the existing-order shortcut treats any order with the matching code as complete.
- A temporarily unresolved error caught by the outer handler receives 500. Stripe may redeliver non-2xx webhook events, but delivery retries are not a durable recovery workflow and must not be the only mechanism.

### Checkout creation and identifiers

`server/src/modules/order/order.service.ts:300-393`:

- Validates and price-locks the cart, calculates totals and generates `orderCode` before creating a Checkout Session.
- Sends `orderCode`, `branchId`, user/customer data, and serialized items in Checkout Session metadata (`:357-391`).
- Explicitly configures `payment_method_types: ['card']` (`:357-360`); delayed payment methods are not enabled in the inspected code. Do not claim async payment events are currently needed for this configuration.
- Does not pass a Stripe request idempotency key to `checkout.sessions.create()`.
- Does not persist the Checkout Session ID or a payment-operation row at creation time.
- Does not put `orderCode` in PaymentIntent metadata in this flow.

The client-facing `IdempotencyModel` (`server/src/modules/order/order.controller.ts:32-42,159-169` and `server/src/models/Idempotency.ts:1-31`) is keyed by an HTTP header or a client-supplied order code, written after Checkout Session creation, and expires after 24 hours. It is not webhook event deduplication or an atomic payment/order operation. Concurrent requests can both pass the pre-check before either writes the idempotency row.

### Existing order and reservation reconciliation data

- `orderCode` is required and unique (`server/src/modules/order/order.model.ts:144-148`). It is the strongest existing order-creation deduplication constraint.
- `stripePaymentIntentId` and `stripeCheckoutSessionId` have sparse, **non-unique** indexes (`:216-221,387-388`). They are saved only during successful `handlePaymentSuccess()` (`server/src/modules/order/order.orchestrator.ts:63-99`), so a rolled-back transaction leaves no order containing either Stripe ID.
- The order also stores restaurant/branch, payment status, paid flag/time and order status (`order.model.ts:37-57,154-227`).
- `StockReservation.orderId` is unique; status is `RESERVED`, `CONFIRMED`, or `RELEASED` (`server/src/modules/stock/stockReservation.model.ts:10-53`). `idempotencyKey` is optional and has no unique index.
- `StockService.confirmStock()` returns early for a `CONFIRMED` reservation and rejects a `RELEASED` reservation (`server/src/modules/stock/stock.service.ts:234-260`). This is useful idempotency for the reservation transition, not for order creation, webhook processing, refund execution or the whole payment operation.
- `releaseStockForOrderId()` can undo a `CONFIRMED` reservation by restoring stock using `costBreakdown` (`stock.service.ts:451-531`). Therefore the webhook's second transaction can reverse stock after the first transaction actually committed.

No unique constraint currently proves that a Stripe Checkout Session or PaymentIntent can appear on only one order. A pre-existing order found by `orderCode` is not sufficient proof that it represents this Stripe Session; IDs and payment/reservation state must agree.

### Existing read-path recovery is unsafe

`server/src/modules/order/order.controller.ts:310-355,433-599` invokes `healStripeOrder()` when an order lookup misses:

- It lists only the latest 20 Checkout Sessions and searches metadata (`:434-458`); older paid sessions are not discoverable by this method.
- It checks paid status and rechecks by `orderCode` (`:460-471`).
- It duplicates webhook parsing and order construction, with the same missing required `restaurantId` (`:509-554`).
- It creates the order initially as `paymentStatus: 'paid', isPaid: true`, then calls `handlePaymentSuccess()` (`:546-580`). The orchestrator returns early for an already-paid input order (`order.orchestrator.ts:52-59`), so this path can skip the stock confirmation that the read path is meant to recover.
- It catches all errors and returns `null` (`order.controller.ts:590-598`), making recovery failures appear as an ordinary missing order.

Do not treat this public read fallback as authoritative reconciliation. Remove its order-creation responsibility or route all recovery through the same durable operation processor; return a normal read only after authoritative operation reconciliation.

## 2. Confirmed root cause and key gaps

### Confirmed

1. The webhook conflates transaction callback/business errors and commit errors in one compensation catch.
2. The code has no `AmbiguousTransactionOutcomeError` branch and cannot distinguish definite rollback from unknown commit.
3. It requests a non-idempotent Stripe refund before proving the order transaction did not commit.
4. It attempts cancellation in a second transaction and can restore stock from a confirmed reservation.
5. Refund and cancellation outcomes are not persisted together; the automatic refund bypasses `RefundModel`.
6. Duplicate delivery is not deduplicated by Stripe event ID. `orderCode` blocks some duplicate orders but not duplicate refunds or inconsistent existing orders.
7. Existing-order handling acknowledges any order state as success.
8. Payment identifiers are not unique and may not be persisted if order creation rolls back.
9. Both webhook and `healStripeOrder()` omit required `restaurantId`.
10. The read-path self-healer has a separate, unsafe payment/stock flow and swallows failures.

### Confirmed versus unresolved

- **Confirmed by source:** the code behaviors and schema/index properties listed above.
- **Not runtime-verified:** whether deployed MongoDB currently has the schema's declared indexes; whether historical data contains duplicate Stripe IDs; actual transaction commit ambiguity frequency; Stripe event retry configuration and endpoint dashboard settings; whether every deployed branch metadata value resolves to a valid branch/tenant.
- **Requires runtime/operational check before migration:** inspect live index definitions and duplicate records using an approved non-production or controlled read-only process. No database was accessed for this plan.

## 3. Other `runTransactionWithRetry()` consumers

Nine call sites are present in the current `server/src` source:

| Call site | Current handling | Ambiguity impact and required W1/C1 behavior |
|---|---|---|
| `server/src/modules/inventory/inventory.service.ts:426` (`reportWastage`) | Helper error propagates to caller; the operation writes stock and movement records transactionally. | A committed-but-ambiguous wastage may be retried by a client and deduct twice. C1 alone cannot solve API idempotency. Add/plan an idempotency key or explicit reconciliation for this operation in its owning phase; do not broaden W1 into inventory changes. |
| `server/src/modules/order/order.controller.ts:529` (`healStripeOrder`) | Broad catch logs and returns `null` (`:590-598`). | Must stop creating Stripe orders from a public read fallback. Route through durable payment operation processing and handle ambiguity there. |
| `server/src/controllers/webhookController.ts:112` (primary payment/order transaction) | Catches all errors and auto-refunds/cancels (`:176-211`). | Highest priority: distinguish ambiguity, reconcile, never immediately compensate. |
| `server/src/controllers/webhookController.ts:201` (follow-up cancellation) | Catches and logs cancellation errors (`:200-207`). | A cancellation commit can itself be ambiguous; cancellation must only be part of an explicit, persisted compensation workflow, with its own idempotency and reconciliation. Do not invoke it because payment transaction errored ambiguously. |
| `server/src/modules/order/order.service.ts:520` (`updateOrderStatus`) | Re-throws (`:518-570`). | Caller may receive failure after status/stock changes committed. For state-changing confirmation/cancellation, reconcile persisted order and reservation before allowing repeat execution. |
| `server/src/modules/order/order.service.ts:592` (bank transfer approval) | Re-throws (`:590-600`). | Approval may have committed stock confirmation/payment state despite error; verify order/reservation before retrying approval. |
| `server/src/modules/order/order.service.ts:604` (bank transfer rejection/cancellation) | Re-throws (`:602-614`). | Reconcile cancellation and reservation status before repeat compensation. |
| `server/src/modules/order/order.service.ts:635` (expired-order cancellation) | Logs and continues; increments count only on resolved helper success (`:633-652`). | A later cleanup pass may repeat. Existing state checks help, but the job should query fresh order/reservation state and treat ambiguity as “reconcile later,” not a confirmed rollback. |
| `server/src/modules/stock/stockReservation.cleanup.ts:27` | Logs per-reservation errors and continues; the periodic job retries later (`:8-55`). | This is an at-least-once worker. Verify fresh persisted status before acting again, and make cleanup idempotent under ambiguous commits. |

C1 should expose a typed ambiguous result/error without exposing raw driver details in HTTP responses. The non-webhook consumers need a separate bounded compatibility follow-up; W1's immediate financial blocker is the Stripe webhook and its read-path duplicate processor.

## 4. Recommended design and state machine

### Durable identities

### Checkout attempt identity (created before the Stripe Session)

The Session ID cannot identify an attempt before Stripe creates the Session. Add a durable `CheckoutAttempt` lifecycle:

1. Require or derive a stable client request idempotency identity for Stripe checkout. Preserve the existing `Idempotency-Key` contract where supplied; for reliable recovery, make the key mandatory for new Stripe checkout requests or introduce an explicit compatibility period that warns and then requires it. A request without a reusable client key cannot reliably map a retry after the server loses its response to the same local attempt.
2. Generate a server-side opaque `checkoutAttemptId` (UUID/ObjectId) once, bind it to the authenticated user/guest checkout and server-validated branch/order payload, and persist the attempt before making the Stripe API call. Enforce uniqueness on the scoped client request key and on `checkoutAttemptId`. Persist a canonical request/payload hash; a retry using the same client key with changed cart, branch, amount or customer parameters must be rejected rather than mutate/reuse the attempt.
3. Use a deterministic Stripe request idempotency key derived from the persisted attempt, e.g. `rms-checkout:<checkoutAttemptId>`. Persist the key/attempt state and retry the exact same create parameters under that key. Do not reuse the key for changed line items or metadata.
4. Include `checkoutAttemptId` in server-generated Checkout Session metadata (and, if supported by the deployed API contract, `client_reference_id`). Never accept an arbitrary metadata attempt ID as authority; webhook processing must resolve it to the local attempt and validate orderCode, branch, amount, currency and ownership.
5. After Stripe returns, atomically attach the Checkout Session ID to the local attempt and move it to `SESSION_CREATED`; enforce unique `(Stripe account/environment, checkoutSessionId)`. Store only the payment identifiers and fields needed for reconciliation.
6. If the process crashes after Stripe created the Session but before the ID was saved, retry with the exact persisted Stripe idempotency key while it is within Stripe's documented idempotency retention window. Stripe idempotency is not permanent: after at least 24 hours it may be pruned. After the safe retry window, **do not issue another create request blindly**. Search durable webhook receipts/payment operations for the attempt, and reconcile Stripe Checkout Sessions by paginating the relevant account/time range and matching the server-generated metadata/client reference. If exactly one match is found, attach it with a compare-and-set. If none or multiple are found, move to manual escalation; do not create a replacement Session automatically.
7. Persist attempt states sufficient to recover crashes (`CREATED`, `SESSION_CREATE_PENDING`, `SESSION_CREATED`, `PAYMENT_PENDING`, `PAID`, `FAILED/EXPIRED`, `RECONCILIATION_REQUIRED`). TTL cleanup must not erase unresolved financial attempts.

The current Stripe order controller writes its separate `IdempotencyModel` record after Checkout Session creation and it expires after 24 hours; it cannot substitute for this pre-call attempt record. Reconcile or migrate those records without treating them as permanent payment identities.

### Event and payment operation identities

Use the Stripe Checkout Session ID (scoped by Stripe account and live/test environment where relevant) as the payment-operation identity once known. Persist both:

1. **Webhook event receipt:** unique `stripeEventId`; captures event type, received time, processing state and safe diagnostic fields.
2. **Payment operation:** unique `stripeCheckoutSessionId`; contains `orderCode`, PaymentIntent ID when available, restaurant/branch references resolved by the server, processing state, order reference, refund state/ID if applicable, attempt timestamps and last safe error code.

The event receipt handles duplicate delivery of the same event. The operation key prevents separate event IDs or concurrent deliveries for the same Checkout Session from creating multiple orders. Persisting event IDs alone is insufficient because different events can refer to the same Session.

Relationship: one `CheckoutAttempt` may resolve to at most one Checkout Session and one `PaymentOperation`; one Session may be referenced by multiple event receipts, but one event receipt belongs to one event ID. The `PaymentOperation` references the attempt, stores authoritative Session/PaymentIntent identity, and is the unique owner of order fulfillment and refund intents. A legacy Session may have no CheckoutAttempt and must be represented explicitly as a legacy operation, not forged into a new attempt.

The operation and receipt records must not store raw card/payment data or full untrusted metadata. Validate signatures, retrieve the Session from Stripe as today, validate the Session's identity/payment state, resolve `branchId` from the database, and derive `restaurantId` from that Branch. Verify that Session metadata/orderCode, `checkoutAttemptId` and branch ownership agree with the previously persisted attempt. Do not authorize a tenant based on client metadata.

### Worker claim and fencing

Each `PaymentOperation` claim is an atomic compare-and-set on a nonterminal operation:

- Set `leaseOwner` to a worker instance identifier.
- Set `leaseExpiresAt` using server time and a bounded lease duration.
- Generate a new unguessable `leaseToken` for every claim (or increment a monotonic `leaseVersion`); never reuse a token after reclaim.
- Claim only if the operation is eligible and has no live lease. Renewal is a compare-and-set on operation ID, owner, token/version and unexpired lease. A lease that cannot be renewed means the worker must stop.

Before any transaction can commit fulfillment, it must read/verify the operation under the session and perform a final conditional update in that same transaction filtering on operation ID, expected state, current `leaseOwner`, `leaseToken`/version, and a still-valid lease expiry. Require exactly one matched/modified operation document to transition to `PROCESSED`. All order, reservation, inventory, payment and `PROCESSED` writes must be in that same transaction. If the fence matches zero documents, throw and abort the entire transaction. Because lease reclamation also writes the same operation document, a concurrent stale transaction must conflict or fail the final compare-and-set; it must not commit stock/order effects after a newer claim takes ownership.

Keep the final fence check as the last relevant transactional write and bound transaction duration below the lease duration with renewal before transaction entry. Do not rely on an earlier read alone: snapshot reads can be stale. Do not perform Stripe calls, emails, sockets or other external side effects inside the MongoDB transaction; emit them after commit or via an outbox. Worker A losing its lease to Worker B must not be able to mark the operation processed or commit any order/stock effects. A unique token/version also fences post-transaction side effects and outbox claims.

### State machine

Suggested states (names illustrative; persist only those needed):

**CheckoutAttempt**

- `CREATED`: attempt and request idempotency binding persisted before Stripe call.
- `SESSION_CREATE_PENDING`: Stripe request may have been sent; retry only with the same stable request key while safe.
- `SESSION_CREATED`: unique Checkout Session ID attached.
- `PAYMENT_PENDING`: Session exists and payment is not yet confirmed.
- `PAID`: payment has been authoritatively verified; operation processing is eligible.
- `FAILED` / `EXPIRED`: terminal only after authoritative Session state verifies it.
- `RECONCILIATION_REQUIRED`: Session create/payment state cannot be safely established.

**Webhook event receipt**

- `ACCEPTED`: signature verified and receipt persisted.
- `PROCESSING`: worker has claimed event handling (lease/fence).
- `PROCESSED`: corresponding operation/event action completed or safely applied as a no-op.
- `RETRYABLE` / `RECONCILIATION_REQUIRED`: durable recovery remains required.

**PaymentOperation**

- `AWAITING_PAYMENT`: Session is created, but payment is not confirmed.
- `READY`: authoritative Stripe state confirms paid and operation is eligible to fulfill.
- `PROCESSING`: worker has a live fenced lease.
- `PROCESSED`: order, payment state, reservation confirmation, stock effects and operation state are proven committed together.
- `PAYMENT_FAILED` / `EXPIRED`: terminal only after authoritative Stripe status confirms no payment; cannot downgrade `PROCESSED`.
- `RECONCILIATION_REQUIRED`: operation cannot be safely classified; do not refund/cancel/duplicate.
- `REFUND_PENDING`, `REFUND_UNKNOWN`, `REFUNDED`, `REFUND_FAILED`: refund substate or associated intent status, tracked independently from fulfillment state.

Transitions:

1. **Webhook acceptance:** verify signature. Persist the unique receipt and ensure the corresponding attempt/operation exists using a short database transaction/upsert based on the verified event's Session/payment reference. A webhook can race the checkout API's post-Stripe local attachment: when `checkoutAttemptId` metadata resolves to an existing attempt, atomically attach the Session ID if empty and create/find the unique operation; reject/quarantine any conflicting attachment. For a known legacy Session with no attempt, create a clearly marked legacy operation. If durable receipt plus recoverable operation cannot both be guaranteed, return 5xx. Once durable internal ownership exists, return 2xx; do not hold the HTTP request open for fulfillment. Workers recover accepted nonterminal receipts/operations independently of Stripe retries.
2. **New valid paid event:** worker retrieves/validates Checkout Session, checks attempt/session identity, branch/tenant, amount/currency and payment state, then atomically claims the operation with a fresh lease token/version.
3. **Transaction success:** in one MongoDB transaction create the order with correct `restaurantId`, reserve/confirm stock, store Stripe IDs, pass the final lease fence, and transition operation/event to `PROCESSED`.
4. **Duplicate receipt:** if the event receipt is already durably accepted, return 2xx only if its associated recoverable operation/worker ownership is also durable. If it is terminal, return 2xx as a no-op. If receipt exists without a recoverable operation due to legacy/corruption, return 5xx and alert; do not acknowledge lost work.
5. **Existing order/operation discovered:** reconcile by unique Checkout Session operation first. Verify orderCode, Session ID, PaymentIntent ID, tenant/branch, `paymentStatus/isPaid`, order status, reservation status and expected stock completion. Only a consistent `PROCESSED` operation is acknowledged as complete. Inconsistent or partial states are quarantined for reconciliation; never treat mere order existence as success.
6. **Confirmed transaction failure:** this classification is permitted only when the callback failed with a known business error or a confirmed abort, and authoritative records show no committed order/confirmed reservation for the operation. Do not treat unknown commit, network loss or an unclassified error as confirmed failure.
7. **Ambiguous commit:** compatibility handling recognizes either the raw error carrying `UnknownTransactionCommitResult` or C1's exported `AmbiguousTransactionOutcomeError` using its type guard/`instanceof` check. Reconcile authoritative operation/order/reservation state. If processed invariants agree, mark receipt processed. If no fulfillment committed and the operation remains eligible, retry the same fenced operation. If state is partial/inconsistent or unavailable, persist `RECONCILIATION_REQUIRED`; do not refund, cancel or create a blind second order.
8. **Unresolved outcome:** durable worker ownership is the primary recovery path. Return 2xx only after inbox and operation are durably accepted; otherwise return 5xx. Alert/manual queue owns irreducibly inconsistent cases. Stripe retries are a secondary signal, not the recovery guarantee.
9. **Confirmed business failure / refund:** create one unique durable refund intent only after confirmed failure and explicit compensation policy. Use a deterministic Stripe idempotency key, persist the Stripe refund ID/status, and reconcile uncertain Stripe responses before another create request. Do not cancel stock/order as a side effect of an unknown transaction or refund outcome.

### Webhook acknowledgement contract

1. Verify the raw-body signature before accepting any event.
2. For relevant event types, persist the unique event receipt and ensure a durable CheckoutAttempt/PaymentOperation association exists before returning success. Prefer doing receipt + operation acceptance atomically. Duplicate-key races reload and verify the existing durable association.
3. Return 2xx once the database guarantees durable internal ownership and recovery (accepted inbox/operation plus a worker that scans persisted nonterminal states). The response means “accepted for processing,” not “order fulfilled.”
4. Return 5xx if receipt/operation persistence, association, or durable ownership cannot be established. Use a generic response; never expose raw driver or Stripe errors.
5. If a durable receipt already exists, return 2xx only when it is terminal or its recoverable nonterminal operation is still guaranteed to be found by the worker. Never return 2xx for untracked work.
6. Worker scanning, lease expiry/reclaim, alerting and manual reconciliation operate independently of Stripe's retry schedule. Provider retries must not be needed to recover an accepted event.

### Delayed payment events

The current checkout creation explicitly sets `payment_method_types: ['card']` (`server/src/modules/order/order.service.ts:357-360`), so delayed payment methods are not enabled in the inspected configuration. Before enabling any delayed method or automatic payment-method discovery, add processing for:

- `checkout.session.async_payment_succeeded`: retrieve the Session, verify it is paid and matches the attempt/operation, then transition `AWAITING_PAYMENT` to `READY` and run the same fenced fulfillment flow.
- `checkout.session.async_payment_failed`: retrieve authoritative Session state and transition only a nonterminal awaiting operation to `PAYMENT_FAILED`; do not downgrade `PROCESSED`.
- `checkout.session.expired` and payment-intent failure: record as events and re-check current Session/operation state; never overwrite `READY`/`PROCESSING`/`PROCESSED` from stale or out-of-order events.

State transitions must be compare-and-set and monotonic. `checkout.session.completed` is not by itself proof of a paid Session when delayed methods are enabled; use the authoritative `payment_status` and relevant async event/retrieval state. Before delayed methods are configured, reject or safely quarantine unexpected async events rather than silently dropping a potentially paid event.

The business decision for inventory shortages after a successful payment must be explicit: hold for manual fulfillment, or enter the durable refund workflow. It must not be an implicit catch-all.

## 5. Stripe HTTP and retry strategy

- **2xx:** after signature verification and durable inbox acceptance has atomically persisted the unique receipt plus a recoverable operation/attempt association; the response means accepted, not fulfilled. Also return 2xx for terminal processed duplicates or an already accepted nonterminal duplicate that is guaranteed to be recovered by the worker.
- **Non-2xx (for example 500):** receipt/operation persistence or durable ownership could not be established, or an already-existing receipt is corrupt and has no recoverable operation. Do not return 5xx merely because fulfillment remains pending after durable acceptance. Response body should be generic and contain no driver/tenant/internal details.
- **Confirmed business failure:** if durably recorded and the operation is fully compensated according to policy, acknowledge; if compensation remains pending, return retryable failure and let the durable worker own it.
- **Reconciliation failure / inconsistent state:** no immediate refund/cancellation; persist `RECONCILIATION_REQUIRED`, alert and return 2xx only after durable internal recovery/manual ownership is guaranteed. Return 5xx if that durable ownership cannot be recorded. Never use provider retries as the sole recovery path.

Stripe SDK `17.7.0` typings expose `RequestOptions.idempotencyKey` (`server/node_modules/stripe/types/lib.d.ts:117-127`), so a stable key can be passed as the second argument to `stripe.refunds.create()`. This prevents duplicate create requests within Stripe's idempotency semantics; it is not a substitute for persisting refund intent/status, and implementation must confirm behavior for the deployed Stripe account/API and handle idempotency-key parameter mismatch correctly.

Provider duplicate delivery and event replay must be assumed. Unique event receipt and payment-operation constraints, atomic claims/leases, and persisted terminal results are required to make concurrent/replayed handling deterministic.

### Refund recovery contract

- Create a durable refund intent before calling Stripe. Enforce a unique intent identity such as `(paymentOperationId, refundPurpose, compensationVersion)` for the single automatic full-refund purpose. If partial/multiple legitimate refunds are added, each must have a separately authorized unique business intent; do not make `paymentOperationId` alone a universal one-refund limit.
- Store amount, currency, reason, operation reference, deterministic Stripe idempotency key and status. Statuses should distinguish `PENDING` (not sent), `SUBMITTING`, `UNKNOWN` (request may have succeeded but response is uncertain), `SUCCEEDED`, and `FAILED` (with retryable/permanent reason). Persist `stripeRefundId` as soon as returned.
- Derive the Stripe key deterministically from the durable refund intent ID (for example `rms-refund:<refundIntentId>`), and include the intent ID in Stripe refund metadata. Duplicate webhook events resolve to the same payment operation and refund intent; they must never create a second intent for the same compensation purpose.
- On a timeout/connection loss, mark `UNKNOWN`, not failed. First retrieve the known Stripe refund ID if present. If not, query/list refunds for the PaymentIntent and match the durable intent metadata plus amount/currency. Confirm exact Stripe SDK/API query support during implementation. If a matching refund is found, attach its ID and mark `SUCCEEDED`.
- Stripe may prune idempotency keys after at least 24 hours. Do not retry a create solely because the same key is available in local storage. After the safe provider retention period, reconcile by Stripe refund ID or list/search using PaymentIntent and intent metadata. If the result cannot be proven, retain `UNKNOWN` and escalate for manual review; never blindly resubmit and risk a second refund.
- A confirmed Stripe rejection may move to `FAILED` only after classifying the response and recording it. Retryable failures remain recoverable with bounded retries; permanent failure requires explicit operational disposition. A refund's success does not itself authorize stock restoration/cancellation unless a separately approved business policy performs and reconciles that operation.

## 6. Architecture options and recommendation

| Option | Benefits | Limitations |
|---|---|---|
| Reconcile using existing order/orderCode/Stripe IDs | Smallest source change; unique orderCode protects against some duplicate order creation. | Session/PI IDs are non-unique and absent after rollback; does not dedupe event IDs; cannot represent pending/ambiguous/refund states; not enough for durable recovery. |
| Durable event inbox only | Records Stripe event IDs and supports replay/monitoring. | Different events for the same Checkout Session can still race unless the payment operation itself has a unique Session ID. |
| CheckoutAttempt + idempotent payment operation + event receipt | Covers identity before Stripe returns a Session ID, duplicate event/session delivery, explicit state, reconciliation and recovery. | Requires schema/index deployment, worker/monitoring, stable client request identity and migration/index preflight. |
| Reconciliation worker without durable operation state | Can retry work operationally. | No durable authoritative queue/claim; restarts and provider retry exhaustion can lose the recovery obligation. |

**Recommendation:** implement the durable CheckoutAttempt → PaymentOperation → event receipt model. Keep the existing unique `orderCode` as a secondary invariant. Persist the attempt before the Stripe create request, attach the returned Session ID, persist event acceptance and ensure an operation exists before webhook 2xx. Atomically update the fenced operation to `PROCESSED` in the same transaction as order and stock confirmation. Add an independently recovering lease-based worker and a manual alert path for inconsistent outcomes. Do not expand or rely on `IdempotencyModel`.

### Index and migration requirements

Required:

- Unique index on scoped client request idempotency key for `CheckoutAttempt` (if request identity is required), and unique index on `checkoutAttemptId`.
- Unique index on Checkout Session identity on `CheckoutAttempt` once attached.
- Unique index on `stripeEventId` for webhook receipts.
- Unique index on scoped `stripeCheckoutSessionId` for payment operations.
- Unique index on refund intent business identity; unique sparse index on Stripe refund ID where supported/appropriate.
- Unique operation association from order to Checkout Session, preferably a unique sparse/partial index after duplicate audit and cleanup.
- Indexes for nonterminal attempt/operation/receipt status and lease expiry to drive worker scans, plus claim/update filters.

Before creating or changing any index:

1. In a separately approved controlled environment, inspect actual deployed index definitions; Mongoose schema declarations do not prove an index exists in every database.
2. Read-only scan existing orders, idempotency records, Stripe sessions/IDs available in persisted records, refunds and reservations for duplicate/collision candidates, malformed/missing restaurant/branch references, and orphan states. Preserve financial records; do not auto-merge or delete.
3. Build a migration inventory with counts and a per-record resolution outcome. Resolve collisions manually before enforcing uniqueness.
4. Create new collections/indexes before enabling writes that depend on them; verify index build success before deploying the writer/worker.
5. Keep old optional fields readable through the transition. Do not drop legacy indexes/fields in the same rollout.

The Order schema's existing sparse Stripe ID indexes are not unique. Schema/index migration is required for the recommended durable model; no migration or database operation was performed for this plan.

### Legacy Checkout Session cutover

Sessions created before `CheckoutAttempt`/`PaymentOperation` exist must be handled as a separate reconciliation cohort:

1. Discover sessions from existing signed webhook receipts/replays where available, persisted order `stripeCheckoutSessionId`/PaymentIntent ID, legacy client idempotency response payloads, and paginated Stripe Session listing over the agreed migration window. Do not rely on the current “last 20 Sessions” fallback.
2. Validate Session ID, `orderCode`, branch ID, payment status, amount/currency, and metadata completeness against local order/branch data. Resolve restaurant from Branch. Do not trust metadata alone.
3. For an existing order, import a `LEGACY` operation only when the Session identity and orderCode agree and payment, order, reservation and stock states are consistent. Mark it terminal only after these invariants are verified.
4. For a paid Session with no order, create a `LEGACY_RECONCILIATION_REQUIRED` operation. It may enter the same fulfillment processor only after unique orderCode availability, valid branch/restaurant, complete trusted metadata, expected amount/currency, no conflicting reservation/order/session, and explicit migration policy are verified. Otherwise route it to manual financial/stock reconciliation. Never refund or reject it solely because it lacks a new attempt record.
5. For unpaid/pending Sessions, import as `AWAITING_PAYMENT` with no order/stock fulfillment. Re-fetch authoritative Session state and apply expiry/failure transitions monotonically. If old metadata is incomplete or Session state cannot be retrieved, quarantine and escalate.
6. If multiple Sessions match one orderCode/attempt or one Session maps to multiple local records, do not choose one automatically; stop and reconcile manually.
7. Keep legacy processing enabled only for a bounded, measured cutover window. Record cohort counts and unresolved cases; after closure, reject new legacy imports but retain lookup/recovery capability for audit.

No legacy paid Session is automatically dropped, treated as a new-attempt Session, or refunded merely because it lacks a `CheckoutAttempt`.

## 7. Affected files and implementation boundaries

### Required for W1

- `server/src/controllers/webhookController.ts`: separate verified success, confirmed failure, duplicate, ambiguous and unresolved paths; remove catch-all refund/cancel; reconcile by operation and reservation; use generic safe HTTP errors.
- `server/src/modules/order/order.service.ts`: require/resume a stable checkout attempt, persist it before Stripe, use the stable Stripe create idempotency key, include attempt metadata, attach Session ID, validate/create payment operation. Ensure callback operation is tied to server-resolved branch and restaurant.
- `server/src/modules/order/order.model.ts`: persist operation linkage and add unique sparse/partial Checkout Session identity after data/index preflight; preserve existing order fields.
- New CheckoutAttempt, webhook event receipt and PaymentOperation model(s)/repository/service: unique identities, atomic inbox acceptance, atomic lease claim/renewal, final transaction fence, state transitions, legacy adoption and reconciliation queries.
- `server/src/modules/order/order.controller.ts`: remove order-creation behavior from `healStripeOrder()` or make it delegate to the durable processor; never mark an order paid before stock confirmation; stop swallowing reconciliation failure as `null`.
- `server/src/modules/order/order.orchestrator.ts`: keep payment/order/stock confirmation state transitions transactionally consistent; ensure the handler can distinguish already-processed order state without skipping required side effects.
- `server/src/modules/stock/stock.service.ts`: only minimal integration needed to verify reservation state and ensure confirmed operations do not run release compensation accidentally; no unrelated stock refactor.
- Worker/scheduler module and registration: process stale nonterminal payment operations; bounded retry, alerting and manual intervention.
- `server/src/modules/refund/refund.model.ts` and `refund.service.ts` or a dedicated payment-refund operation: persist unique refund intents, idempotency key, Stripe refund ID and pending/unknown/succeeded/failed state; reconcile uncertain Stripe responses beyond the provider idempotency window.
- Migrations/index deployment scripts and focused test files.
- Worker/scheduler registration and operational monitoring for lease expiry, inbox recovery, legacy cohort and refund uncertainty.

### Explicitly outside W1

- No changes to unrelated transaction consumers (inventory wastage, bank approval, generic order cancellation, reservation cleanup) unless the reviewed implementation discovers a direct dependency. Track their ambiguity/idempotency hardening as separate follow-up work.
- No modification to schemas/indexes until migration preflight and duplicate-data handling are approved.
- No automatic stock release, order cancellation or Stripe refund for an ambiguous transaction.
- No API response containing raw MongoDB/Stripe errors or sensitive identifiers.

## 7A. C1/W1 dependency and coordinated deployment sequence

The shared helper and webhook must not cross the ambiguity behavior boundary in the same uncoordinated rolling deployment.

1. **Bridge release (helper still legacy):** deploy webhook code that recognizes (a) raw errors only when they carry the actual `UnknownTransactionCommitResult` label and (b) C1's exported `AmbiguousTransactionOutcomeError` using its type guard/`instanceof` check. Both paths suppress automatic refund and cancellation and enter reconciliation/retry handling. Do not classify code 64 or arbitrary message text. Keep helper behavior unchanged in this release.
2. **Drain/verify bridge fleet:** route webhook traffic only to bridge-capable instances; verify all old webhook instances are drained and no queue/worker uses the old compensation handler. Exercise both raw-label and typed-error branches with unit tests. If the deployment platform cannot guarantee that, split webhook into a separately versioned service/route or pause webhook delivery during the transition; do not proceed with mixed unsafe webhook handlers.
3. **Enable C1 typed helper outcome:** after fleet verification, deploy/enable the shared helper's typed ambiguity error. During the transition the bridge continues to accept both raw driver label and typed error. No bridge instance can be retired until all helper instances are confirmed on the typed-capable release.
4. **Deploy durable schema/indexes and compatible readers:** after read-only duplicate/index preflight and approved migration, create the new collections/indexes and deploy code that can read both legacy and new records. Do not enable durable inbox acknowledgements before worker recovery is live.
5. **Enable CheckoutAttempt writes, inbox and worker:** enable attempt persistence before Stripe create requests; verify the worker scans all durable nonterminal operations. Turn on durable event acceptance only after the worker and alerting are operational.
6. **Enable fenced fulfillment and legacy cohort:** use staged traffic/feature flags. Observe duplicate-key, stale-lease, unresolved operation and refund metrics before broad rollout. The raw-label bridge remains until all transaction helpers have switched and operational evidence confirms no old binaries remain.
7. **Retire compatibility only in a later release:** remove raw-label compatibility only after a measured period with no legacy helper processes and after an independently reviewed change. Do not couple removal to the first successful W1 deploy.

For blue/green or rolling deployments, readiness must include an application-version capability marker (`webhookAmbiguityBridge=true`) and routing must exclude instances lacking it before the helper feature flag is enabled. If simultaneous old/new webhook workers cannot be prevented, pause the endpoint or deploy a compatible bridge-only version fleet-wide first. A rollback must keep the bridge and must never restore the catch-all refund/cancel behavior.

## 8. Race conditions and consistency requirements

1. **Concurrent duplicate deliveries:** unique event receipt prevents duplicate event processing; unique operation by Session ID serializes distinct events for one Session. Claim must use an atomic state/lease compare-and-set.
2. **Order creation races:** retain unique `orderCode`; also enforce unique Session ID on operation/order. On duplicate-key error, reload the operation and reconcile instead of refunding.
3. **Commit ambiguity:** order, reservation, inventory confirmation, Stripe identifiers and operation `PROCESSED` state must be in the same transaction. The state record is the authoritative indicator after commit retry exhaustion.
4. **Checkout Session creation ambiguity:** add a stable Stripe request idempotency key tied to the client order-creation attempt and persist the Session before responding where architecture allows. The current controller writes its own idempotency record after Stripe creation, so a failed response can leave a live untracked Session.
5. **Refund ambiguity:** record refund intent before Stripe call; reuse one deterministic key; persist refund ID/status after response; a recovery worker reconciles Stripe before another call. Do not create two refunds for duplicate event IDs.
6. **Stock release:** never release a `CONFIRMED` reservation as a side effect of an unknown payment transaction. Confirmed business compensation must be a separate explicit workflow with verified refund and inventory policy.
7. **Metadata integrity:** resolve branch and restaurant from the database and verify they match the stored checkout operation. Validate amount/currency against the expected operation total before marking paid; the current webhook checks `payment_status` but does not compare `amount_total`/currency to calculated totals.
8. **Events arriving out of order:** `checkout.session.expired` or `payment_intent.payment_failed` must not overwrite a completed/paid operation. State transitions must be monotonic or explicitly guarded by provider event time and current authoritative Session state.
9. **Monitoring:** alert on stale `PROCESSING`, `RECONCILIATION_REQUIRED`, `REFUND_PENDING` and index conflicts; expose a safe internal/manual recovery process with audit trail.

## 9. Regression and runtime test plan

### Unit/service tests (mock Stripe and transaction boundary)

- Valid paid Session creates one operation and processes exactly once.
- Duplicate same Stripe event ID returns the stored terminal outcome without repeating stock confirmation/refund.
- Different event IDs for the same Checkout Session still resolve to one payment operation/order.
- Concurrent processing claims only one active worker; losing worker reloads/reconciles.
- CheckoutAttempt is persisted before Stripe creation; replaying the same client request key resolves the same local attempt and uses the same Stripe request idempotency key and parameters.
- Crash after Stripe creates a Session but before local attachment: within the provider key window, retry attaches the same Session; after the window, the system searches by attempt metadata and does not issue a blind create if no unique match can be proved.
- Two or more Sessions matching one attempt or orderCode are quarantined; no duplicate fulfillment or automatic refund.
- Inbox acceptance persists both event receipt and recoverable operation atomically; simulated persistence/association failure returns 5xx, not 2xx.
- Duplicate webhook delivery after 2xx but before worker execution is recovered by the worker without another Stripe delivery.
- Receipt exists but operation is missing/corrupt: no 2xx acknowledgement; alert and repair path are exercised.
- Worker A claims with token/version A; its lease expires; Worker B atomically claims with token/version B; A's final fenced transaction update matches zero or conflicts and aborts all order/reservation/stock writes; B alone may commit.
- Lease renewal failure forces worker to stop before transaction; a stale token cannot renew or complete.
- Raw `UnknownTransactionCommitResult` label and `AmbiguousTransactionOutcomeError` both enter no-compensation reconciliation; code 64 without the label does not get misclassified.
- Mixed-version rollout test verifies old webhook code is drained before helper typed ambiguity is enabled; compatibility bridge remains functional across both error representations.
- Existing order with matching Session ID, paid state, correct branch/restaurant and confirmed reservation is acknowledged.
- Existing order with mismatched Session ID, wrong tenant/branch, pending payment, cancelled status, or missing/incorrect reservation is quarantined; no refund/cancel/order creation.
- `AmbiguousTransactionOutcomeError` followed by committed `PROCESSED` operation returns 2xx and triggers no compensation.
- Ambiguous outcome with no committed order leaves operation retryable; same operation may resume without duplicate order or reservation.
- Ambiguous read/reconciliation failure persists durable unresolved state and alerts; after inbox acceptance it returns 2xx because internal recovery owns it, while failure to persist that state returns 5xx. Never refund/cancel.
- Confirmed stock/business failure records a refund intent only under explicit policy; repeated attempts use the same idempotency key and do not create duplicate Stripe refunds.
- Unique refund-intent constraint prevents a duplicate webhook from creating a second intent for the same compensation purpose.
- Stripe refund timeout/ambiguous response persists `UNKNOWN`, reconciles by refund ID or PaymentIntent/intent metadata, and does not blindly submit after the idempotency window.
- A confirmed Stripe refund response persists `stripeRefundId` and `SUCCEEDED`; a definitive failure persists `FAILED` without misclassifying network ambiguity.
- Transaction abort confirmed, no matching order/reservation, and explicitly refundable business failure enters refund workflow.
- Order creation resolves restaurant from branch, rejects invalid/mismatched branch metadata, and persists required `restaurantId`.
- Amount/currency mismatch is not marked paid or confirmed.
- `healStripeOrder()` no longer creates orders outside the durable payment processor and no longer hides unresolved state as a normal 404.
- Expired/failed payment events cannot downgrade a processed operation.
- Current `card`-only checkout handles current events; unexpected async events are retained/quarantined. If delayed methods are enabled in a test configuration, async success fulfills once and async failure/expiration cannot downgrade a processed operation.
- Legacy pending Session is imported as awaiting payment without order/stock effects; legacy paid Session is either fully validated and adopted or escalated without silent rejection/refund.
- Error responses never include raw driver error, Stripe secrets, or full payment metadata.

### MongoDB/Stripe integration tests

- Replica-set MongoDB integration tests validate atomic persistence of order, reservation, stock, operation and receipt.
- Force transaction abort after each write boundary and verify no partial order/stock/processed operation remains.
- Concurrent duplicate delivery and duplicate-key races run against an isolated replica set.
- Race a stale lease owner against a reclaiming worker with real transactions; verify the fencing update serializes ownership and stale transaction effects roll back.
- Exercise genuine `UnknownTransactionCommitResult` using a supported MongoDB replica-set failpoint or controlled network fault for the deployed server/driver combination; assert same operation is reconciled and no callback-side external action is duplicated.
- Use Stripe test mode or a mocked Stripe API for checkout request idempotency, Session recovery, refund idempotency, timeout/replay and refund retrieval; no production Stripe calls.
- Test worker restart/recovery of stale leases and operations after provider retries stop.
- Simulate Stripe idempotency-key retention expiry in a mock/contract test; assert automatic create/refund resubmission stops and enters reconciliation/manual escalation.
- Run a legacy-session migration rehearsal with duplicate and inconsistent records; verify no auto-merge, false paid marking, refund or stock change.

Current code has `server/src/scripts/api_test_runner.ts` with webhook-oriented scenarios, but it is a script rather than a focused test suite and includes mock signatures. It was not run. No dedicated webhook unit/spec files were found in the server tree during this read-only review.

## 10. Phased implementation and acceptance gates

### W1-A — Compatibility bridge and C1 sequencing

- Deploy a webhook compatibility bridge recognizing the raw UnknownTransactionCommitResult label and future typed ambiguous error.
- Remove all automatic refund/cancellation behavior for either ambiguity representation.
- Keep helper typed-error emission disabled until the bridge fleet is verified and old webhook instances are drained.
- Then enable C1 typed outcome while retaining raw-label compatibility.

**Accept when:** every webhook-serving instance is bridge-capable before the helper can emit the typed error; automated tests prove both forms avoid compensation; rollback preserves the bridge.

### W1-B — Preflight and baseline correctness

- Independently review C1 helper behavior and exact `AmbiguousTransactionOutcomeError` contract.
- Verify actual MongoDB indexes and duplicate data in a controlled environment.
- Fix required `restaurantId` resolution from Branch for webhook and all order creation/recovery paths.
- Verify Session amount/currency and branch/tenant identity against persisted checkout operation.
- Agree business policy for stock failure after payment.
- Design and rehearse legacy Session inventory/cutover; resolve duplicate and inconsistent financial records.

**Accept when:** checkout/order identity is server-authoritative; required schema fields are supplied; migration can be applied without silently losing or merging historical data.

### W1-C — Durable attempt, inbox and atomic processing

- Add CheckoutAttempt, event receipt and PaymentOperation models, unique indexes, repository/service and fenced atomic lease.
- Persist CheckoutAttempt before Stripe Session creation; use stable request identity and Stripe idempotency key; attach Session ID safely.
- Persist inbox receipt + recoverable operation before acknowledging webhook with 2xx.
- Process order, reservation, stock confirmation, Stripe IDs and operation terminal state atomically with a final lease-token/version fence.
- Handle same-event duplicates, same-session different events, duplicate-key races and ambiguous commits via authoritative reload.

**Accept when:** tests prove at most one order/reservation/stock confirmation for a Session, no stale worker can commit after lease loss, no accepted event lacks durable recovery ownership, and every ambiguous attempt maps to either confirmed processed state or durable unresolved state.

### W1-D — Compensation, legacy adoption and recovery

- Remove immediate catch-all refund/cancellation.
- Implement unique durable refund intent/status and deterministic Stripe idempotency; reconcile uncertain refund calls even after provider idempotency key retention.
- Add bounded background recovery for inbox, operation, checkout-attempt and refund states; add monitored manual queue.
- Import legacy pending/paid sessions using the explicit cohort checks; quarantine ambiguous or conflicting records.
- Remove/refactor `healStripeOrder()` so reads do not create paid orders independently.
- Add delayed-payment handlers before enabling delayed payment methods; protect terminal processed state against out-of-order failures.

**Accept when:** no ambiguous transaction or refund outcome can trigger an unverified second order, refund, cancellation or stock release; stale operations are recoverable after webhook delivery ends.

### W1-E — Verification and rollout

- Run focused unit/service tests, isolated replica-set transaction/failpoint tests, Stripe test-mode tests and server type-check.
- Deploy indexes only after duplicate audit; verify actual index builds before enabling writes; use staged rollout and monitor nonterminal states, lease conflicts, duplicate-key rates and unknown refunds.
- Keep operational runbook for reconciliation and rollback.

**Accept when:** all tests pass, actual required indexes are confirmed, staged monitoring is healthy, and operators can safely resolve pending/inconsistent operations.

## 11. Rollback and operational safety

- Feature-flag the new processor; do not revert to immediate refund/cancel behavior on flag-off.
- On rollout failure, pause new automatic processing and retain durable RECEIVED/PROCESSING records for manual or later recovery.
- Do not drop unique indexes or delete operation/event records as rollback.
- Keep the old read fallback disabled once it can create a paid order independently; reverting to it reintroduces duplicate/partial-stock risk.
- Refunds already submitted to Stripe are irreversible through a code rollback. Reconcile Stripe refund IDs/status before any manual retry.
- Preserve operation state and audit history through application rollback; deploy schema/index changes in backward-compatible order.

## Final planning verdict

**READY FOR PLAN REVIEW — the dependency cycle now has a safe staged rollout, and the plan specifies durable pre-Session identity, inbox acknowledgement, fenced processing, legacy migration and refund reconciliation. This is not authorization to skip the gates: helper typed ambiguity must remain disabled until the compatibility bridge is deployed and verified; application implementation still requires approved schema/index/data preflight, `restaurantId` resolution, and business-policy decisions.** No database operations or Stripe API calls were performed; no runtime validation is claimed.
