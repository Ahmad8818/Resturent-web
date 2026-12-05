import { Request, Response, NextFunction } from 'express';
import { extractAuthenticatedUser } from '../utils/authorizationScope';

// Public guest operations may attach a verified identity without changing storefront scope.
export default async function extractUser(req: Request, _res: Response, next: NextFunction) {
    if (req.cookies?.accessToken || req.headers.authorization) {
        try {
            const { user } = await extractAuthenticatedUser(req);
            req.user = user;
        } catch (error) {
            if (!(error instanceof Error) || !['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'].includes(error.name)
                && !('statusCode' in error && error.statusCode === 401)) return next(error);
        }
    }
    next();
}
