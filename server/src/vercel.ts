import 'dotenv/config';
import { timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import mongoose from 'mongoose';
import connectDb from './config/connectDb';
import { validateProductionConfig } from './config/production';

let startup: ReturnType<typeof prepareApp> | undefined;
let retryAfter = 0;

async function prepareApp() {
    validateProductionConfig(process.env);
    const { createApp } = await import('./app');
    const { validateDefaultTenancy } = await import('./utils/tenancyValidator');
    await connectDb(5000);
    await validateDefaultTenancy();
    return createApp({ behindVercel: process.env.VERCEL === '1' });
}

function sendJson(res: ServerResponse, status: number, data: object) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
}

function authorizedCron(req: IncomingMessage) {
    const secret = process.env.CRON_SECRET;
    if (!secret || secret.length < 32 || !req.headers.authorization) return false;
    const expected = Buffer.from(`Bearer ${secret}`);
    const actual = Buffer.from(req.headers.authorization);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    const path = req.url?.split('?', 1)[0].replace(/\/$/, '');
    const read = req.method === 'GET' || req.method === 'HEAD';
    if (path === '/api/health' && read) {
        return sendJson(res, 200, { status: 'success', uptime: process.uptime() });
    }

    const stock = path === '/api/cron/stock-reservations';
    const expiry = path === '/api/cron/inventory-expiry';
    if (stock || expiry) {
        if (req.method !== 'GET') {
            res.setHeader('Allow', 'GET');
            return sendJson(res, 405, { status: 'method_not_allowed' });
        }
        if (!authorizedCron(req)) return sendJson(res, 401, { status: 'unauthorized' });
    }

    if (Date.now() < retryAfter) return sendJson(res, 503, { status: 'unavailable' });
    startup ??= prepareApp().catch(async (error: unknown) => {
        const message = error instanceof Error && error.constructor === Error ? error.message : 'Database or runtime initialization failed.';
        console.error('[VercelStartup]', message);
        try { await mongoose.disconnect(); }
        finally {
            retryAfter = Date.now() + 5000;
            startup = undefined;
        }
        throw error;
    });

    try {
        const app = await startup;
        if (mongoose.connection.readyState !== 1) return sendJson(res, 503, { status: 'unavailable' });
        if (stock) {
            const { runReservationCleanup } = await import('./modules/stock/stockReservation.cleanup');
            const result = await runReservationCleanup();
            return sendJson(res, result.failedBranches ? 503 : 200, result);
        }
        if (expiry) {
            if (process.env.ENABLE_INVENTORY_EXPIRY_CRON === 'false') return sendJson(res, 200, { status: 'disabled' });
            const { InventoryService } = await import('./modules/inventory/inventory.service');
            return sendJson(res, 200, await InventoryService.markExpiredBatches());
        }
        app(req, res);
    } catch (error) {
        if (stock || expiry) console.error('[VercelCron] Job failed', path);
        return sendJson(res, 503, { status: 'unavailable' });
    }
}
