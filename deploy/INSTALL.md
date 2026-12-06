# Dinora website installation

The archive contains the compiled storefront, admin dashboard and Node API. The supplied Caddy configuration serves two HTTPS hostnames and forwards each site's `/api/*` and `/socket.io/*` requests to one long-running Node process on loopback. This topology supports the existing Socket.IO rooms and in-process reservation and inventory jobs. Keep a single API instance until shared socket delivery and job coordination have been verified.

## Prepare the host

1. Extract the archive into a private release directory. Use Node 22.16 or a later supported Node 22 patch, a persistent service supervisor, and a transaction-capable MongoDB replica set or sharded cluster. Run `npm ci --omit=dev` inside the extracted `server` directory.
2. Configure server variables through the hosting secret store. The names are in `server/server.env.example`. Set `NODE_ENV=production`, `BIND_HOST=127.0.0.1`, `PORT=8000`, the application database URI including its database name, two independent random JWT keys of at least 32 bytes, and the exact HTTPS storefront and admin origins in `FRONTEND_URL` and `ADMIN_URL`. Supply Stripe and webhook signing credentials for payments, SMTP for verification and recovery, and the media provider for uploads. Configure the Firebase Admin identity if Google login is enabled. Use the provider sandbox for acceptance.
3. For the first **empty** database, review the indexes, isolate the target from traffic and authorize provisioning. From `server`, run `node dist/scripts/firstDatabase.js DATABASE_NAME` using the provisioning identity and the intended database URI. The command checks the selected name, topology and existing collections before creating the declared collections and indexes. It refuses a populated database. On an existing deployment, review index differences and migrations separately. Restore a backup into an isolated environment and verify recovery before opening orders.
4. Start `node dist/server.js` as an unprivileged supervised service from `server` using the application identity. It must be able to enumerate collections and indexes. Check `/api/health` for process liveness and `/api/ready` for current database connectivity. Startup verifies the required indexes before starting background work or accepting traffic.
5. Set `STOREFRONT_HOST` and `ADMIN_HOST` to the DNS hostnames, and `SITE_ROOT` to the absolute extracted directory in Caddy's environment. Point DNS to this host, enable inbound HTTPS and configure certificate issuance. Validate the supplied Caddyfile with `caddy validate --config Caddyfile --adapter caddyfile` and run it with the Caddy service. The two public document roots are `storefront/` and `admin/`. Keep the API directory private.

## Upgrade a populated database

1. Confirm the database name and cluster from the **running API host**. Record the current build and the time of a restorable provider snapshot. Keep credentials in the hosting secret store. Restore the snapshot to a separate database or cluster with its own credentials and disabled external jobs, email and payment integrations.
2. On that copy, export collection and index metadata using `server/scripts/export-index-catalog.mongosh.js` and a read-only account. Set `RMS_INDEX_CATALOG_PATH` to a new file. From the source checkout's `server` directory run `node -r ts-node/register/transpile-only scripts/compare-index-catalog.cjs PATH_TO_CATALOG.json`. This compares against a newly initialized loopback replica. Review each difference with the database owner. Additional collections may belong to another application.
3. Check the missing `permissions` collection, the named `uniq_branch_tableNumber` index, and any index with different keys, key order, uniqueness, partial filters or collation. Check candidate duplicate keys on the restore before building a unique index. For loyalty, check uniqueness of the restaurant, branch and customer combination, verify that each branch belongs to its restaurant, and identify accounts without attributable restaurant ownership. A historical account's single branch field cannot establish where its lifetime spend occurred. Keep unverified balances for reconciliation.
4. Prepare a change list naming each collection and index, the reason, the affected writers and rollback procedure. On the restore, provision the scoped unique index `uniq_loyalty_branch_member` and its branch reporting index. The old unique index on `userId` alone prevents the second branch membership. Review its removal with the database owner. Quiesce old API instances and background writers before switching constraints. An old binary that searches only by customer ID cannot safely serve writes once a customer has multiple memberships.
5. Export the resulting catalog and repeat the comparison. Record reviewed extra indexes separately. Start the release against the restored copy with production index creation disabled, and verify readiness, a test order, branch-scoped reads and restart recovery. Record the backup identifier, restore time, catalog comparison and release revision. Schedule the production change set and traffic switch only after explicit approval. Roll back using the reviewed, consistent database and application pair.

### Review the legacy loyalty index

From `server/`, build the API. Set `RMS_LOYALTY_MONGODB_URI` in a private shell or the ignored `server/.env` file to the intended database URI using a read-only account; do not reuse `MONGODB_URI`. The URI must select the same application database you pass to the command.

```powershell
npm run build
node dist/scripts/reconcileLoyaltyIndexes.js DATABASE_NAME
```

The report contains index names and aggregate counts. Review unscoped balances, malformed IDs, duplicate memberships and ownership conflicts before applying. Old rows without financial activity can remain in place. The script preserves loyalty rows and never assigns historical points to a branch. With the backup restored and old writers stopped, run the same command on the restored copy with the migration identity and `--apply`. It builds and verifies the schema's loyalty indexes before removing the obsolete single-field unique index. Compare the full index catalog and verify `/api/ready` before scheduling any production change.

## Configure the restaurant

Provision the authorized first owner through the operator's private onboarding process. Public registration creates customer accounts. Verify that the owner can sign in and create their restaurant, branch and menu. Set the storefront's restaurant slug in `storefront/site-config.js`, or open a storefront link with `?restaurantSlug=your-slug`. Select the approved checkout currency, exchange terms and delivery fee in admin settings.

The first public checkout supports cash and Stripe. Review the storefront Terms of Service and Privacy Policy with the restaurant owner before publishing. For Admin report downloads, select a branch and use a date range of up to 93 days.

Both sites support email login. To enable Google login, add the site's Firebase **web app** settings to its `site-config.js`, authorize both hostnames in Firebase, and configure the matching server identity. The file is public and can be updated without rebuilding the web assets.

```javascript
window.DINORA_SITE = {
    restaurantSlug: 'your-slug',
    firebase: {
        apiKey: 'public-web-api-key',
        authDomain: 'your-project.firebaseapp.com',
        projectId: 'your-project',
        appId: 'your-web-app-id'
    }
};
```

## Accept the release

On the intended staging domains, check storefront branch selection, email verification, owner login, a cash order through fulfilment and inventory consumption, and a Stripe test-mode checkout through signed webhook, receipt and refund. Register the Stripe webhook at the storefront's `/api/orders/stripe-webhook` endpoint and put that endpoint's signing secret in the staging secret store. Test branch isolation, kitchen updates after reconnect and deep links after refresh. Set up monitoring for `/api/ready`, Stripe failed webhook deliveries and recurring application job errors. Test alert delivery, restart recovery and backup restoration under the planned load. Keep the previous application build for rollback and review database compatibility before switching releases. Only accept customer traffic after these checks.

To rebuild from the repository, install the locked dependencies in `server`, `admin` and `client`, then run `powershell -File deploy/build-release.ps1 -OutputFile PATH_TO_NEW_ZIP`. The release builder compiles only runtime server entries, packages production web builds with same-origin API URLs, and excludes local environment files.
