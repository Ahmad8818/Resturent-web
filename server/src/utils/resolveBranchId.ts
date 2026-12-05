import { Request } from 'express';

export const resolveBranchId = (req: Request): string | undefined => {
    if (req.scope?.selectedBranchId) return req.scope.selectedBranchId;
    if (req.scope?.role === 'admin' || req.scope?.mode === 'restaurant-wide') return undefined;
    return undefined;
};
