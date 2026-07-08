import { Request } from 'express';
import { isValidObjectId } from './mongoose';

export const resolveBranchId = (req: Request): string | undefined => {
    const candidates: Array<unknown> = [
        req.body?.branchId,
        req.query?.branchId,
        req.headers['x-branch-id'],
        req.user?.branchId?.toString(),
        process.env.DEFAULT_BRANCH_ID,
    ];

    for (const candidate of candidates) {
        if (typeof candidate !== 'string') continue;

        // Support owner/admin "All Branches" mode
        if (candidate.toLowerCase() === 'all') {
            return undefined;
        }

        if (isValidObjectId(candidate)) {
            return candidate;
        }
    }

    return undefined;
};
