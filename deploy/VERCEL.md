# Dinora on Vercel

## API preview and scheduled jobs

Use `server/` as the root of the API project and Node 22. `server/vercel.json` routes requests to the HTTP function in `server/src/vercel.ts`. This entry point checks database connectivity and the reviewed indexes before accepting application requests. `/api/health` checks the function and `/api/ready` verifies application startup and database access. The packed Node service in `INSTALL.md` remains available for persistent hosting.

Keep npm lifecycle scripts enabled for the API install. The server postinstall applies the Firebase Admin JWKS compatibility patch for runtimes that reject synchronous loading of the ESM-only `jose` package. For an `ERR_REQUIRE_ESM` outage, build from the updated source in a fresh deployment and check both health endpoints and Google sign-in before promoting.

1. Sign in with `vercel login`, then link the API project. Confirm the [last known good deployment in the Vercel project](https://vercel.com/docs/deployments/promote) and capture current Runtime Logs before replacing a failed production deployment.
2. Create an API preview using the intended staging MongoDB replica set, reviewed indexes, independent signing keys, Stripe test keys and staging SMTP settings. Set `FRONTEND_URL` and `ADMIN_URL` to the exact staging site origins. Provision an empty staging database from a private shell using the [installation guide](INSTALL.md). Test health, readiness and application routes on the preview before connecting the frontends.
3. Set a random `CRON_SECRET` of at least 32 characters in the API secret store. Schedule authenticated `GET` calls with `Authorization: Bearer <CRON_SECRET>` to `/api/cron/stock-reservations` every minute and to `/api/cron/inventory-expiry` daily at the operator's selected time. Vercel's legacy Cron requires Pro or Enterprise for a one-minute interval. Select a scheduler supported by the account and verify both routes manually on the preview. Monitor failed invocations and missed runs before accepting orders. [Vercel scheduling limits](https://vercel.com/docs/cron-jobs/usage-and-pricing)
4. The storefront and kitchen screens update by polling the API. Verify those updates and reconnection in the previews. If enabling Socket.IO consumers on Vercel, verify WebSocket-only transport and cross-instance event delivery on the intended plan. [Vercel WebSocket guidance](https://vercel.com/docs/functions/websockets)

The two folders in the Vercel archive are separate Build Output API v3 projects. Each contains a static website and routing configuration under `.vercel/output`. Preserve the hidden directory when extracting. The guide applies to the existing [storefront](https://dinora-one.vercel.app/) and [admin dashboard](https://admin-dinora.vercel.app/).

## Preview and cutover

1. Check the API destination in each `.vercel/output/config.json`. The supplied archive routes both sites' same-origin `/api` requests to the API origin observed in the current public bundles. A preview using that destination shares the existing API. For checkout and write acceptance, prepare the package with an isolated staging API and synthetic accounts first.
2. Set the restaurant slug in the storefront's `.vercel/output/static/site-config.js`. Both sites also read public Firebase web app settings there when Google sign-in is enabled. Configure the corresponding Firebase Admin identity on the API host. Email sign-in works with the API's email and account configuration.
3. With an authorized Vercel account, run `vercel link` inside each extracted website folder and select its corresponding existing project. Keep each project's `.vercel/project.json` private. Run `vercel deploy --prebuilt` to create a preview after obtaining deployment approval. Check each preview's login and deep links. Check the API response content type, allowlisted origins, cookies, tenant isolation, signed sandbox payment and refund. Record the preceding deployment as the rollback target. Promote the tested build with the approved production API destination.
4. Use the tested API deployment, configured schedules and verified target database before switching storefront or dashboard traffic. Record the exact prior API and frontend deployments and a recoverable database checkpoint. Run the checkout, refund and recovery checks in the [installation guide](INSTALL.md#accept-the-release).

To rebuild this archive for another API origin, run from the source checkout:

```powershell
./deploy/prepare-vercel.ps1 -ReleaseZip ./releases/dinora-website.zip -ApiOrigin https://api.example.com -OutputFile ./releases/dinora-vercel-staging.zip
```
