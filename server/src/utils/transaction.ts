import mongoose, { ClientSession } from 'mongoose';

/**
 * Runs a set of operations inside a MongoDB transaction, with automatic retries for transient transaction errors (e.g. WriteConflict).
 * Implements exponential backoff with randomized jitter to minimize contention in high-concurrency environments.
 */
export async function runTransactionWithRetry<T>(
    operation: (session: ClientSession) => Promise<T>,
    maxRetries = 10,
    baseDelayMs = 20,
    isSnapshotConflict?: (error: any) => boolean,
): Promise<T> {
    let attempt = 0;
    while (true) {
        attempt++;
        const session = await mongoose.startSession();
        try {
            session.startTransaction();
            const result = await operation(session);
            await session.commitTransaction();
            session.endSession();
            return result;
        } catch (error: any) {
            try {
                if (session.inTransaction()) {
                    await session.abortTransaction();
                }
            } catch (abortError) {
                console.error('[TransactionRetry] Abort transaction failed:', abortError);
            }

            const isTransient = error.errorLabels?.includes('TransientTransactionError') ||
                                error.code === 112 || // WriteConflict
                                error.code === 251 || // NoSuchTransaction
                                error.message?.includes('WriteConflict') ||
                                error.message?.includes('TransientTransactionError');
            const isSnapshotConflictRetry = isSnapshotConflict?.(error) === true;
            const isUnknownCommit =
                error.errorLabels?.includes('UnknownTransactionCommitResult') ||
                error.code === 64 ||
                error.message?.includes('UnknownTransactionCommitResult');

            session.endSession();

            if (!isUnknownCommit && (isTransient || isSnapshotConflictRetry) && attempt < maxRetries) {
                // Exponential backoff with jitter: delay = random * (baseDelayMs * 2^attempt)
                const delay = Math.random() * (baseDelayMs * Math.pow(2, attempt));
                console.warn(`[TransactionRetry] Transient conflict on attempt ${attempt}/${maxRetries}. Retrying in ${delay.toFixed(1)}ms. Error: ${error.message || error}`);
                await new Promise(resolve => setTimeout(resolve, delay));
                continue;
            }
            throw error;
        }
    }
}
