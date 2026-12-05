# Multi-tenant RMS remediation master plan

27 November 2026. The baseline covers 46 findings, 29 mounted resource routers and 40 registered model declarations. The original audit and its SEC-001 evidence remain the historical baseline. Track current status and batch evidence in `MULTI_TENANT_RMS_REMEDIATION_LOG.md`.

## Execution sequence

The stage numbers group deliverables. Start independent fixes as soon as their dependencies permit. Sequence within each stage follows the issue list below. Cross-stage dependencies take precedence, particularly for storefront selection, refunds, reporting and the MongoDB fixture. SEC-001 already passed its isolated checks. Re-run it when shared authentication changes.

- **Stage 0 — Operational containment.** PROD-001
- **Stage 1 — Authority, selection and validated input.** API-001, API-011, SEC-018
- **Stage 2 — Account and restaurant management.** SEC-001, SEC-002
- **Stage 3 — Ownership relationships and collection predicates.** DB-004, DB-001, DB-003, API-004
- **Stage 4 — Protected backend operations.** SEC-010, SEC-011, SEC-012, SEC-009, API-010
- **Stage 5 — Floor, reservations, orders and dispatch.** SEC-003, API-008, API-003, SEC-004, SEC-015, SEC-005, SEC-006, SEC-008
- **Stage 6 — Inventory and stock integrity.** FIN-008, FIN-002
- **Stage 7 — Payments, refunds and payroll.** FIN-004, SEC-016, FIN-007, FIN-006, API-007, FIN-001, API-009, SEC-007, FIN-005, FIN-003
- **Stage 8 — Realtime and background delivery.** API-006
- **Stage 9 — Admin selection and cache isolation.** API-002, FE-001
- **Stage 10 — Storefront identity and public responses.** SEC-014, SEC-013, FE-002
- **Stage 11 — Reporting and exports.** SEC-017, DB-002, API-005
- **Stage 12 — Performance and reliability.** PERF-001
- **Stage 13 — Regression gates.** Run negative and positive HTTP matrices, rollback, concurrency, safe builds and cross-application regressions.
- **Stage 14 — Release verification.** PROD-002

## Verification and release gates

Use both HTTP alias families, current signed identities, two unrelated owners, sibling branches, branch and restaurant managers, staff, customers and guests. Verify returned fields and persistent side effects. Exercise public contract changes with the actual clients. Compare stock movements, settled amounts, deductions and booking capacity against independent synthetic fixtures under concurrency and retry. Use fake external providers and an isolated replica set. Test browser cache lifetime across delayed responses, logout and account replacement. An unsupported business decision pauses only its affected operation.

Production containment, credential rotation, legacy data and index inspection, backup restoration, payment settlement confirmation and deployment require the operator. Capture their evidence independently of local verification. Keep timer startup, external notifications, provider calls, application startup index synchronization and configured database scripts out of test runs.

## Inventory and dependencies

### PROD-001 — Tracked environment configuration

**HIGH · Stage 0.** git ls-files lists server/.env, admin/.env and client/.env despite ignore rules. The server reads private provider and database credentials from environment configuration. Tracking is confirmed. Current credential validity, contents and historical exposure were not assessed.

- Affected sources at audit baseline — `server/.gitignore:16`, `admin/.gitignore:16`, `client/.gitignore:16`.
- Dependencies — Operator access to history and secret store for live actions.
- Correction — Inventory repository access and historical exposure privately, rotate affected credentials, and move operational configuration to the deployment secret store. Keep placeholder examples.
- Verification — Review tracked paths and sanitized history with the owner and verify affected credentials have been replaced where necessary.

### API-001 — Tenant onboarding and selection

**MEDIUM · Stage 1.** Restaurant creation omits required owner. The admin guard also requires an existing active owned restaurant. For an existing multi-owner, an owned user.restaurantId takes precedence over an explicitly requested different owned tenant, so a successful request can reflect the wrong selection.

- Affected sources at audit baseline — `server/src/models/Restaurant.ts:91`, `server/src/services/restaurantService.ts:25`, `server/src/utils/authorizationScope.ts:129`, `server/src/utils/authorizationScope.ts:146`.
- Dependencies — Verified JWT and persisted admin role; first-owner eligibility contract.
- Correction — Define first-owner provisioning, derive owner from identity, and honor an explicit validated tenant selection. Use a clear no-selection state for multi-owners.
- Verification — Provision the first restaurant in an isolated fixture, then select the second of two owned tenants and verify read and write destinations.

### API-011 — Normalized query input

**MEDIUM · Stage 1.** Express 5 exposes query via a getter. The validator modifies objects from repeated getter reads, so the next middleware can receive the unnormalized original query. The menu query builder merges arbitrary surviving field names with its base query. Parsed defaults and removal of unknown fields are unreliable.

- Affected sources at audit baseline — `server/src/middleware/validate.ts:53`, `server/src/modules/product/product.service.ts:52`, `server/src/utils/apiFeatures.ts:34`, `server/src/schemas/additionalSchemas.ts:454`.
- Dependencies — Express 5 and Zod request boundary.
- Correction — Store validated query data once and have controllers consume that object. Allowlist customer filter/sort fields and build ownership predicates independently.
- Verification — Supply ordinary extra keys and valid coercible strings in an in-memory middleware contract test. Assert the next handler sees exactly the parsed shape.

### SEC-018 — Login verification contract

**HIGH · Stage 1.** Registration issues a usable access/refresh session before email verification. Protected request extraction checks active status but does not require verified email. A new account can use authenticated features before proving mailbox control.

- Affected sources at audit baseline — `server/src/controllers/authController.ts:48`, `server/src/controllers/authController.ts:64`, `server/src/controllers/authController.ts:93`, `server/src/utils/authorizationScope.ts:351`.
- Dependencies — Verification/resend/login contract.
- Correction — Decide which routes require a verified mailbox, issue restricted pre-verification credentials and enforce verification consistently on protected sessions.
- Verification — A new synthetic account should reach only the approved pre-verification operations. Verify the same behavior through login, refresh and existing cookies.

### SEC-001 — User administration

**CRITICAL · Stage 2.** A tenant admin can retrieve another tenant's account by ID. The serialized document also includes the stored refresh credential and one-time code fields when populated. Status, update and delete paths exempt admins from the branch comparison (userService.ts:52,80,208). This exposes identity data and puts account control at risk.

- Affected sources at audit baseline — `server/src/routes/userRoutes.ts:23`, `server/src/controllers/userController.ts:13`, `server/src/services/userService.ts:37`, `server/src/repositories/user.repository.ts:19`, `server/src/models/User.ts:132`.
- Dependencies — Existing authenticated scope.
- Correction — Apply owner-qualified target filters, split customer access from workforce management and allowlist response fields at every list/detail/write boundary. Invalidate potentially exposed sessions if a historical investigation finds exposure.
- Verification — Compare allowed and denied synthetic user IDs across all four operations. Assert response field names for every role and verify account state stays unchanged on denial.

### SEC-002 — Restaurant management

**CRITICAL · Stage 2.** List reads all active tenants. Detail, dashboard and update use the path ID, independently of verified ownership. Delete accepts an ID and checks only that the target has no branches. An owner can read another restaurant's subscription or change another restaurant's settings.

- Affected sources at audit baseline — `server/src/routes/restaurantRoutes.ts:53`, `server/src/controllers/restaurantController.ts:32`, `server/src/services/restaurantService.ts:41`.
- Dependencies — API-001 (validated owner selection).
- Correction — Qualify all target operations by verified ownership, including dashboard and delete. Implement a separate platform role only if the owner defines it.
- Verification — Two restaurant owners must see only their own restaurant(s). Include a branchless foreign restaurant in deletion-denial tests.

### DB-004 — Joined workforce ownership

**MEDIUM · Stage 3.** The staff pipeline scopes its root, but its user lookup joins only by user ID and its shift-assignment join by profile ID/effective date. The roleRef population also selects effective permissions without checking the role's tenant/branch. Inconsistent legacy references can bring foreign identity or permissions into a scoped result. Presence of such records is unverified.

- Affected sources at audit baseline — `server/src/modules/staff/staff.repository.ts:94`, `server/src/modules/staff/staff.repository.ts:108`, `server/src/modules/staff/staff.repository.ts:140`, `server/src/utils/authorizationScope.ts:354`.
- Dependencies — Server-derived authority and registered reference models.
- Correction — Apply compatible owner predicates to each joined collection, explicitly permit eligible system roles, and validate the same relations at assignment time.
- Verification — Build one deliberately mismatched synthetic parent/child per relation. Verify the foreign identity or role never contributes to output or authority.

### DB-001 — Stock history and settings filters

**MEDIUM · Stage 3.** The common filter adds restaurantId to branch-only stock collections. Under Mongoose 8 default query behavior, normally written rows do not match. Settings updates add branchId to a tenant-only model in selected-branch mode. Operators may see an empty movement history or a failed settings update.

- Affected sources at audit baseline — `server/src/modules/stock/stock.controller.ts:19`, `server/src/modules/stock/stockLog.model.ts:46`, `server/src/modules/stock/stockReservation.model.ts:27`, `server/src/modules/settings/settings.service.ts:39`, `server/src/repositories/base.repository.ts:15`.
- Dependencies — Verified allowed branch set.
- Correction — Use model-appropriate scope predicates. For branch-only resources restrict branch to verified tenant members. Use tenant ownership alone for shared settings.
- Verification — Seed stock events in A1/A2 and tenant-level settings. Verify branch history, allowed consolidation and consistent settings in both views.

### DB-003 — Duplicate index declarations

**LOW · Stage 3.** Schema loading emitted duplicate-index warnings during the offline checks. Several keys are defined both inline and with schema.index. SKU is globally unique, which requires a separate business decision for independent tenant catalogs.

- Affected sources at audit baseline — `server/src/modules/inventory/inventory.model.ts:59`, `server/src/modules/inventory/inventory.model.ts:129`, `server/src/models/User.ts:202`.
- Dependencies — Current schema declarations; live index review is separate.
- Correction — Deduplicate schema declarations and compare live indexes under a separately approved read-only review before changing index definitions.
- Verification — Schema loading emits no duplicate warnings. Verify index names/options and the approved same-SKU policy with two tenants.

### API-004 — Permissions and settings audit trail

**HIGH · Stage 3.** The manager permission assignment is commented out and User has no persisted direct permissions path. The manager audit writes an unsupported resourceType. Settings save precedes an audit entry missing required actor, branch and resource fields. A settings change can be committed while the API reports failure. AuditLog.branch points to Restaurant despite callers supplying branch IDs.

- Affected sources at audit baseline — `server/src/modules/leave/manager/manager.controller.ts:133`, `server/src/modules/settings/settings.controller.ts:32`, `server/src/models/AuditLog.ts:23`, `server/src/models/User.ts:171`.
- Dependencies — Verified actor, owner and target; role permission vocabulary.
- Correction — Persist validated permissions with correct tenant ownership, use typed event writers, and commit each protected action with its audit record. Support tenant-level audit events explicitly.
- Verification — Reload granted/revoked access using a new session. Verify each successful manager/settings mutation has one valid event and no write survives an audit failure.

### SEC-010 — Review moderation

**CRITICAL · Stage 4.** Moderation counts and queries the entire collection, populating author email. Delete exempts all admins from the author check and deletes by ID. The mounted reviews screen therefore can display another tenant's reviews on an ordinary visit.

- Affected sources at audit baseline — `server/src/routes/reviewRoutes.ts:32`, `server/src/controllers/reviewController.ts:323`, `server/src/controllers/reviewController.ts:346`, `admin/src/pages/ReviewsView.tsx:21`.
- Dependencies — API-001 and verified review parents.
- Correction — Scope list, count, detail and delete to the authorized tenant/branch. Resolve legacy ownership through verified order/product parents before exposing records.
- Verification — Verify each visible row, total and delete effect for A1, A2, tenant A and tenant B. Include a legacy review without direct ownership.

### SEC-011 — Coupon administration

**CRITICAL · Stage 4.** The role check admits restaurant admins and managers, then coupon detail, update and delete use coupon ID alone. Detail populates creator email. Managers can edit or delete another tenant's discount.

- Affected sources at audit baseline — `server/src/modules/coupon/coupon.routes.ts:63`, `server/src/modules/coupon/coupon.controller.ts:148`, `server/src/modules/coupon/coupon.service.ts:192`, `server/src/modules/coupon/coupon.service.ts:208`.
- Dependencies — API-001.
- Correction — Require authorized branch ownership on final reads and writes. Define who can manage shared coupons and allowlist mutable fields.
- Verification — Test foreign and shared coupons for all three actions. Confirm checkout pricing remains stable after denied edits.

### SEC-012 — Manager and timekeeping permissions

**HIGH · Stage 4.** Within a branch, ordinary staff can update a manager's profile/status. Attendance create and clock actions accept a target staff or attendance ID and authorize the branch without binding it to the employee. A worker can affect a colleague's timekeeping. The dedicated staff create path disallows managers creating another manager, but staff update accepts a manager role and writes it to the linked account without the same promotion check (staff.schema.ts:153 and staff.service.ts:540).

- Affected sources at audit baseline — `server/src/modules/leave/manager/manager.routes.ts:46`, `server/src/modules/leave/manager/manager.controller.ts:66`, `server/src/modules/attendance/attendance.routes.ts:28`, `server/src/modules/attendance/attendance.controller.ts:148`.
- Dependencies — DB-004, API-004.
- Correction — Gate staff management on its permission. Bind self-service to the actor's staff profile and expose separate authorized supervisor actions.
- Verification — Use two workers and a manager in A1. Verify self-actions, peer denial, manager status protection and supervisor delegation.

### SEC-009 — Deals and profitability

**CRITICAL · Stage 4.** Admin target checks return immediately. Detail, profit, update, status and delete start from global deal IDs. Creation and list derive the tenant from the environment default. Admins can read commercial data or change another tenant's deals. Product verification doesn't validate the ownership of every advertised branch.

- Affected sources at audit baseline — `server/src/modules/deal/deal.routes.ts:29`, `server/src/modules/deal/deal.service.ts:13`, `server/src/modules/deal/deal.service.ts:112`, `server/src/modules/deal/deal.service.ts:208`, `server/src/modules/deal/deal.service.ts:223`, `server/src/modules/deal/deal.controller.ts:49`.
- Dependencies — API-001.
- Correction — Bind the tenant to the verified scope, validate the complete branch set and preserve explicitly authorized multi-branch offers.
- Verification — Create independent deals and legitimate A1+A2 offers. Confirm B cannot inspect profits or mutate offers, even when B equals the process default.

### API-010 — Route precedence

**LOW · Stage 4.** Dynamic detail routes precede literal delivery history/stats and leave stats. The second shift current-assignment route differs only by parameter name. These handlers are shadowed in Express declaration order. Public deal review also validates dealId with a schema requiring menuId (server/src/routes/reviewRoutes.ts:16,29).

- Affected sources at audit baseline — `server/src/modules/delivery/delivery.routes.ts:22`, `server/src/modules/delivery/delivery.routes.ts:29`, `server/src/modules/delivery/delivery.routes.ts:131`, `server/src/modules/leave/leave.routes.ts:193`, `server/src/modules/leave/leave.routes.ts:241`, `server/src/modules/shift/shift.routes.ts:21`.
- Dependencies — Mounted route order and existing response contracts.
- Correction — Register literals before catch-all IDs and consolidate the duplicate shift route while preserving its response contract.
- Verification — Route matching tests should assert the handler reached for each literal and one valid ID.

### SEC-003 — Floor and table status

**CRITICAL · Stage 5.** Table reads precede the staff role guard. A logged-in customer falls through to an empty branch selector. An admin using a header alone also gets an empty selector on requests with an available body object. Table status then queries tables, bookings and dine-in orders without a tenant bound and returns guest/order details. Admin update/delete also skip the comparison for an empty selection (tableController.ts:502,616), and the branch tables alias reads an unchecked path ID for admins. The unguarded req.body.branchId fallback can throw on bodyless requests in Express 5.

- Affected sources at audit baseline — `server/src/routes/tableRoutes.ts:51`, `server/src/controllers/tableController.ts:135`, `server/src/controllers/tableController.ts:177`, `server/src/controllers/tableController.ts:750`, `server/src/controllers/tableController.ts:834`, `server/src/services/branchService.ts:115`.
- Dependencies — API-001.
- Correction — Give customer availability its own projection. Restrict operational reads to staff, use the verified branch or allowed-branch set throughout and validate the target branch on the alias.
- Verification — Assert status and records for each actor with plain GETs, selected branches and tenant-wide mode. Verify that customer roles cannot retrieve guest details and that missing bodies are handled.

### API-008 — Tenant-wide booking fallback

**MEDIUM · Stage 5.** Availability and booking creation resolve absent branch to process defaults, even treating the restaurant default as a branch ID. A public restaurant selection can therefore create a reservation in another default branch or fail with a mismatched identifier.

- Affected sources at audit baseline — `server/src/services/bookingService.ts:143`, `server/src/services/bookingService.ts:356`, `server/src/routes/publicRoutes.ts:133`, `server/src/utils/tenancyValidator.ts:9`.
- Dependencies — Validated public storefront and concrete branch.
- Correction — Require an active branch belonging to the selected storefront for branch-specific operations. Use a storefront default only after verifying membership.
- Verification — With two tenants and a default in B, attempt a branchless A booking and confirm no B booking or availability appears.

### API-003 — Reservation account linkage

**MEDIUM · Stage 5.** Neither create route attaches an optional authenticated user. Sending an access token still leaves req.user unset. Created bookings do not appear in the signed-in customer's history or pass its ownership check.

- Affected sources at audit baseline — `server/src/routes/bookingRoutes.ts:32`, `server/src/routes/publicRoutes.ts:294`, `server/src/controllers/bookingController.ts:184`, `server/src/controllers/bookingController.ts:265`, `client/src/config/api.ts:111`.
- Dependencies — Optional authenticated customer and storefront branch.
- Correction — Resolve optional identity on create, preserve guest bookings, and bind each verified account reservation to its creator.
- Verification — Create as guest and as two registered customers. Check history and self-edit for each.

### SEC-004 — Reservations

**CRITICAL · Stage 5.** Admin list builds a branch predicate only from query.branchId. Header-only and tenant-wide reads can return guests from other restaurants. Admin detail bypasses the customer-owner check. Status and delete use only the booking ID for managers and admins, allowing changes outside their assigned location.

- Affected sources at audit baseline — `server/src/routes/bookingRoutes.ts:35`, `server/src/controllers/bookingController.ts:30`, `server/src/controllers/bookingController.ts:144`, `server/src/controllers/bookingController.ts:291`, `server/src/controllers/bookingController.ts:327`.
- Dependencies — API-008, API-003.
- Correction — Derive allowed branches for lists and counts, use owner-qualified customer detail, and include allowed branch in every staff mutation.
- Verification — A1, A2 and B1 reservations with distinguishable labels. Check response, total and target state for list, detail, status and delete.

### SEC-015 — Table-to-booking integrity

**HIGH · Stage 5.** For a supplied table, create checks the ID format and overlapping bookings, then writes the table alongside the independently selected branch. An existing table from another branch or an absent table can become the parent. Availability checking and insert are separate, so overlapping requests can both pass.

- Affected sources at audit baseline — `server/src/services/bookingService.ts:90`, `server/src/services/bookingService.ts:366`, `server/src/services/bookingService.ts:393`, `server/src/controllers/bookingController.ts:203`, `server/src/models/TableBooking.ts:37`.
- Dependencies — SEC-004, API-008.
- Correction — Look up an active table within the authorized branch, validate party capacity, and serialize overlapping allocations for the same table/time window.
- Verification — Exercise absent, full, inactive and foreign tables, plus simultaneous overlapping reservations. Expect at most one allocation.

### SEC-005 — Order detail and guest privacy

**CRITICAL · Stage 5.** Optional identity detail returns a populated order if order.user is absent, or if the caller is any admin. The order code is a business identifier. The full response can contain guest contact, address, payment and internal order information. Public status has a smaller projection, but selects globally by code.

- Affected sources at audit baseline — `server/src/modules/order/order.routes.ts:68`, `server/src/modules/order/order.controller.ts:311`, `server/src/modules/order/order.repository.ts:124`, `server/src/modules/order/order.model.ts:141`, `server/src/utils/orderIdGenerator.ts:47`.
- Dependencies — Verified workforce scope and own/guest tracking contract.
- Correction — Require scoped staff authorization, account ownership or a separately issued guest tracking capability. Return field-limited public status and receipt DTOs.
- Verification — Use guest and registered orders in both tenants. Validate ownership and serialized fields with unrelated, owning and anonymous principals.

### SEC-006 — Delivery

**CRITICAL · Stage 5.** Any authenticated user can read a delivery by ID, including location history and delivery destination. Removing the OTP leaves personal tracking information. Driver updates use the delivery ID without assigned-driver ownership, and ratings also update by ID. Creation stores the requesting manager/admin as the customer (controller:32).

- Affected sources at audit baseline — `server/src/modules/delivery/delivery.routes.ts:22`, `server/src/modules/delivery/delivery.controller.ts:134`, `server/src/modules/delivery/delivery.service.ts:337`, `server/src/modules/delivery/delivery.service.ts:85`, `server/src/modules/delivery/delivery.controller.ts:325`.
- Dependencies — SEC-005, API-009.
- Correction — Bind order, customer, driver and branch when tracking is created. Require an actor-specific filter and response projection for every transition and read.
- Verification — Fixtures for two customers and two drivers in separate tenants. Verify own tracking, denied foreign reads and writes, event recipients and customer history.

### SEC-008 — Kitchen assignment

**CRITICAL · Stage 5.** The order lookup uses only its ID. Both manual and automatic chef selection search staff independently of the order's restaurant and branch. Ordinary auto-assignment can send work to another tenant without a caller selecting a foreign ID. Later actions verify the recorded chef and inherit that bad assignment.

- Affected sources at audit baseline — `server/src/modules/order/order.routes.ts:99`, `server/src/controllers/kitchenController.ts:7`, `server/src/services/kitchenService.ts:12`.
- Dependencies — SEC-005.
- Correction — Qualify the order and chef with one verified scope, include branch in auto-selection and atomically claim capacity and assignment.
- Verification — Two tenants with eligible chefs and one full branch. Foreign capacity must never satisfy assignment. Verify retries, reassignments and concurrent last-slot claims.

### FIN-008 — Batch expiry and soft deletion

**HIGH · Stage 6.** Expiry and deletion use independent dotted predicates for batch ID, status and remaining quantity. Different elements of the batch array can satisfy these predicates. Soft deletion can pass its zero-remaining guard for a nonempty target when a sibling is empty; the positional update cannot establish all intended conditions on one batch.

- Affected sources at audit baseline — `server/src/modules/inventory/inventory.service.ts:565`, `server/src/modules/inventory/inventory.service.ts:677`, `server/src/modules/inventory/inventory.service.ts:743`.
- Dependencies — Existing inventory scope and movement ledger.
- Correction — Bind all preconditions to the same element using an element match or array filter, and require the quantity/ledger invariants on that element in the final update.
- Verification — Use two batches with opposite eligibility in one item, check wrong-element and repeated expiry/deletion are rejected, and compare quantities and movement costs.

### FIN-002 — Reservation atomicity

**HIGH · Stage 6.** Ingredient increments and reservation upsert omit the caller's session. A later transaction abort does not roll them back. Manual compensation covers an insufficient ingredient but does not span all exceptions or a whole-transaction retry.

- Affected sources at audit baseline — `server/src/modules/stock/stock.service.ts:136`, `server/src/modules/stock/stock.service.ts:151`, `server/src/modules/stock/stock.service.ts:180`, `server/src/modules/stock/stock.service.ts:195`.
- Dependencies — Authorized order and ingredient ancestry.
- Correction — Use the caller's session for all writes, conditionally claim the reservation once per order and publish recalculations after commit.
- Verification — Abort after each ingredient, after the reservation and before commit. Verify counters, reservation count, movement logs and availability converge once.

### FIN-004 — Bank verification and maintenance

**HIGH · Stage 7.** Bank verification falls back to the environment branch when a scoped admin has no concrete selection. The admin cleanup action runs global reservation cleanup and cancels expired orders across branches. Tenant authority is insufficient for platform maintenance.

- Affected sources at audit baseline — `server/src/modules/order/order.controller.ts:394`, `server/src/modules/order/order.service.ts:574`, `server/src/modules/order/order.routes.ts:60`, `server/src/modules/order/order.service.ts:618`.
- Dependencies — API-001, FIN-002 for cleanup.
- Correction — Require a concrete branch for bank decisions and tenant-bound maintenance. Give global cleanup a distinct internal execution identity.
- Verification — Call from owner A in tenant-wide mode while the process default belongs to B. Check bank decisions, cleanup counts and cancellation events.

### SEC-016 — Public order replay cache

**HIGH · Stage 7.** Replay lookup uses a global client-originating key and returns the saved payment response before comparing request scope or contents. The write happens after payment/order creation. A collision can return another checkout response, and simultaneous initial requests can both perform work.

- Affected sources at audit baseline — `server/src/modules/order/order.controller.ts:33`, `server/src/modules/order/order.controller.ts:159`, `server/src/modules/order/order.controller.ts:195`, `server/src/models/Idempotency.ts:9`.
- Dependencies — Scoped checkout identity and immutable attempt schema shared with FIN-001.
- Correction — Claim a scoped key before side effects, store a request fingerprint and stable result, and reconcile interrupted attempts.
- Verification — Repeat a key in two branches and with different actors/payloads, and issue concurrent identical requests against mocked payment services.

### FIN-007 — Tenant tax and pricing policy

**HIGH · Stage 7.** Tenant settings expose an editable taxRate, but checkout calculates every order with a fixed 15% tax. Stripe confirmation also recalculates with current catalog prices instead of an immutable paid quote. A tenant can record or display a total inconsistent with its configured tax or the amount actually collected.

- Affected sources at audit baseline — `server/src/modules/settings/settings.model.ts:38`, `server/src/modules/settings/settings.schema.ts:6`, `server/src/domain/order/order.calculator.ts:29`, `server/src/modules/order/order.service.ts:222`, `server/src/controllers/webhookController.ts:107`.
- Dependencies — Tenant settings, quote currency and rounding contract.
- Correction — Create a tenant-qualified quote with currency, applicable rate, fees and per-line prices. Persist it with checkout and reconcile with the provider's settled amount before booking revenue.
- Verification — Use two tenants with different tax policies, change a menu price between checkout and confirmation, and compare displayed, paid and recorded amounts.

### FIN-006 — Paid order construction

**HIGH · Stage 7.** Both paid-session order constructors omit required restaurantId. A new Stripe-paid order on this path fails Mongoose validation before stock confirmation. The webhook may refund a valid charge and the read-side recovery repeats the missing field. The ordinary order constructor supplies the tenant correctly.

- Affected sources at audit baseline — `server/src/modules/order/order.model.ts:154`, `server/src/modules/order/order.service.ts:236`, `server/src/controllers/webhookController.ts:115`, `server/src/modules/order/order.controller.ts:531`.
- Dependencies — FIN-007; verified checkout branch.
- Correction — Resolve restaurant from the verified checkout branch and persist that pair with the payment attempt. Validate the entire order before initiating compensation.
- Verification — Use the actual Mongoose schema with a signed provider fixture in staging. Assert exactly one paid tenant-owned order and zero refunds for a valid purchase.

### API-007 — Versioned Stripe webhook

**MEDIUM · Stage 7.** Only the unversioned webhook gets the raw body before JSON parsing. The same handler mounted at the versioned API alias receives a parsed object and cannot validate the normal Stripe signature.

- Affected sources at audit baseline — `server/src/app.ts:74`, `server/src/app.ts:84`, `server/src/app.ts:139`, `server/src/modules/order/order.routes.ts:32`, `server/src/controllers/webhookController.ts:21`.
- Dependencies — Existing Stripe signature handler.
- Correction — Mount raw parsing on every published webhook path before JSON or publish a single callback path.
- Verification — Use a provider fixture and test signing secret on both declared paths. Valid events must validate and tampered fixtures must fail.

### FIN-001 — Stripe reconciliation

**HIGH · Stage 7.** An ambiguous commit propagates to a catch that treats processing failure as grounds for a refund. The public read fallback separately recreates a paid order from Stripe. Processor and database outcomes can diverge. No production charge or refund was observed.

- Affected sources at audit baseline — `server/src/controllers/webhookController.ts:61`, `server/src/controllers/webhookController.ts:112`, `server/src/controllers/webhookController.ts:181`, `server/src/utils/transaction.ts:20`, `server/src/modules/order/order.controller.ts:349`, `server/src/modules/order/order.controller.ts:529`.
- Dependencies — SEC-016, FIN-002, FIN-006, API-007.
- Correction — Persist checkout and event identities, distinguish ambiguous from definite failure, reconcile by payment/session ID, and give refunds a durable idempotent operation. Keep public reads side-effect free.
- Verification — With a fake provider and isolated transactional DB, cover lost commit acknowledgements, duplicate/delayed events, refund failure and polling during reconciliation.

### API-009 — Refund approval and reporting

**MEDIUM · Stage 7.** Approval/rejection invoke the BSON ObjectId class as a function. The delivery and loyalty stats paths contain the same call pattern (delivery.service.ts:393 and loyalty.service.ts:266). Refund references use Order/User, while application models register ResturentOrder/ResturentUser. These errors can stop approvals and populated detail/list reads before settlement.

- Affected sources at audit baseline — `server/src/modules/refund/refund.service.ts:80`, `server/src/modules/refund/refund.service.ts:113`, `server/src/modules/refund/refund.model.ts:33`, `server/src/modules/order/order.model.ts:141`, `server/src/models/User.ts:205`.
- Dependencies — Registered order/user models.
- Correction — Construct IDs correctly, use consistent model refs and verify data compatibility before changing production population.
- Verification — Exercise create/detail/approve/reject in isolation with valid populated records and fake payment services.

### SEC-007 — Refunds

**HIGH · Stage 7.** Refund creation takes an order by ID without caller ownership. Detail queries an unscoped refund and requests full related records. With the registered model names, population can fail before a response containing bank details is sent. The create response does return a foreign order/customer reference. Approval/rejection also lack the target boundary and have a separate ObjectId constructor defect. Foreign pending-refund creation is directly supported by the source. The list's branch check does not protect these calls.

- Affected sources at audit baseline — `server/src/modules/refund/refund.routes.ts:57`, `server/src/modules/refund/refund.controller.ts:77`, `server/src/modules/refund/refund.service.ts:24`, `server/src/modules/refund/refund.service.ts:68`, `server/src/modules/refund/refund.service.ts:209`.
- Dependencies — SEC-005, API-009.
- Correction — Load order and refund using the verified scope, restrict bank details and approve with an atomic pending-state transition. Derive branch/customer from the verified order.
- Verification — Test foreign create/detail/review and confirm no payment adapter invocation on denial. Verify valid review once with a mocked adapter.

### FIN-005 — Refund settlement

**HIGH · Stage 7.** The per-request amount check ignores other refunds on the order. Processing runs in a detached promise. Bank and COD records can be marked processed without recorded disbursement evidence, and Stripe refund creation lacks a durable idempotency key. This can misstate settlement even after scope is corrected.

- Affected sources at audit baseline — `server/src/modules/refund/refund.service.ts:30`, `server/src/modules/refund/refund.service.ts:73`, `server/src/modules/refund/refund.service.ts:89`, `server/src/modules/refund/refund.service.ts:142`, `server/src/modules/refund/refund.service.ts:185`.
- Dependencies — SEC-007, API-009, durable provider operation identity.
- Correction — Track the aggregate refundable balance, claim each operation once and persist provider/manual completion evidence.
- Verification — Cover partial refunds up to the paid amount, concurrent approvals, process interruption and reconciliation against a fake provider.

### FIN-003 — Payroll settlement

**HIGH · Stage 7.** markPaymentAsPaid marks pay as paid, then settles advances and dues with separate saves. An interruption leaves a paid salary with outstanding balances and the first guard rejects a retry.

- Affected sources at audit baseline — `server/src/modules/payroll/payroll.service.ts:625`, `server/src/modules/payroll/payroll.service.ts:635`, `server/src/modules/payroll/payroll.service.ts:666`, `server/src/modules/payroll/payroll.service.ts:691`.
- Dependencies — Verified payroll and deduction ownership.
- Correction — Atomically claim unpaid payment and settle deductions in one transaction or durable idempotent ledger operation.
- Verification — Two concurrent payroll approvals and interruptions between deductions must leave one settled payment and matching balances.

### API-006 — Realtime sessions

**MEDIUM · Stage 8.** JWTs carry id while the socket reads _id. Private subscriptions fall back to the socket identifier. Branch and role claims are used without checking current membership/status. Sessions can retain stale subscriptions after reassignment or expiry. No arbitrary client-supplied room-join listener was found.

- Affected sources at audit baseline — `server/src/utils/generateToken.ts:31`, `server/src/websocket/socketManager.ts:39`, `server/src/websocket/socketManager.ts:68`, `server/src/websocket/socketManager.ts:89`.
- Dependencies — API-001, DB-004; current membership at delivery time.
- Correction — Use a shared authenticated scope at connection and membership changes, manage expiry and verify a selected branch before joining.
- Verification — Verify personal delivery, audience isolation, reconnect, suspension and transfer; inspect emitted room membership using synthetic accounts.

### API-002 — Branch switching and manager access

**MEDIUM · Stage 9.** Admin UI locks every assigned non-admin to the home branch. The interceptor prefers user.branchId over the stored selection absent an explicit query. Branch table lookup also pins all managers to the home branch. Restaurant-scoped managers cannot reliably use authorized sibling branches.

- Affected sources at audit baseline — `admin/src/context/BranchContext.tsx:586`, `admin/src/context/BranchContext.tsx:868`, `admin/src/config/api.ts:45`, `server/src/controllers/branchController.ts:212`, `server/src/utils/authorizationScope.ts:249`.
- Dependencies — API-001, SEC-003.
- Correction — Expose effective scope to the UI and apply the same selection rules in hooks, interceptor and branch controller.
- Verification — Restaurant-scope manager switches A1/A2. Branch-scope manager remains locked to A1. Assert metadata, header and rendered view agree.

### FE-001 — Admin cache reuse

**HIGH · Stage 9.** Review data uses one query key across users, tenants and branches. Logout clears lastSelectedBranchId while selection is saved as selectedBranchId. The long-lived query client retains entries with a five-minute default stale time. Branch switching can display the previous records even after API scoping is corrected.

- Affected sources at audit baseline — `admin/src/hooks/review/index.ts:7`, `admin/src/pages/ReviewsView.tsx:21`, `admin/src/main.tsx:8`, `admin/src/context/AuthContext.tsx:152`, `admin/src/context/BranchContext.tsx:911`.
- Dependencies — SEC-010, API-002; authenticated cache identity.
- Correction — Include identity and verified selection in sensitive keys, cancel outstanding loads and clear private cache and persisted context across logout or tenant changes.
- Verification — Hold the A1 response, switch to A2, then sign in as B in the same tab. No A rows may appear, even briefly.

### SEC-014 — Public tenant resolution and commercial fields

**HIGH · Stage 10.** The public router resolves a restaurant, but categories rebuild filters from raw inputs. With only a restaurant slug, category lookup can search all tenants. A product branch can supersede the resolved storefront, and ordinary menu responses lack a customer field allowlist for internal cost data.

- Affected sources at audit baseline — `server/src/routes/publicRoutes.ts:80`, `server/src/routes/publicRoutes.ts:133`, `server/src/controllers/categoryController.ts:12`, `server/src/utils/security.ts:24`, `server/src/modules/product/product.controller.ts:9`, `server/src/modules/product/product.service.ts:31`, `server/src/utils/apiFeatures.ts:59`.
- Dependencies — API-011.
- Correction — Carry a single validated public tenant/branch pair to each query, reject conflicting context, and allowlist sale-facing fields and filters. Apply the same policy to the legacy catalog alias.
- Verification — Two storefront slugs, no branch, matching and conflicting branches. Check names, costs and returned categories including inactive fixtures.

### SEC-013 — Public review and loyalty data

**HIGH · Stage 10.** Anonymous product reviews return the author's email and lack a published-status filter. The public leaderboard projects spending, order count and points alongside customer names. Both disclose customer information beyond the display function.

- Affected sources at audit baseline — `server/src/routes/reviewRoutes.ts:26`, `server/src/controllers/reviewController.ts:195`, `server/src/modules/loyalty/loyalty.routes.ts:58`, `server/src/modules/loyalty/loyalty.service.ts:242`.
- Dependencies — SEC-010; consent policy for public loyalty.
- Correction — Define public review/leaderboard DTOs, published-state filtering and the program's participation/consent rules.
- Verification — Check field sets and unpublished reviews anonymously. Cover customers outside the selected program.

### FE-002 — Customer branch discovery and bookings

**MEDIUM · Stage 10.** The same Axios base is combined with /public/branches and /api/public/bookings paths. A conventional base with or without /api cannot serve both URL families. Branch discovery sends no storefront identity, yielding the default tenant or a 400 in an ambiguous multi-tenant deployment.

- Affected sources at audit baseline — `client/src/services/booking.service.ts:16`, `client/src/services/booking.service.ts:40`, `client/src/services/booking.service.ts:70`, `client/src/context/BranchContext.tsx:36`, `server/src/routes/publicRoutes.ts:115`.
- Dependencies — API-003, API-008, SEC-014.
- Correction — Use one normalized API base and carry the storefront slug through discovery. Migrate each active caller and test both version aliases.
- Verification — Run the actual branch selector and booking screens under two storefronts and supported base-URL forms.

### SEC-017 — Branch-level financial analytics

**HIGH · Stage 11.** A branch manager granted deal.view_profit reaches restaurant-wide aggregates. The service receives just restaurantId. Unwinding an offer's branchIds assigns its full cumulative metrics to each advertised branch even when sales occurred elsewhere.

- Affected sources at audit baseline — `server/src/modules/deal/deal.routes.ts:21`, `server/src/modules/deal/deal.controller.ts:75`, `server/src/modules/deal/dealAnalytics.service.ts:9`, `server/src/modules/deal/dealAnalytics.service.ts:33`.
- Dependencies — SEC-009, order line attribution.
- Correction — Distinguish branch and consolidated profit permission and aggregate branch performance from actual scoped sales lines.
- Verification — A1-only manager and tenant owner inspect an A1+A2 offer sold only at A2. Check access, totals and attribution.

### DB-002 — Report joins and field names

**MEDIUM · Stage 11.** Staff pipelines join users while the registered model is ResturentUser with the default collection. Waste report populates itemId instead of inventoryItem and reportedBy refers to User. Par alerts compare currentStock/parLevel while inventory stores quantity, availableQuantity and minThreshold. Results can omit employees, misstate alerts or fail on populate.

- Affected sources at audit baseline — `server/src/modules/reports/reports.service.ts:1442`, `server/src/modules/reports/reports.service.ts:1745`, `server/src/modules/reports/reports.service.ts:1752`, `server/src/models/WasteLog.ts:18`, `server/src/models/User.ts:205`.
- Dependencies — DB-004; par stock definition.
- Correction — Use registered collections and actual schema paths, validate foreign ownership inside joins, and specify whether par compares physical or available stock.
- Verification — Known fixtures above/below threshold, waste with a reporter, and two similarly named staff across tenants. Verify exact IDs, amounts and empty cases.

### API-005 — Report exports

**HIGH · Stage 11.** An export row is created and the client receives a queued response. The queue's add method resolves to an empty object and the job/worker registration is commented out. No repository-provided worker can complete that export.

- Affected sources at audit baseline — `server/src/modules/reports/reports.controller.ts:389`, `server/src/jobs/queue.ts:12`, `server/src/jobs/report.job.ts:7`, `server/src/server.ts:43`.
- Dependencies — Verified report scope and export storage/worker availability.
- Correction — Wire a durable, tenant-qualified producer/consumer with job identity and failure states, or disable the feature until available.
- Verification — Request one export per tenant, stop/restart the consumer and assert completion, bounded retries and download ownership.

### PERF-001 — Floor and availability query growth

**MEDIUM · Stage 12.** Floor status loads three lists and scans bookings/orders per table. Availability performs a booking query per table and repeats it across time slots. Query count and work grow together as restaurants add tables and reservations.

- Affected sources at audit baseline — `server/src/controllers/tableController.ts:770`, `server/src/controllers/tableController.ts:780`, `server/src/services/bookingService.ts:149`, `server/src/services/bookingService.ts:158`, `server/src/services/bookingService.ts:211`.
- Dependencies — SEC-003, SEC-004, SEC-015.
- Correction — Scope first, fetch one bounded day/window of relevant bookings, group by table, and index actual branch/table/date query shapes after measuring them.
- Verification — Record query count and latency for increasing table/slot cardinalities. Compare results with the current overlap rules.

### PROD-002 — Admin release verification

**MEDIUM · Stage 14.** The installed no-emit TypeScript check failed with TS2339 on the branch response and TS2769 on an optional FormData value. The admin build runs Vite alone, so it need not detect these failures.

- Affected sources at audit baseline — `admin/src/context/BranchContext.tsx:769`, `admin/src/pages/RestaurantManagementView.tsx:96`, `admin/package.json:8`.
- Dependencies — Admin release gate and corrected frontend contracts.
- Correction — Align branch response types and optional form field handling and include a no-emit check in the release gate.
- Verification — The admin TypeScript check and production bundling both succeed with intended API shapes.

## Final disposition on 27 November 2026

All 46 register entries are accounted for in the issue table in the [final report](MULTI_TENANT_RMS_FINAL_REMEDIATION_REPORT.md). The [batch log](MULTI_TENANT_RMS_REMEDIATION_LOG.md) records implementation order and verification. Owner-scoped user management and session eligibility preceded scoped operational routes. Checkout reused stock transactions and persisted quote identity before dispatch and financial settlement were verified. Cross-application builds and synthetic regression suites followed those changes. The live-index comparison, historical exposure review, manual payout evidence and non-PKR policy remain open.

## Owner decisions on 28 November 2026

FIN-005's approved workflow requires a separate tenant administrator to attest disbursement with a cash receipt or bank reference. Local API, transaction and browser verification is complete. FIN-007's approved direction is multi-currency. The owner will provide exchange rates and delivery fees. DB-003 has an offline catalog checker ready for the database owner's snapshot. PROD-001 still requires historical-access review and credential rotation. [Updated evidence and outstanding work](MULTI_TENANT_RMS_FINAL_REMEDIATION_REPORT.md).

The owner subsequently assigned currency administration to the tenant dashboard and authorized fixture rates for testing. FIN-007 is now verified locally. The database owner can export the deployment catalog with the supplied mongosh script. Database and infrastructure operators still own DB-003 and PROD-001 respectively. [Current status and verification](MULTI_TENANT_RMS_FINAL_REMEDIATION_REPORT.md).

The owner then confirmed that the application had never gone live and all historical keys were dummy values. DB-003 and PROD-001 are VERIFIED for the pre-launch checkout. Independent disposable MongoDB catalogs matched across 41 collections. The Git guard passed with all three private environment paths staged for removal. The first deployment still needs reviewed indexes, backup recovery verification, published repository cleanup and real credentials provisioned in the secret store. [Closure evidence](MULTI_TENANT_RMS_REMEDIATION_LOG.md#pre-launch-closure-of-db-003-and-prod-001--28-november-2026).
