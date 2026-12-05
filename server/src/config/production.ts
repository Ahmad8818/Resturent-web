export function validateProductionConfig(env: NodeJS.ProcessEnv) {
    if (env.NODE_ENV !== 'production') return;

    for (const name of ['JWT_SECRET', 'JWT_REFRESH_SECRET'] as const) {
        const value = env[name];
        if (!value || Buffer.byteLength(value) < 32 || value === 'replace_with_a_separate_refresh_signing_key') {
            throw new Error(`Set ${name} to an independent random signing key of at least 32 bytes.`);
        }
    }
    if (env.JWT_SECRET === env.JWT_REFRESH_SECRET) throw new Error('Use separate access and refresh signing keys.');

    const webhookSecret = env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret || !webhookSecret.startsWith('whsec_') || webhookSecret.length < 22) {
        throw new Error('Set STRIPE_WEBHOOK_SECRET to the signing secret for the configured Stripe endpoint.');
    }

    for (const name of ['FRONTEND_URL', 'ADMIN_URL'] as const) {
        const url = URL.canParse(env[name] ?? '') ? new URL(env[name]!) : undefined;
        if (!url || url.protocol !== 'https:' || url.origin !== env[name]) {
            throw new Error(`Set ${name} to the site's HTTPS origin without a trailing slash.`);
        }
    }
}
