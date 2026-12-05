# Multi-tenant RMS remediation log

## Consolidated status

Updated 28 November 2026. A VERIFIED entry refers to the checks reported for that issue. Open deployment and historical-data gates are tracked separately.

| Issue | Severity | Status | Stage |
| --- | --- | --- | --- |
| SEC-001 | CRITICAL | VERIFIED | 2 |
| SEC-002 | CRITICAL | VERIFIED | 2 |
| SEC-003 | CRITICAL | VERIFIED | 5 |
| SEC-004 | CRITICAL | VERIFIED | 5 |
| SEC-005 | CRITICAL | VERIFIED | 5 |
| SEC-006 | CRITICAL | VERIFIED | 5 |
| SEC-007 | HIGH | VERIFIED | 7 |
| SEC-008 | CRITICAL | VERIFIED | 5 |
| SEC-009 | CRITICAL | VERIFIED | 4 |
| SEC-010 | CRITICAL | VERIFIED | 4 |
| SEC-011 | CRITICAL | VERIFIED | 4 |
| SEC-012 | HIGH | VERIFIED | 4 |
| SEC-013 | HIGH | VERIFIED | 10 |
| SEC-014 | HIGH | VERIFIED | 10 |
| SEC-015 | HIGH | VERIFIED | 5 |
| SEC-016 | HIGH | VERIFIED | 7 |
| FIN-001 | HIGH | VERIFIED | 7 |
| FIN-002 | HIGH | VERIFIED | 6 |
| FIN-003 | HIGH | VERIFIED | 7 |
| FIN-004 | HIGH | VERIFIED | 7 |
| FIN-005 | HIGH | VERIFIED | 7 |
| PROD-001 | HIGH | BLOCKED | 0 |
| SEC-017 | HIGH | VERIFIED | 11 |
| API-001 | MEDIUM | VERIFIED | 1 |
| API-002 | MEDIUM | VERIFIED | 9 |
| FE-001 | HIGH | VERIFIED | 9 |
| FE-002 | MEDIUM | VERIFIED | 10 |
| API-003 | MEDIUM | VERIFIED | 5 |
| API-004 | HIGH | VERIFIED | 3 |
| DB-001 | MEDIUM | VERIFIED | 3 |
| DB-002 | MEDIUM | VERIFIED | 11 |
| API-005 | HIGH | VERIFIED | 11 |
| API-006 | MEDIUM | VERIFIED | 8 |
| API-007 | MEDIUM | VERIFIED | 7 |
| API-008 | MEDIUM | VERIFIED | 5 |
| API-009 | MEDIUM | VERIFIED | 7 |
| PERF-001 | MEDIUM | VERIFIED | 12 |
| PROD-002 | MEDIUM | VERIFIED | 14 |
| API-010 | LOW | VERIFIED | 4 |
| DB-003 | LOW | IMPLEMENTED | 3 |
| FIN-006 | HIGH | VERIFIED | 7 |
| API-011 | MEDIUM | VERIFIED | 1 |
| SEC-018 | HIGH | VERIFIED | 1 |
| FIN-007 | HIGH | VERIFIED | 7 |
| FIN-008 | HIGH | VERIFIED | 6 |
| DB-004 | MEDIUM | VERIFIED | 3 |

## Batch evidence

### SEC-011 verified — 27 November 2026

IN PROGRESS → IMPLEMENTED → VERIFIED. The coupon model, controller, service and admin edit form now preserve branch and restaurant ownership, including the tenant-wide coupon case. The service validates submitted categories and excludes legacy branchless coupons lacking a tenant from sale and administration. No legacy data was changed. `node -r ts-node/register/transpile-only --test tests/coupon-ownership.test.cjs` from `server/` passed three integration groups. An initial test setup timed out while seeding before MongoDB was ready. Custom seeds now run after the shared fixture connects. The server no-emit compiler passed.

### Public catalog and request validation — batch plan, 27 November 2026

SEC-014 and API-011 move to IN PROGRESS. The public router resolves restaurant and branch independently, product and category handlers reconstruct scope, and the query builder accepts arbitrary keys and projections. Resolve all supplied storefront selectors together, reuse that result on the legacy menu reads and public router, project sale-facing product/category/deal fields, and preserve legitimate price, category, dietary, search and paging inputs. Pin parsed query data on each Express request. Test slug-only discovery, conflicting IDs, commercial fields in nested products, query normalization, filters and count agreement on both API prefixes.

### DB-004 verified — 27 November 2026

IN PROGRESS → IMPLEMENTED → VERIFIED in isolated tests. The authorization resolver now checks role ownership after resolving the workforce tenant and selection, and verifies the account on the staff-profile fallback. Staff and shift repositories scope populated references and both levels of the shift join. Staff creation verifies the linked account in the shared session; linked identity updates include tenant and branch. Active system roles follow their schema's restaurant ownership rule. An inconsistent employee link is unavailable on detail; a list may retain the local profile with its foreign identity omitted. A shift actor lacking a matching branch is omitted from populated shift metadata.

From `server/`, `node -r ts-node/register/transpile-only --test --test-concurrency=1 tests/workforce-ownership.test.cjs tests/sec001-user-management.test.cjs` passed 14 tests with declared indexes enabled. This includes valid and corrupt staff/shift references, current role permissions and branch derivation from a linked profile. Server TypeScript passed. Existing historical records were not inspected or repaired.

### PROD-002 verified — 27 November 2026

IN PROGRESS → IMPLEMENTED → VERIFIED. `admin/src/context/BranchContext.tsx` now consumes the branch service array and shares the API's branch type. `admin/src/pages/RestaurantManagementView.tsx` appends a provided slug. `admin/package.json` runs the TypeScript gate before Vite. The initial gate exposed an incompatible duplicate location type after correcting the array response. Using the API type resolved it. From `admin/`, `npm.cmd run build -- --outDir <fresh temporary directory>` passed both steps and bundled 2,616 modules. Vite reported a large chunk and an ineffective dynamic import. Deployment was outside this verification.

### Coupon isolation — batch plan, 27 November 2026

SEC-011 moves to IN PROGRESS. The coupon service reads and mutates by ID, trusts request fields and treats branchless records as global. Keep the documented all-branches meaning inside one restaurant for new shared coupons. Restrict tenant-wide mutation to the owner in tenant-wide mode, preserve assigned managers' branch operations, and withhold ownerless branchless legacy records pending attribution. Validate category ownership, use explicit update fields and bound customer validation and active lists to the verified branch/storefront. Exercise both API aliases and compare records after rejected writes.

### DB-003 schema verification — 27 November 2026

IN PROGRESS → IMPLEMENTED. Changes cover Category, Restaurant, User, MenuItem, DeliveryTracking, InventoryItem, ResturentOrder, Permission, ShiftAssignment and StockReservation schemas. The regression `node -r ts-node/register/transpile-only --test tests/schema-indexes.test.cjs` passed. Every registered model created all declared indexes in the disposable database. The test checked each duplicate pattern and the unique and partial constraints. Deployed index inspection requires operator authorization for read-only access. Per-tenant SKU uniqueness would change business semantics and requires a separate policy and migration decision.

### Workforce reference checks — batch plan, 27 November 2026

DB-004 moves to IN PROGRESS. The staff repository verifies the root profile but trusts references in populated details and aggregation joins. Authentication combines role permissions before verifying the role's tenant and branch. Qualify the staff account and shift joins, staff-profile fallback and role lookup using the verified parent. Check valid same-branch joins, corrupt references and matching and mismatched permission scopes in a disposable fixture.

### SEC-002 and API-001 verification — 27 November 2026

IN PROGRESS → IMPLEMENTED → VERIFIED locally. The affected sources are the restaurant router, controller and service, authorization scope, enterprise authentication middleware, branch creation controller/service, admin Axios interceptor and restaurant service. Owner portfolios and first-owner creation require authenticated identity. Operational detail, dashboard, update and deletion honor the selected restaurant. Owner mutations include the owner in the database predicate. Ownership and subscription fields are server-controlled. Entering the owner directory with zero restaurants requires an existing admin identity. External identity provisioning remains an operator function.

From `server/`, `node -r ts-node/register/transpile-only --test tests/restaurant-ownership.test.cjs` passed four cases on the temporary replica set. The initial concurrency test used a branch fixture missing required operating hours and failed before creating the branch. It passed with a schema-valid fixture. The combined run also passed all 11 SEC-001 cases. The shared fixture lives in `server/tests/helpers/replica-set.cjs`. `node node_modules/typescript/bin/tsc --noEmit --incremental false` passed for the server. External logo storage was not contacted. Only logo keys inside the restaurant's own managed folder are eligible for deletion; legacy keys require separate ownership evidence.

### Release and schema prerequisites — 27 November 2026

DB-003 and PROD-002 move from NOT STARTED to IN PROGRESS. Inspection of compiled Mongoose schemas found ten duplicate index key patterns. Retain the existing unique, sparse and partial constraints and remove redundant declarations. Verify compiled schemas and create indexes only on the disposable replica. The admin compiler reproduced both original diagnostics. Align the branch array consumer and optional slug handling, then make the compiler part of the release build. Check the bundle in a temporary output directory.

### Restaurant ownership and selection — batch plan, 27 November 2026

SEC-002 and API-001 move to IN PROGRESS. The existing restaurant router authenticates an operational tenant even for owner onboarding, while the service discards the verified owner for target operations. Use directory authentication for listing owned restaurants and creating a restaurant as an existing active admin. Resolve an explicit owned restaurant before any operational query. Prevent client assignment of owners and subscription fields. Serialize branch creation against restaurant deletion. Exercise owner, foreign owner, multi-owner and first-restaurant flows through both route aliases, and re-run SEC-001. The frontend must send the chosen management target when operating on a restaurant in the owner's list.

### SEC-001 — 27 November 2026

NOT STARTED → IMPLEMENTED → VERIFIED in the earlier approved batch. The user controller, user service, user repository, AuditLog model and `server/tests/sec001-user-management.test.cjs` changed. Eleven isolated route regressions passed, along with the server no-emit typecheck and existing authorization checks. See the original audit's appended SEC-001 evidence. Deployment and historical exposure remain unverified.

### SEC-014 and API-011 verified — 27 November 2026

IN PROGRESS → IMPLEMENTED → VERIFIED. The public router, publicStorefront middleware, product controller/repository/service/router, category controller/router and both validation middleware paths now share the verified storefront and parsed input. Public projections include nested deal products. The management alias preserves authorized cost access. The public-catalog.test.cjs integration suite passed 3/3 and the server no-emit compiler passed. Historical exposure requires operator review.

### Floor and reservations — batch plan, 27 November 2026

SEC-003, SEC-004, SEC-015, API-003, API-008 and PERF-001 move from NOT STARTED to IN PROGRESS. Use verified management branch membership for tables and reservations, and account ownership for customer history and edits. Resolve public selections before validation. Bind verified optional identity on both create aliases. Lock the destination table and recheck reservation overlaps on creation and rescheduling. Query each availability window once. Update the booking, branch and floor controllers, services, routers, validation and booking model. Exercise synthetic multi-tenant routes, customer and guest flows, conflicting writes, and bounded query counts. A branchless booking will require selection, and transactions require a replica set.

### Floor and reservations verified — 27 November 2026

IN PROGRESS → IMPLEMENTED → VERIFIED. Booking and table controllers, booking and branch services, branch controller, both booking routes, additionalSchemas, authorizationScope, TableBooking and the admin booking service changed. Guests and signed-in customers can create bookings. Table assignment and rescheduling now validate capacity, branch, overlap and opening hours in the transaction. Five groups passed using `node -r ts-node/register/transpile-only --test tests/floor-reservations.test.cjs` from server. Added twelve tables and observed two availability reads in both runs. Each pair of competing allocations produced one 200/201 and one 409. The server no-emit check passed. Latency under production load and historic dangling table references remain unmeasured.

### Account verification — batch plan, 27 November 2026

SEC-018 moves from NOT STARTED to IN PROGRESS. Login already requires email verification and both signup screens navigate to verification. Apply that contract to session issuance, authenticated requests, optional identity, refresh, federated identity and socket admission. Signup returns registration details only. Separate verification and password recovery challenges, support resending and update both clients. Use synthetic credentials and mock transports to exercise registration, recovery and legacy cookies. Existing unverified accounts must prove mailbox control before using protected features.

### Tracked configuration containment — 27 November 2026

NOT STARTED → IN PROGRESS. A path-only index review confirmed three tracked .env files. Their existing ignore rules match all three paths and there were no staged changes. Remove the three index entries while preserving the local files, including the pre-existing server configuration edit. Verify index membership, ignore matches and file existence using paths only. Historical exposure, provider rotation, secret-store provisioning and rollout require the repository and infrastructure owners.

### Session verification and configuration evidence — 27 November 2026

SEC-018 IN PROGRESS → IMPLEMENTED → VERIFIED locally. Auth controller/routes, User schema, authorizationScope, extractUser and SocketManager admission now require a verified active identity for authenticated sessions. Both signup contexts and verification screens follow the login flow. Separate verification resend and reset purposes prevent cross-use of new codes. Old outstanding codes require reissue. Both mounted suites (verification-contract and sec001-user-management) passed 12/12, with a mocked mailer and disposable database. The server typecheck passed. Federated-provider connectivity is an operator check.

PROD-001 IN PROGRESS → BLOCKED on owner operations. Removed the three environment-file index entries using git rm --cached. Path-only checks confirmed the three files still exist, are ignored, and are absent from the index. The removal is staged locally. The repository owner must review historical access privately and coordinate credential rotation and deployment secret provisioning. Removing an index entry cannot revoke a previously disclosed credential.

### Inventory batch expiry and deletion — batch plan, 27 November 2026

FIN-008 moves from NOT STARTED to IN PROGRESS. InventoryService expiry and soft-delete queries match different array elements. Bind every eligibility condition to the target batch and preserve quantity and reservation floors in the final write. Count automatic expirations only after a commit, including zero-quantity batches. Test conflicting siblings, expiry with reserved stock, ledger entry values, zero stock and repeated operations on a disposable replica.

### FIN-008 verified — 27 November 2026

IN PROGRESS → IMPLEMENTED → VERIFIED. InventoryService now uses one element match for expiry and deletion. Automatic and manual expiry share the guarded write and per-batch ledger. Two inventory-batch-integrity groups and the server typecheck passed. The tests checked opposite eligibility on siblings, repeated operations, committed zero-quantity expiry, exact waste cost and held stock. When expiry would consume reserved stock, the underlying hold must be reconciled first. No historical inventory was inspected.

### Settings, manager permissions and stock history — batch plan, 27 November 2026

DB-001 and API-004 move from NOT STARTED to IN PROGRESS. Scope stock events by branch and settings by tenant. Keep related stock references inside the parent branch. Persist allowlisted direct manager permissions. Use authorized targets and transactional audit events for manager and settings mutations. Owner grants and revocations must take effect on the next authenticated request. Verify both scope modes, failed audit rollback, and cross-branch denials through mounted routes.

### Stock history, settings and permission evidence — 27 November 2026

DB-001 and API-004 IN PROGRESS → IMPLEMENTED → VERIFIED. The stock controller, settings controller/service/repository, manager controller, User and AuditLog schemas, and manager-settings-stock.test.cjs changed. All three mounted integration groups passed after replacing nested reservation population that retained the raw foreign ID. Both authorized and foreign nested inventory references were checked. Settings and manager permissions use transactions. Forced audit failures left tax rates and permissions unchanged. Fresh requests observed both the grant and revocation. The server compiler passed before the nested reservation join correction and will be rerun with the workforce batch.

### Attendance ownership and staff role changes — batch plan, 27 November 2026

SEC-012 moves to IN PROGRESS. Trace the staff PATCH/termination and attendance clocks through controllers, services and repositories. Limit manager changes to eligible staff with the staff.manage permission. Bind employee attendance detail, context, creation, list and clock mutations to a verified profile/account pair. Preserve existing supervisor routes. Check legitimate supervisor operations and two same-branch employees, including replays and invalid profile relationships.

### Workforce authorization verified — 27 November 2026

SEC-012 IN PROGRESS → IMPLEMENTED → VERIFIED. Attendance controller/service/repository, staff controller/service/repository, and the manager controls from API-004 changed. Two mounted groups in attendance-ownership.test.cjs passed on the disposable replica. Same-branch peer reads and clocks were denied, simultaneous self check-ins committed once, supervisor check-in succeeded and a delegated manager could edit staff but could neither promote staff nor terminate a manager. Staff account, profile, status-related salary update and audit now share one transaction. Server TypeScript passed, including the final DB-001 stock join.

### Report joins, par levels and export contract — batch plan, 27 November 2026

DB-002 and API-005 move to IN PROGRESS. Verify the branch parent and employee relationship for employee, waste and fraud joins. The inventory alert email already defines par in terms of availableQuantity and minThreshold. Apply those fields to active items. Use the inventoryItem and ResturentUser references on waste records. The repository has no working export worker. Return 503 before creating a pending job, and qualify existing export list/detail records by the full verified scope. Test synthetic reports, foreign references, low-stock thresholds and export row counts.

### Report verification — 27 November 2026

DB-002 and API-005 IN PROGRESS → IMPLEMENTED → VERIFIED locally. ReportsService, the report controller, WasteLog, CashDrawerShift, VoidRefundLog and InventoryWasteReport changed. The two mounted report-ownership groups passed. Checks covered scoped employee identity and financial totals, foreign and valid waste references, available stock against par, 503 responses with zero new jobs and scope on historical export status/list. Admin and server no-emit checks passed. The feature remains unavailable until an operator provisions a durable worker and private download storage. Existing pending exports require operator reconciliation.

### Deal ownership and attribution — batch plan, 27 November 2026

SEC-009 and SEC-017 move to IN PROGRESS. Management currently selects a tenant from an environment default and accepts global deal IDs. Move every read and mutation to the verified restaurant and branch set. Managed shared offers must be wholly within the writer's scope. Limit populated products to the verified branches. Attribute revenue and usage by paid order and branch; store deal line cost for future orders and explicitly identify legacy sales whose cost cannot be reconstructed. Test CRUD, selected and consolidated views, multi-branch offers and actual sales in only one advertised branch.

### Deal ownership and sale attribution — 27 November 2026

SEC-009 and SEC-017 moved from IN PROGRESS through IMPLEMENTED to VERIFIED locally. Deal controller, repository, service, analytics, pricing, order line schema and construction now enforce ownership and project scoped sales. Admin deal details, table, analytics page and types support withheld costs and unknown historic profit. A restricted reader receives only verified nested products. Historical orders remain untouched. The first test run caught a missing image identifier after soft deletion. After correction, the mounted deal and public catalog suites passed 5/5 on a disposable replica. Server and admin no-emit TypeScript passed. Media provider calls were outside the tests.

### Reviews, loyalty privacy and route precedence — batch plan, 27 November 2026

SEC-010, SEC-013 and API-010 moved from NOT STARTED to IN PROGRESS. Qualify moderation totals and mutations through verified branch, order, product and deal ownership including legacy records. Project reviewed customer-facing fields and preserve the staff dashboard leaderboard through scoped workforce access. Keep public ranking disabled pending a consent policy. Reorder shadowed delivery and leave paths, keep the existing reachable shift response, correct deal parameter validation and exercise mounted routes on synthetic data.

### Review and routing results — 27 November 2026

SEC-010, SEC-013 and API-010 went from IN PROGRESS through IMPLEMENTED to VERIFIED in the mounted server suite. Review repository, service, controller, model and routes now validate parent provenance and expose paged display projections. Customer review submission carries the selected branch and validates rated lines against the purchase. The loyalty controller, service and routes limit the spending dashboard to verified staff scope. Publishing identifiable rankings in future requires an owner consent policy. Delivery, leave and shift route precedence is corrected. The three review-privacy-routes test groups passed on the replica, including legacy parent ownership, contradictory links, denied mutations, dashboard authorization, projections, and literal endpoints. Server and admin no-emit checks passed.

### Branch selection and private UI state — batch plan, 27 November 2026

API-002, FE-001 and FE-002 moved from NOT STARTED to IN PROGRESS. Return allowed branch metadata from the verified workforce directory. Bind the dashboard cache and pending responses to account, tenant and branch. Fix conditional switcher visibility and persistence. Use one customer API client for branch discovery and bookings, supplying a storefront slug from explicit configuration or URL. Test using synthetic owners, managers and two storefronts.

### Branch selection results — 27 November 2026

API-002, FE-001 and FE-002 went from IN PROGRESS through IMPLEMENTED to VERIFIED on local contracts. The branch controller and service return the authorized directory and verified selection metadata. Admin branch and auth contexts, navigation, interceptor, review hooks/services, restaurant selector and query provider now isolate records and discard late results across selection and account changes. The customer branch context, shared Axios client, storefront configuration, booking service and hooks now agree on API prefix and storefront. The customer entry accepts a restaurantSlug query value or VITE_PUBLIC_RESTAURANT_SLUG. The server still verifies the chosen storefront. Three application TypeScript checks passed, including the customer's tsconfig.app.json. The branch-selection and review suites passed 4/4. Headless Edge initially could not launch its GPU subprocess inside the command sandbox. With approved execution and empty temporary profiles, both mounted UI fixture suites passed, including an intentionally late A1 response, logout then B login, storefront branch hydration, and availability/booking request URLs. Customer UI used mocked HTTP. Real route and dual-storefront database behavior was tested separately in the catalog and floor suites.

### Payroll settlement — batch plan, 27 November 2026

FIN-003 moved to IN PROGRESS. Salary settlement, advance installments and staff dues currently use separate writes. A racing regeneration can also overwrite a paid row. Apply a conditional settlement claim and all deductions in one transaction using verified staff, tenant and branch. Preserve deduction formulas and reject a stale snapshot if deductions cannot be fully applied. Test two concurrent mark-paid requests, an interruption after the advance write, a mismatch, and a retry.

### Payroll settlement results — 27 November 2026

FIN-003 moved through IMPLEMENTED to VERIFIED. The salary service now uses a scoped conditional pending/processing claim, verifies the employee/account pair, settles the scheduled advance and dues in a single replica-set transaction and rejects unallocated deductions. The payroll repository prevents regeneration from overwriting a paid row. Server TypeScript passed. The mounted payroll-settlement suite passed, including forced interruption after an installment, a shortfall, a foreign owner and two racing approvals. Exactly one salary and the expected balances committed. Historical paid payrolls were not altered.

### Realtime identity and delivery — batch plan, 27 November 2026

API-006 moved to IN PROGRESS. Socket admission currently trusts stored branch alone and keeps memberships after token expiry and account changes. Use the HTTP authorization resolver for selection, current membership and role, enforce expiry and revocation on delivery, and route private notifications through the verified emitter. Test connected users through the WebSocket transport against the loopback replica.

### Realtime results — 27 November 2026

API-006 moved through IMPLEMENTED to VERIFIED. SocketManager uses the shared HTTP scope resolver on admission and delivery, assigns verified personal/branch/role rooms and closes expired connections. The access-token version in the user model, token helper and auth controller invalidates sessions on logout/password reset, including sockets. Notification service uses the authorized emitter. Legacy tokens start at version zero. Server TypeScript passed. The websocket and verification suites passed 3/3 with real loopback Socket.IO transport, including denial on reconnect after reassignment, suspended accounts, revocation, TTL and audience checks. The repository configures a single Socket.IO process. No clustered adapter was exercised.

### Inventory reservation and maintenance — batch plan, 27 November 2026

FIN-002 and FIN-004 moved to IN PROGRESS. Claim the unique order reservation in the transaction before changing counters. Snapshot per-line ingredient allocations and validate old reservations before consumption. Update derived availability in the same transaction so changes become visible at commit. Replace environment-default bank decisions and global HTTP cleanup with verified restaurant/branch selections. Resolve races against payment using a fresh order and reservation within each transaction. Test rollback, duplicate attempts, scope and expiry using only disposable stock.

### Inventory and maintenance results — 27 November 2026

FIN-002 and FIN-004 went through IMPLEMENTED to VERIFIED locally. Stock reservation, consumption, release and per-product sales availability commit within the same session. New holds snapshot the recipe lines, old holds require matching quantities. Order orchestration records tenant and system-origin order events without inventing employee IDs. Bank decisions require one verified branch. The HTTP cleanup processes each authorized branch, and the internal scheduler discovers branches independently. Orphaned or contradictory legacy holdings need operator reconciliation. The stock-reservation and inventory-batch suites passed 4/4 on the replica, including rollback after each ingredient and before commit, competing requests, changed recipe, repeated approval, foreign tenant defaults, branch/tenant cleanup counts, and waste regressions. Server TypeScript passed.

### Checkout, private receipts and Stripe reconciliation — batch plan, 27 November 2026

SEC-005, SEC-016, FIN-001, FIN-006, FIN-007 and API-007 moved to IN PROGRESS. Persist a scoped attempt and tenant-owned pending order with immutable line prices, tax, currency and reservation before contacting a payment provider. Deduplicate guest requests with a private high-entropy credential separate from the order code. Make receipt and status reads side-effect free and use an allowlist. Verify signed raw webhook events at both mounts, compare settlement with the saved quote and record reconciliation cases for ambiguous or legacy charges. Connect the customer checkout and tracking screens to those contracts. Verify on synthetic orders and a mock provider only.

### Refund decisions and reconciliation — batch plan, 27 November 2026

API-009, SEC-007 and FIN-005 moved from NOT STARTED to IN PROGRESS. The mounted refund controller passes raw identifiers and the service starts detached settlement. Bind the refund to its paid parent, serialize claims on the order, cap cumulative commitments and retain approval until provider evidence confirms settlement. Preserve authorized list, detail and review workflows. Old ambiguous payouts and manual disbursement policy require owner reconciliation. Exercise scoped routes, concurrency, interrupted provider responses and retries against a fake Stripe client.

### Kitchen and dispatch — batch plan, 27 November 2026

SEC-006 and SEC-008 moved from NOT STARTED to IN PROGRESS. Kitchen assignment must claim a same-branch chef and capacity in the same transaction as the order. Delivery creation must derive the customer from the scoped parent order and verify the driver's role and branch. Apply the same checks to list, detail, updates and notifications, including legacy records whose customer link contradicts the order. Exercise assigned and unassigned personnel, customer history, capacity races and status retries.

### Orders, payment identity and tax results — 27 November 2026

SEC-005, SEC-016, FIN-001, FIN-006 and API-007 moved from IN PROGRESS through IMPLEMENTED to VERIFIED locally. FIN-007 moved from IN PROGRESS to NEEDS OWNER DECISION for non-PKR pricing. Both API mounts preserve the signed raw event. The saved order owns the attempt, item prices, tax, totals and ingredient holds. A committed settlement followed by a simulated lost acknowledgement produced a retryable error. Replaying the signed event left one paid order, one confirmed reservation and zero refund calls. Another customer's receipt, a wrong guest credential and another tenant's order remain inaccessible. Two restaurant quotes used 14% and 5% tax on synthetic products. The cart drawer, mounted checkout and receipt now consume the server amounts. Checkout expiry aligns the new Stripe hold with the session window. Final source paths and named suites are in the final report.

### Refund and dispatch results — 27 November 2026

SEC-007, API-009, SEC-006 and SEC-008 moved from IN PROGRESS through IMPLEMENTED to VERIFIED locally. FIN-005 moved from IN PROGRESS to NEEDS OWNER DECISION. The Stripe and balance corrections passed the refund-settlement suite. New manual approvals remain approved pending independent evidence. Two concurrent 60-unit refund requests against a paid 100-unit order yielded one approval-eligible claim. Retrying a lost mock provider response reused the original key. Denied actors produced no provider calls. The local delivery mail transport and sockets were mocked in the dispatch fixture. The socket-scope suite separately exercised actual loopback transport.

The dispatch and checkout suites exercised competing kitchen slots, failed cross-branch assignment, ready/reject capacity release, verified order/driver/customer relationships, private rating, customer confirmation and a corrupt tracking reference. The final order-list regression also checks a corrupt tenant/branch pair and scope-qualified personnel joins. An early nested Mongoose population returned a raw staff ID. The final implementation reads the authorized page, resolves eligible identities in one bounded query and matches each projection to its own order.

### Release and compatibility follow-up — 27 November 2026

DB-003 remains IMPLEMENTED. Production connections disable automatic index creation and startup no longer calls review index synchronization. The deployed indexes require a separate read-only comparison. API-008's startup check validates restaurant and branch settings independently. Existing environment files remain present and ignored. Durable exports still return 503. As an additional containment from the audit's unnumbered policy discussion, chef biography changes return 503 until editorial ownership is defined. Published profiles and kitchen assignment use separate models. No historical biography was reassigned.

Customer account/branch changes remount the private query cache and receipt state. Logout clears account data, private checkout credentials, saved addresses and cart state. The browser fixtures covered delayed admin review responses, account replacement, branch discovery, booking, storefront quotes, private guest checkout headers and status polling with a guest receipt credential. See the final report for exact commands, failed checks, deployment gates and the 46-row reconciliation.

### FE-001 and SEC-018 follow-up — 27 November 2026

The final review found that an Axios 401 handler could restore an obsolete session or retry a request using the new branch selection. The admin auth and business clients also maintained independent refresh queues and expected a refresh token in local storage. Bind recovery to the issuing account and selection, share a single refresh in each application and check the returned account before retry. Exercise an ordinary refresh, concurrent requests and a delayed response during account or branch replacement. Check the mounted server's bearer and cookie contracts separately.

### Final verification and reconciliation — 27 November 2026

FE-001 and SEC-018 remain VERIFIED locally after the follow-up. The shared browser session guard binds requests to the issuing account and selection. Both admin clients and both storefront clients share refresh within their app. The server returns a bearer renewal only for the expected account, retains cookie-only refresh and verifies an explicit bearer on mixed-credential requests. Changes include the browser session guard, both apps' Axios setup and auth contexts, authApi, the storefront API services, server authController and authorizationScope. Browser and mounted server fixtures cover the new behavior.

The final serial backend run passed 60/60 with zero skips. Headless Edge passed 4/4. All three offline checks, all three TypeScript checks and all three release builds passed. Storefront ESLint exited 1 with 59 errors and 5 warnings. The frontend builds retained their chunk warnings. A prior parallel server run passed 58/60 due to two disposable database startup failures. The final checkout also verifies denial with a different guest credential and verifies rejection and subsequent reassignment of a kitchen slot.

All 46 original IDs have one entry in each inventory. The issue totals are 42 VERIFIED, 1 IMPLEMENTED (DB-003), 2 NEEDS OWNER DECISION (FIN-005 and FIN-007) and 1 BLOCKED (PROD-001). Local verification covers synthetic data. The release verdict is **NOT PRODUCTION READY**. The deployment, credentials, provider and recovery gates and exact final commands are in the [final remediation report](MULTI_TENANT_RMS_FINAL_REMEDIATION_REPORT.md).

### Manual refund settlement and outstanding release work — 28 November 2026

**FIN-005 moved from NEEDS OWNER DECISION to VERIFIED locally.** The owner approved independent attestation by an administrator of the same tenant. With one owner-administrator per restaurant, an authorized manager must approve a new cash or bank claim first. The administrator then confirms the completed payout and submits a cash receipt or bank transaction reference. The refund screen shows the recorded currency of the claim. Historical self-approved claims require finance reconciliation.

The refund router exposes `PATCH /:refundId/settle` and `GET /:refundId/evidence` under both refund API prefixes. The controller validates the proof and the service verifies the tenant, branch, paid order, balance, approval and identity inside the write transaction. A private evidence record binds the proof to the claim and keeps the verifier and time. The normal customer response omits the proof. The administrator's evidence response uses `private, no-store`. The tests cover a rollback, concurrent retries, reuse on another claim and denials for foreign or insufficiently authorized accounts. [Routes](../../server/src/modules/refund/refund.routes.ts), [controller](../../server/src/modules/refund/refund.controller.ts), [service](../../server/src/modules/refund/refund.service.ts), [models](../../server/src/modules/refund/refund.model.ts), [admin screen](../../admin/src/pages/RefundsView.tsx), [HTTP tests](../../server/tests/refund-settlement.test.cjs), [browser test](../../admin/tests/refund-contract.tsx).

**Storefront lint passed with zero errors and zero warnings.** Replaced unsafe API and component types, separated the four React providers from their context exports, used returned booking identifiers and fixed stale receipt polling. The browser test held an old order response across an order change and verified that the current paid receipt kept its state. [API error handling](../../client/src/utils/apiErrorMessage.ts), [booking service](../../client/src/services/booking.service.ts), [order service](../../client/src/services/order.service.ts), [order types](../../client/src/types/order.ts), [order-status hook](../../client/src/hooks/useOrderStatus.ts), [application providers](../../client/src/App.tsx), [browser test](../../client/tests/receipt-contract.tsx).

**DB-003 remains IMPLEMENTED.** The offline checker compares a supplied catalog to indexes created by the declared models on its own disposable replica. A synthetic CLI comparison matched 41 collections. The test detected compound-key order, uniqueness and collection drift. Verification still needs deployed metadata and a separate backup and duplicate review. [Catalog checker](../../server/scripts/compare-index-catalog.cjs), [schema tests](../../server/tests/schema-indexes.test.cjs).

**FIN-007 remains NEEDS OWNER DECISION.** The owner chose multi-currency and will provide rates and fees. Currency codes, rate direction, effective dates, fee amounts and rounding remain outstanding. PKR checkout is available. Other currencies remain blocked at checkout.

**PROD-001 remains BLOCKED.** A path-only Git history check reported 19 commits touching the three environment paths between 14 March and 26 November 2026. All three index removals are staged and the ignored local files exist. Historical-access review, provider credential rotation and revocation require the repository and infrastructure owners.

**Verification.** The serial backend suite passed 61/61 and the six headless Edge cases passed. The refund suite passed 2/2 again after the sole-owner approval gate. Three offline policy checks, three TypeScript checks, all three release builds and strict storefront lint passed. The frontend builds still report large chunks. The admin build also reports stale browser data and mixed static/dynamic imports. The consolidated count is 43 VERIFIED, 1 IMPLEMENTED, 1 NEEDS OWNER DECISION and 1 BLOCKED. The release verdict remains **NOT PRODUCTION READY**. [Commands, evidence and release checklist](MULTI_TENANT_RMS_FINAL_REMEDIATION_REPORT.md).

### Administrator-managed checkout currency and release evidence — 28 November 2026

**FIN-007 moved from NEEDS OWNER DECISION to VERIFIED locally.** The owner chose administration through the tenant dashboard and authorized synthetic test rates. Admin → Settings now saves and activates PKR, USD or EUR terms for the authenticated restaurant. The settings transaction records the change and effective time in its audit history. Foreign or branch-manager currency writes are denied. [Settings screen](../../admin/src/pages/CheckoutSettings.tsx), [schema](../../server/src/modules/settings/settings.schema.ts), [model](../../server/src/modules/settings/settings.model.ts), [service](../../server/src/modules/settings/settings.service.ts).

New checkouts compare the server quote with the customer's expected total and currency. The order stores customer unit prices, fee, tax, total, exchange rate, rounding and effective time. Stripe checkout, signed settlement, partial and full refunds, delivery amounts, order history and receipts use that snapshot. PKR accounting fields support existing revenue and inventory reports. The storefront reuses existing PKR checkout attempt keys and identifies historical amounts whose currency was never recorded. [Money calculation](../../server/src/domain/order/order.calculator.ts), [checkout](../../server/src/modules/order/order.service.ts), [receipts](../../server/src/modules/order/order.repository.ts), [Stripe](../../server/src/services/payment/stripeService.ts), [settlement](../../server/src/controllers/webhookController.ts), [refunds](../../server/src/modules/refund/refund.service.ts), [delivery](../../server/src/modules/delivery/delivery.service.ts), [customer display](../../client/src/utils/formatOrderMoney.ts).

The currency fixture exercised all three rounding modes, unauthorized and unconfigured currency changes, same-amount/wrong-currency rejection, anonymous quotes, saved receipts, a settings change between placement and signed settlement, PKR ledger values and a refund in the original payment currency. The admin browser fixture saved and reloaded terms. The storefront fixture checked the old pending-attempt key and historical currency labels. [Backend currency tests](../../server/tests/currency-checkout.test.cjs), [admin test](../../admin/tests/currency-contract.tsx), [receipt test](../../client/tests/receipt-contract.tsx), [checkout retry test](../../client/tests/scope-contract.tsx).

**DB-003 remains IMPLEMENTED.** Added a read-only mongosh exporter for the operator's selected database. An early run encountered a shell startup warning on stdout. The exporter now writes a new JSON file directly. The exporter and offline checker matched all 41 synthetic collections. The checkout contains no deployed index snapshot or restore evidence. [Exporter](../../server/scripts/export-index-catalog.mongosh.js), [checker](../../server/scripts/compare-index-catalog.cjs).

**PROD-001 remains BLOCKED.** Private environment-file variants are ignored repository-wide. The Git regression checks tracked path names and ignore matches without opening configuration files. The test's first invocation used an incompatible Git output flag. The corrected path test passed. All three original removals remain staged. Historical access and provider-side revocation still need operator evidence. [Ignore rules](../../.gitignore), [regression](../../server/tests/tracked-configuration.test.cjs).

**Results.** The corrected serial suite passed 64/64 with zero skips. Headless Edge passed 7/7. The three offline policy scripts, the TypeScript checks, the three release builds and strict storefront lint passed. The 46 original issue IDs reconcile to 44 VERIFIED, DB-003 IMPLEMENTED and PROD-001 BLOCKED. The deployment verdict remains **NOT PRODUCTION READY**. [Final commands and operator steps](MULTI_TENANT_RMS_FINAL_REMEDIATION_REPORT.md).

### DB-003 inventory SKU verification — 28 November 2026

The inventory model declares a global unique SKU. The previous schema test inspected that declaration. A new mounted API regression exercised concurrent creates under two separate tenant administrators, a successful distinct-SKU create and a conflicting update. MongoDB accepted one of the competing creates. The rejected update preserved both names and SKUs. [Inventory tests](../../server/tests/inventory-batch-integrity.test.cjs).

Added a read-only duplicate check for the operator's restored inventory copy. Against 11 synthetic documents it reported three duplicate groups, one group spanning two known tenant identifiers, four invalid SKU documents and one invalid owner identifier. Tests also covered a missing collection, an empty collection, a clean collection and refusal to overwrite an earlier report. The fixture compared documents and index definitions before and after the check. [Script](../../server/scripts/review-inventory-skus.mongosh.js), [test](../../server/tests/inventory-sku-review.test.cjs).

From `server/`, with `DOTENV_CONFIG_PATH=nonexistent-synthetic-fixture.env`, `node -r ts-node/register/transpile-only --test --test-concurrency=1 tests/inventory-batch-integrity.test.cjs tests/schema-indexes.test.cjs tests/tracked-configuration.test.cjs` passed 5/5. `node --test tests/inventory-sku-review.test.cjs` passed 1/1 on disposable MongoDB using mongosh. No deployed catalog, production backup restore record or provider rotation record was available in the workspace. The release verdict is **NOT PRODUCTION READY**, with 44 VERIFIED, DB-003 IMPLEMENTED and PROD-001 BLOCKED. [Operator steps](MULTI_TENANT_RMS_FINAL_REMEDIATION_REPORT.md).

### Full backend verification after the SKU changes — 28 November 2026

The serial backend suite passed **66/66** in 317.67 seconds on disposable loopback MongoDB. Node exited 0 with zero failures, cancellations or skips. Both new SKU cases passed alongside tenant and branch authorization, checkout, stock and refund tests. DB-003 still requires the deployed index catalog, backup restore record and duplicate review on the restored copy. PROD-001 still requires the private access review and evidence of credential replacement and revocation. [Full command and release gates](MULTI_TENANT_RMS_FINAL_REMEDIATION_REPORT.md).

### Pre-launch closure of DB-003 and PROD-001 — 28 November 2026

The owner confirmed the application had never gone live and all keys used in the historical environment files were dummy values. This resolves the outstanding question about historical production credentials and the presumed live database. The team can verify the first deployment's indexes and recovery process once that target exists.

**DB-003 — VERIFIED locally.** A fresh loopback replica created the declared model indexes. An independent run of the catalog CLI compared the mongosh export to a second fresh replica and reported 41 collections with zero differences. The SKU regressions exercised competing creates across two tenants, preservation of both records after a conflicting update, and aggregate duplicate detection. Global SKU uniqueness remains the existing business rule.

**PROD-001 — VERIFIED in the local checkout.** The Git index excludes all three private environment paths. The ignore checks passed for the original paths and deployment variants. Path-only history shows 19 commits. The owner classified their keys as dummy. Added placeholder configurations for both frontends and verified that Git includes the examples among files eligible for commit, their Firebase variable names match each app, and their API URLs use the backend example's port. The deletions are staged for publication and the historical commits still contain the dummy files.

From `server/`, this command passed **6/6** tests in 60.58 seconds with zero skips. The earlier full backend result remains 66/66.

```powershell
$env:DOTENV_CONFIG_PATH = 'nonexistent-synthetic-fixture.env'
node -r ts-node/register/transpile-only --test --test-concurrency=1 tests/schema-indexes.test.cjs tests/inventory-batch-integrity.test.cjs tests/inventory-sku-review.test.cjs tests/tracked-configuration.test.cjs
```

All 46 original findings are now verified in the local pre-launch checkout. The release verdict remains **NOT PRODUCTION READY**. [First-deployment prerequisites and release gates](MULTI_TENANT_RMS_FINAL_REMEDIATION_REPORT.md#remaining-decisions-and-release-gates).

### Website release candidate and existing Vercel deployment — 28 November 2026

The owner supplied existing storefront and admin URLs. Public page and entry-script checks returned 200. The configured Vercel API's liveness returned 200 and its readiness route returned 404. The local Vercel CLI reported no credentials. The hosted release, its credentials and its data require separate operator verification.

The final candidate passed 67/67 backend cases, 7/7 browser cases, three offline checks, all three release builds, strict storefront lint, a clean API install, archive inspection and the packaged Caddy/API/browser smoke test. All three production npm dependency audits reported zero known advisories. Each static file in the Vercel package matched the tested full bundle. The server requires verified indexes and a transaction-capable database at startup. Package rebuild and staging promotion instructions are in the [installation guide](../../deploy/INSTALL.md) and [Vercel guide](../../deploy/VERCEL.md).

### Follow-up on workforce, analytics and loyalty isolation

**28 November 2026.** Verification used synthetic accounts and disposable loopback MongoDB replica sets. The only requests made to the existing public API in this implementation were read-only liveness and readiness checks.

| Area | Implementation and verification |
| --- | --- |
| Leave | The controller, service and repository resolve the employee from a validated branch staff profile. The audit event records the acting manager. Employee IDs cannot be reassigned by editing a leave. Scoped employee/profile pairs constrain lists, counts, details and mutations, including approval and cancellation. Employees can read and edit their own populated records. The admin form resets after successful submission. |
| Payroll | The payroll router requires payroll.view or payroll.manage for reads and payroll.manage for manager writes. Verified owners retain their branch authority. Salary, advance, due and payment queries require a matching tenant, branch, profile and user. Reviewer/processor projections distinguish the verified owner, branch managers and restaurant-scoped managers. Generation validates employee references and filters deductions and attendance by employee. The dashboard obtains write capability from the backend and hides write controls for read-only staff. |
| Analytics | All four reports receive both verified IDs. Chart and overview use recorded inventory costs where available and restrict fallback product costs to the same branch and restaurant. Deal-only lines work without a menu item ID. Overview charts permit date ranges of up to one year. The existing standalone analytics verifier now creates its own disposable replica. |
| Loyalty | Each customer has an independent membership and balance per restaurant and branch. Customer requests resolve an active storefront. Staff reports count distinct members and aggregate only the authorized branches. A completed, paid order credits an enrolled member once. Redemption checks the order owner, both scope IDs and a whole-number points amount. A single transaction updates the open PKR cash order and balance. Matching retries return the original result and cancellation restores the points. A Stripe session, bank transfer or currency snapshot already fixes the charge, so the post-order endpoint rejects a discount on those orders. |
| Database and host | Production startup refuses the incompatible global unique loyalty user index. The installation guide covers restoring an isolated copy, reviewing conflicts, withholding balances of unknown origin, quiescing old writers, and approving an upgrade or rollback. No migration, production data operation, push or deployment was executed during this batch. |

The implementation uses `server/src/modules/staff/workforceOwnership.ts`, the leave and payroll controllers/services/repositories, the payroll permission middleware, the analytics and loyalty modules and the order completion, cancellation and stock accounting paths. The admin changes are in the leave and payroll views and payroll service. Database verification is in `server/src/config/databaseIndexes.ts` and `server/tests/schema-indexes.test.cjs`.

| Verification | Result |
| --- | --- |
| Full backend suite, Node test runner, test concurrency 2 | 81 passed, 0 failed, 0 skipped. |
| Workforce/storefront HTTP and service regressions | Two restaurants, four branches, independent owners and managers. Covered foreign and sibling records, historical bad references, payroll generation, self-service leave, lookup costs, same-customer branch balances, simultaneous redemptions, cancellation and order completion. |
| Schema/index and recovery regressions | A cleanly stopped fixture was copied to another data directory and reopened with automatic index creation disabled. Restored balance and catalog matched. Reintroducing a unique index on userId alone caused startup verification to reject the database. |
| Browser contracts and type checks | All 10 existing admin/storefront browser cases passed. Server release, admin and storefront TypeScript checks passed. |
| Standalone analytics calculation | Synthetic recipe produced PKR 120 cost and PKR 180 profit on PKR 300 revenue. |
| Release build and loopback smoke | Both Vite builds and compiled API succeeded. Smoke used the checkout's installed dependencies. Packaged API verified 41 collections, authorized startup, and returned readiness 503 when its database stopped while liveness stayed 200. Both packaged login pages rendered with and without Google configuration. Vite reported large JavaScript bundles. |

The preceding catalog comparison observed a missing permissions collection, a missing named table index and 12 index definition differences in the configured database. Its identity relative to the deployed API still requires confirmation. Existing ambiguous HR records and global loyalty totals require evidence before reassignment. Actual deployment database recovery, persistent websocket/job hosting and a staging release against the intended targets remain open. Public HTTP results on 28 November were `/api/health` 200 and `/api/ready` 404. [Populated database upgrade procedure](../../deploy/INSTALL.md#upgrade-a-populated-database).
