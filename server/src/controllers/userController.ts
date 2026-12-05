import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import { UserService } from '../services/userService';
import { ApiResponse } from '../utils/ApiResponse';

function managementScope(req: Request) {
    const { scope, user } = req;
    if (!user || !scope?.restaurantId || scope.userId !== user._id.toString() || scope.role !== user.role
        || (scope.role !== 'admin' && scope.role !== 'manager')) {
        throw new AppError('Verified user management scope required.', 403);
    }
    // A multi-owner's stored default can differ from an explicitly requested restaurant.
    const selections = [req.headers['x-restaurant-id'], req.cookies?.restaurantId, req.query.restaurantId, req.body?.restaurantId];
    if (selections.some(selection => selection !== undefined && selection !== scope.restaurantId)) {
        throw new AppError('Restaurant selection does not match the verified tenant.', 403);
    }
    for (const branch of [req.headers['x-branch-id'], req.query.branchId, req.body?.branchId]) {
        if (branch === undefined) continue;
        if (typeof branch !== 'string') throw new AppError('Invalid branch selection.', 400);
        const matches = branch.toLowerCase() === 'all'
            ? scope.mode === 'restaurant-wide'
            : branch === scope.selectedBranchId;
        if (!matches) throw new AppError('Branch selection does not match the verified scope.', 403);
    }
    return scope;
}

export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
    const users = await UserService.getAllUsers(req.query.role, managementScope(req));
    res.status(200).json(new ApiResponse('Users fetched successfully.', users));
});

export const getUser = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserService.getUser(req.params.id as string, managementScope(req));
    res.status(200).json(new ApiResponse('User fetched successfully.', user));
});

export const updateUserStatus = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserService.updateUserStatus(req.params.id as string, req.body, managementScope(req));
    res.status(200).json(new ApiResponse(`User status updated to ${user.status}.`, user));
});

export const createStaff = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserService.createStaff(req.body, managementScope(req));
    res.status(201).json(new ApiResponse('Staff member created successfully.', user));
});

export const searchUsers = asyncHandler(async (req: Request, res: Response) => {
    const users = await UserService.searchUsers(req.query.q, managementScope(req));
    res.status(200).json(new ApiResponse('Users found.', users));
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
    await UserService.deleteUser(req.params.id as string, managementScope(req));
    res.status(200).json(new ApiResponse('User successfully deleted.', null));
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserService.updateUser(req.params.id as string, req.body, managementScope(req));
    res.status(200).json(new ApiResponse('User updated successfully.', user));
});
