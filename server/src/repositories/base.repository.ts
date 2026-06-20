import { Model, Document, FilterQuery, UpdateQuery, QueryOptions } from 'mongoose';

export interface TenantContext {
    restaurantId?: string;
    branchId?: string;
    userId?: string;
}

export class BaseRepository<T extends Document> {
    constructor(protected model: Model<T>) {}

    /**
     * Injects tenant details (restaurantId and branchId) into filters
     */
    protected getTenantFilter(tenantContext: TenantContext, filter: FilterQuery<T> = {}): FilterQuery<T> {
        const tenantFilter: any = {};
        if (tenantContext.restaurantId) {
            tenantFilter.restaurantId = tenantContext.restaurantId;
        }
        if (tenantContext.branchId) {
            tenantFilter.branchId = tenantContext.branchId;
        }
        return { ...filter, ...tenantFilter };
    }

    async create(data: any, tenantContext: TenantContext): Promise<T> {
        const record = new this.model({
            ...data,
            restaurantId: tenantContext.restaurantId,
            branchId: tenantContext.branchId,
            createdBy: tenantContext.userId,
            updatedBy: tenantContext.userId,
        });
        return record.save() as Promise<T>;
    }

    async find(
        tenantContext: TenantContext,
        filter: FilterQuery<T> = {},
        options: QueryOptions = {},
    ): Promise<T[]> {
        const finalFilter = this.getTenantFilter(tenantContext, filter);
        return this.model.find(finalFilter, null, options).exec();
    }

    async findOne(
        tenantContext: TenantContext,
        filter: FilterQuery<T> = {},
        options: QueryOptions = {},
    ): Promise<T | null> {
        const finalFilter = this.getTenantFilter(tenantContext, filter);
        return this.model.findOne(finalFilter, null, options).exec();
    }

    async update(
        tenantContext: TenantContext,
        filter: FilterQuery<T>,
        updateData: UpdateQuery<T>,
        options: QueryOptions = { new: true },
    ): Promise<T | null> {
        const finalFilter = this.getTenantFilter(tenantContext, filter);
        const setUpdate = updateData.$set || {};
        
        // Add updatedBy audit info
        if (tenantContext.userId) {
            setUpdate.updatedBy = tenantContext.userId;
        }

        const finalUpdate = {
            ...updateData,
            $set: {
                ...setUpdate
            }
        };

        return this.model.findOneAndUpdate(finalFilter, finalUpdate, options).exec();
    }

    async delete(
        tenantContext: TenantContext,
        filter: FilterQuery<T>,
    ): Promise<any> {
        const finalFilter = this.getTenantFilter(tenantContext, filter);
        return this.model.deleteMany(finalFilter).exec();
    }

    async count(
        tenantContext: TenantContext,
        filter: FilterQuery<T> = {},
    ): Promise<number> {
        const finalFilter = this.getTenantFilter(tenantContext, filter);
        return this.model.countDocuments(finalFilter).exec();
    }
}
export default BaseRepository;
