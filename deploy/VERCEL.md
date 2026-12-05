# Dinora on Vercel

The two folders in the Vercel archive are separate Build Output API v3 projects. Each contains a static website and routing configuration under `.vercel/output`. Preserve the hidden directory when extracting. The guide applies to the existing [storefront](https://dinora-one.vercel.app/) and [admin dashboard](https://admin-dinora.vercel.app/).

## Preview and cutover

1. Check the API destination in each `.vercel/output/config.json`. The supplied archive routes both sites' same-origin `/api` requests to the API origin observed in the current public bundles. A preview using that destination shares the existing API. For checkout and write acceptance, prepare the package with an isolated staging API and synthetic accounts first.
2. Set the restaurant slug in the storefront's `.vercel/output/static/site-config.js`. Both sites also read public Firebase web app settings there when Google sign-in is enabled. Configure the corresponding Firebase Admin identity on the API host. Email sign-in works with the API's email and account configuration.
3. With an authorized Vercel account, run `vercel link` inside each extracted website folder and select its corresponding existing project. Keep each project's `.vercel/project.json` private. Run `vercel deploy --prebuilt` to create a preview after obtaining deployment approval. Check each preview's login and deep links. Check the API response content type, allowlisted origins, cookies, tenant isolation, signed sandbox payment and refund. Record the preceding deployment as the rollback target. Promote the tested build with the approved production API destination.
4. Deploy the compatible API before either updated website starts serving customer traffic. The full release includes its compiled Node entry point, lockfile, database preparation command and installation guide. This API starts a Socket.IO server and in-process background jobs. For the supplied architecture, use a persistent Node host with MongoDB transactions, provision the reviewed indexes before traffic and verify recovery. A Vercel-only backend needs separate realtime and durable worker services before those workflows can be accepted. [Vercel guidance on WebSocket support](https://vercel.com/kb/guide/do-vercel-serverless-functions-support-websocket-connections).

To rebuild this archive for another API origin, run from the source checkout:

```powershell
./deploy/prepare-vercel.ps1 -ReleaseZip ./releases/dinora-website.zip -ApiOrigin https://api.example.com -OutputFile ./releases/dinora-vercel-staging.zip
```
