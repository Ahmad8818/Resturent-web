import Branch from '../models/Branch';
import Restaurant from '../models/Restaurant';
import { Types } from 'mongoose';

export async function validateDefaultTenancy() {
    const tenant = process.env.DEFAULT_RESTAURANT_ID;
    const branch = process.env.DEFAULT_BRANCH_ID;
    if (tenant && (!Types.ObjectId.isValid(tenant) || !await Restaurant.exists({ _id: tenant, isActive: true })))
        throw new Error('Configured default restaurant is invalid or inactive.');
    if (branch && (!Types.ObjectId.isValid(branch) || !await Branch.exists({ _id: branch, isActive: true,
        ...(tenant && { restaurantId: tenant }) }))) throw new Error('Configured default branch is invalid or inconsistent.');
}
