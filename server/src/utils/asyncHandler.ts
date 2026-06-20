import { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncFn<T extends Request = Request> = (req: T, res: Response, next: NextFunction) => Promise<void | Response>;

export const asyncHandler = <T extends Request = Request>(fn: AsyncFn<T>): any => {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req as T, res, next)).catch(next);
    };
};

export default asyncHandler;
