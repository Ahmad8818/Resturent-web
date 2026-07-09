import Counter from '../models/Counter';
import OrderModel from '../modules/order/order.model';

/**
 * Helper function to safely extract the current Date in PKT (Pakistan Time).
 * Using 'en-CA' locale natively formats the output as 'YYYY-MM-DD'
 */
function getLocalDateInfo() {
    const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Karachi', // Forces PKT timezone
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });

    // localDateString will safely be "2026-05-24" at 3:10 AM PKT
    const localDateString = formatter.format(new Date());
    const [year, month, day] = localDateString.split('-');

    return { year, month, day, today: localDateString };
}

/**
 * Gets the next sequence number for a specific day and branch.
 * Resets daily based on the PKT date string (YYYY-MM-DD).
 */
async function getNextOrderSequence(branchIdentifier: string): Promise<number> {
    const { today } = getLocalDateInfo();
    const safeBranchKey = (branchIdentifier || 'default').toString().trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const counterId = `order_${today}_${safeBranchKey}`;

    const counter = await Counter.findOneAndUpdate(
        { _id: counterId },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
    );

    return counter.seq;
}

/**
 * Formats the order ID as PREFIX-DDSSSS
 * PREFIX: 3-digit branch identifier
 * DD: Day of the month in PKT (01-31)
 * SSSS: 4-digit sequence (0001-9999)
 */
function formatOrderId(seq: number, branchPrefix: string): string {
    // 2. Get the timezone-corrected day
    const { day } = getLocalDateInfo();
    
    const sequence = String(seq).padStart(4, '0');
    const prefix = branchPrefix.substring(0, 3).toUpperCase();
    
    return `${prefix}-${day}${sequence}`;
}

/**
 * Generates a unique, production-ready order ID with branch prefix.
 */
async function buildOrderCode(branchPrefix: string, seq: number): Promise<string> {
    return formatOrderId(seq, branchPrefix);
}

export async function generateUniqueOrderId(branchPrefix: string, branchId?: string): Promise<string> {
    const branchIdentifier = branchId || branchPrefix;
    let seq = await getNextOrderSequence(branchIdentifier);
    let orderCode = await buildOrderCode(branchPrefix, seq);

    // If the generated order code already exists, advance the sequence until unique.
    while (await OrderModel.exists({ orderCode })) {
        seq = await getNextOrderSequence(branchIdentifier);
        orderCode = await buildOrderCode(branchPrefix, seq);
    }

    return orderCode;
}
