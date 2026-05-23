// import Counter from '../models/Counter';

// /**
//  * Gets the next sequence number for a specific day.
//  * Resets daily based on the UTC date string (YYYY-MM-DD).
//  */
// async function getNextOrderSequence(): Promise<number> {
//     const now = new Date();
//     // Use local date YYYY-MM-DD to match the restaurant's operating day
//     const year = now.getFullYear();
//     const month = String(now.getMonth() + 1).padStart(2, '0');
//     const date = String(now.getDate()).padStart(2, '0');
//     const today = `${year}-${month}-${date}`;
//     const counterId = `order_${today}`;

//     const counter = await Counter.findOneAndUpdate(
//         { _id: counterId },
//         { $inc: { seq: 1 } },
//         { new: true, upsert: true }
//     );

//     return counter.seq;
// }

// /**
//  * Formats the order ID as PREFIX-DDSSSS
//  * PREFIX: 3-digit branch identifier
//  * DD: Day of the month (01-31)
//  * SSSS: 4-digit sequence (0001-9999)
//  */
// function formatOrderId(seq: number, branchPrefix: string): string {
//     const now = new Date();
//     const day = String(now.getDate()).padStart(2, '0');
//     const sequence = String(seq).padStart(4, '0');
//     const prefix = branchPrefix.substring(0, 3).toUpperCase();
//     return `${prefix}-${day}${sequence}`;
// }

// /**
//  * Generates a unique, production-ready order ID with branch prefix.
//  */
// export async function generateUniqueOrderId(branchPrefix: string): Promise<string> {
//     const seq = await getNextOrderSequence();
//     return formatOrderId(seq, branchPrefix);
// }

// note: test code 
import Counter from '../models/Counter';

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
 * Gets the next sequence number for a specific day.
 * Resets daily based on the PKT date string (YYYY-MM-DD).
 */
async function getNextOrderSequence(): Promise<number> {
    // 1. Get the timezone-corrected date string
    const { today } = getLocalDateInfo();
    const counterId = `order_${today}`;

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
export async function generateUniqueOrderId(branchPrefix: string): Promise<string> {
    const seq = await getNextOrderSequence();
    return formatOrderId(seq, branchPrefix);
}
