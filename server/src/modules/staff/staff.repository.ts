// import { Types, FilterQuery, QueryOptions } from 'mongoose';
// import StaffProfileModel, { IStaffProfile } from './staff.model';
// import AppError from '../../utils/AppError';

// /**
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * STAFF REPOSITORY - Data Access Layer
//  * ═══════════════════════════════════════════════════════════════════════════════
//  * 
//  * Implements the Repository Pattern for Staff data access.
//  * 
//  * KEY FEATURES:
//  * ✅ All queries automatically include branch & restaurant filters
//  * ✅ Type-safe query builders
//  * ✅ Consistent error handling
//  * ✅ Pagination support
//  * ✅ Population strategy management
//  * ✅ No "any" types - strict TypeScript
//  * 
//  * SECURITY:
//  * - restaurantId + branchId filters are ALWAYS applied
//  * - Cannot query staff from other branches even if ID is known
//  * - Cannot be bypassed by passing custom filters
//  * 
//  * USAGE:
//  * const repo = new StaffRepository();
//  * const staff = await repo.findByIdInBranch(staffId, restaurantId, branchId);
//  * const all = await repo.findAll(restaurantId, branchId, {page: 1, limit: 20});
//  */

// export interface PaginationOptions {
//     page?: number;
//     limit?: number;
//     sortBy?: string;
//     sortOrder?: 'asc' | 'desc';
// }

// export interface PaginatedResult<T> {
//     data: T[];
//     pagination: {
//         total: number;
//         page: number;
//         limit: number;
//         pages: number;
//     };
// }

// export class StaffRepository {
//     /**
//      * Build base filter with mandatory restaurant & branch context
//      * This ensures branch safety - CANNOT be bypassed
//      */
//     private buildBaseFilter(
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId,
//         additionalFilters?: Record<string, any>
//     ): FilterQuery<IStaffProfile> {
//         const filter: FilterQuery<IStaffProfile> = {
//             restaurantId: new Types.ObjectId(restaurantId),
//             ...additionalFilters,
//         };

//         if (branchId) {
//             filter.branchId = new Types.ObjectId(branchId);
//         }

//         return filter;
//     }

//     /**
//      * Build populate strategy for staff queries
//      */
//     private getPopulateStrategy() {
//         return [
//             {
//                 path: 'userId',
//                 select: 'name email phone avatar status role',
//             },
//             {
//                 path: 'roleId',
//                 select: 'name label permissions',
//             },
//             {
//                 path: 'branchId',
//                 select: 'name',
//             },
//             {
//                 path: 'createdBy',
//                 select: 'name email',
//             },
//             {
//                 path: 'updatedBy',
//                 select: 'name email',
//             },
//         ];
//     }

//     /**
//      * Create new staff profile
//      */
//     async create(
//         data: Partial<IStaffProfile> & { restaurantId: string | Types.ObjectId; branchId: string | Types.ObjectId },
//         createdBy: string | Types.ObjectId
//     ): Promise<IStaffProfile> {
//         const staffData = {
//             ...data,
//             restaurantId: new Types.ObjectId(data.restaurantId),
//             branchId: new Types.ObjectId(data.branchId),
//             createdBy: new Types.ObjectId(createdBy),
//         };

//         const staff = await StaffProfileModel.create(staffData);
//         const createdStaff = await this.findByIdInBranch(
//             staff._id.toString(),
//             data.restaurantId.toString(),
//             data.branchId.toString()
//         );

//         if (!createdStaff) {
//             throw new Error('Failed to create staff profile');
//         }

//         return createdStaff;
//     }

//     /**
//      * Find staff by ID with branch isolation
//      */
//     async findByIdInBranch(
//         staffId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId
//     ): Promise<IStaffProfile | null> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(staffId),
//         });

//         const staff = await StaffProfileModel.findOne(filter).populate(
//             this.getPopulateStrategy()
//         );

//         return staff || null;
//     }

//     /**
//      * Find all staff in a branch with pagination
//      */
//     async findAll(
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId,
//         options?: PaginationOptions
//     ): Promise<PaginatedResult<IStaffProfile>> {
//         const page = options?.page || 1;
//         const limit = options?.limit || 20;
//         const sortBy = options?.sortBy || 'createdAt';
//         const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

//         const filter = this.buildBaseFilter(restaurantId, branchId);

//         const [staff, total] = await Promise.all([
//             StaffProfileModel.find(filter)
//                 .populate(this.getPopulateStrategy())
//                 .sort({ [sortBy]: sortOrder })
//                 .skip((page - 1) * limit)
//                 .limit(limit)
//                 .lean<IStaffProfile[]>(),
//             StaffProfileModel.countDocuments(filter),
//         ]);

//         return {
//             data: staff,
//             pagination: {
//                 total,
//                 page,
//                 limit,
//                 pages: Math.ceil(total / limit),
//             },
//         };
//     }

//     /**
//      * Find staff with advanced filtering
//      */
//     async findWithFilters(
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         filters: {
//             status?: string;
//             staffType?: string;
//             employmentType?: string;
//             roleId?: string;
//             search?: string;
//         },
//         options?: PaginationOptions
//     ): Promise<PaginatedResult<IStaffProfile>> {
//         const filterObj: Record<string, any> = {};

//         if (filters.status) {
//             filterObj.status = filters.status;
//         }

//         if (filters.staffType) {
//             filterObj.staffType = filters.staffType;
//         }

//         if (filters.employmentType) {
//             filterObj.employmentType = filters.employmentType;
//         }

//         if (filters.roleId) {
//             filterObj.roleId = new Types.ObjectId(filters.roleId);
//         }

//         // Search by name or email (via userId population would be done in service)
//         if (filters.search) {
//             filterObj.$or = [
//                 { name: { $regex: filters.search, $options: 'i' } },
//                 { cnic: { $regex: filters.search, $options: 'i' } },
//                 { employeeCode: { $regex: filters.search, $options: 'i' } },
//             ];
//         }

//         const baseFilter = this.buildBaseFilter(restaurantId, branchId, filterObj);
//         return this.findAll(restaurantId, branchId, options);
//     }

//     /**
//      * Update staff profile
//      */
//     async update(
//         staffId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         updateData: Partial<IStaffProfile>,
//         updatedBy: string | Types.ObjectId
//     ): Promise<IStaffProfile | null> {
//         // CRITICAL: Update must still enforce branch context
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(staffId),
//         });

//         const updated = await StaffProfileModel.findOneAndUpdate(
//             filter,
//             {
//                 ...updateData,
//                 updatedBy: new Types.ObjectId(updatedBy),
//                 updatedAt: new Date(),
//             },
//             { new: true, runValidators: true }
//         ).populate(this.getPopulateStrategy());

//         return updated || null;
//     }

//     /**
//      * Delete staff profile (soft or hard delete)
//      * Soft delete: sets status to 'terminated' with exitDate
//      * Hard delete: removes document
//      */
//     async delete(
//         staffId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId: string | Types.ObjectId,
//         softDelete: boolean = true
//     ): Promise<boolean> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(staffId),
//         });

//         if (softDelete) {
//             const result = await StaffProfileModel.findOneAndUpdate(
//                 filter,
//                 {
//                     status: 'terminated',
//                     exitDate: new Date(),
//                 },
//                 { new: true }
//             );

//             return !!result;
//         } else {
//             const result = await StaffProfileModel.deleteOne(filter);
//             return result.deletedCount > 0;
//         }
//     }

//     /**
//      * Count staff by status
//      */
//     async countByStatus(
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId
//     ): Promise<Record<string, number>> {
//         const filter = this.buildBaseFilter(restaurantId, branchId);

//         const counts = await StaffProfileModel.aggregate([
//             { $match: filter },
//             {
//                 $group: {
//                     _id: '$status',
//                     count: { $sum: 1 },
//                 },
//             },
//         ]);

//         const result: Record<string, number> = {
//             active: 0,
//             on_leave: 0,
//             suspended: 0,
//             terminated: 0,
//             resigned: 0,
//         };

//         counts.forEach((item) => {
//             result[item._id] = item.count;
//         });

//         return result;
//     }

//     /**
//      * Get staff by type
//      */
//     async findByType(
//         staffType: string,
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId,
//         options?: PaginationOptions
//     ): Promise<PaginatedResult<IStaffProfile>> {
//         const additionalFilters = { staffType };
//         const filter = this.buildBaseFilter(restaurantId, branchId, additionalFilters);

//         return this.findAll(restaurantId, branchId, options);
//     }

//     /**
//      * Check if staff exists in branch
//      */
//     async exists(
//         staffId: string | Types.ObjectId,
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId
//     ): Promise<boolean> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             _id: new Types.ObjectId(staffId),
//         });

//         const count = await StaffProfileModel.countDocuments(filter);
//         return count > 0;
//     }

//     /**
//      * Get active staff count in branch
//      */
//     async getActiveCount(
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId
//     ): Promise<number> {
//         const filter = this.buildBaseFilter(restaurantId, branchId, {
//             status: 'active',
//         });

//         return StaffProfileModel.countDocuments(filter);
//     }

//     /**
//      * Search staff by name, email, or code
//      */
//     async search(
//         query: string,
//         restaurantId: string | Types.ObjectId,
//         branchId?: string | Types.ObjectId,
//         options?: PaginationOptions
//     ): Promise<PaginatedResult<IStaffProfile>> {
//         const additionalFilters = {
//             $or: [
//                 { name: { $regex: query, $options: 'i' } },
//                 { employeeCode: { $regex: query, $options: 'i' } },
//                 { cnic: { $regex: query, $options: 'i' } },
//             ],
//         };

//         const filter = this.buildBaseFilter(restaurantId, branchId, additionalFilters);
//         const page = options?.page || 1;
//         const limit = options?.limit || 20;

//         const [staff, total] = await Promise.all([
//             StaffProfileModel.find(filter)
//                 .populate(this.getPopulateStrategy())
//                 .skip((page - 1) * limit)
//                 .limit(limit)
//                 .lean<IStaffProfile[]>(),
//             StaffProfileModel.countDocuments(filter),
//         ]);

//         return {
//             data: staff,
//             pagination: {
//                 total,
//                 page,
//                 limit,
//                 pages: Math.ceil(total / limit),
//             },
//         };
//     }
// }

// export default new StaffRepository();






// import { Types, FilterQuery } from 'mongoose';
// import StaffProfileModel, { IStaffProfile } from './staff.model';
// import UserModel from '../../models/User';

// export interface PaginationOptions {
//   page?: number;
//   limit?: number;
//   sortBy?: string;
//   sortOrder?: 'asc' | 'desc';
// }

// export interface PaginatedResult<T> {
//   data: T[];
//   pagination: {
//     total: number;
//     page: number;
//     limit: number;
//     pages: number;
//   };
// }

// export class StaffRepository {
//   private buildBaseFilter(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     additionalFilters?: Record<string, any>,
//   ): FilterQuery<IStaffProfile> {
//     const filter: FilterQuery<IStaffProfile> = {
//       restaurantId: new Types.ObjectId(restaurantId),
//       ...(additionalFilters || {}),
//     };

//     if (branchId) {
//       filter.branchId = new Types.ObjectId(branchId);
//     }

//     return filter;
//   }

//   private getPopulateStrategy() {
//     return [
//       { path: 'userId', select: 'name email phone avatar status role branchId restaurantId' },
//       { path: 'branchId', select: 'name' },
//       { path: 'createdBy', select: 'name email' },
//       { path: 'updatedBy', select: 'name email' },
//     ];
//   }

//   private userCollectionName(): string {
//     return UserModel.collection.name;
//   }

//   private resolveSortField(sortBy?: string): string {
//     if (!sortBy) return 'createdAt';
//     if (sortBy === 'name') return 'userId.name';
//     if (sortBy === 'email') return 'userId.email';
//     return sortBy;
//   }

//   private buildSearchMatch(search?: string): Record<string, any> {
//     if (!search) return {};

//     return {
//       $or: [
//         { 'userId.name': { $regex: search, $options: 'i' } },
//         { 'userId.email': { $regex: search, $options: 'i' } },
//         { 'userId.phone': { $regex: search, $options: 'i' } },
//         { cnic: { $regex: search, $options: 'i' } },
//       ],
//     };
//   }

//   private buildAggregationPipeline(params: {
//     restaurantId: string | Types.ObjectId;
//     branchId?: string | Types.ObjectId;
//     filters?: {
//       status?: string;
//       role?: string;
//       staffType?: string; // backward-compatible alias
//       employmentType?: string;
//       search?: string;
//     };
//     options?: PaginationOptions;
//   }) {
//     const { restaurantId, branchId, filters, options } = params;
//     const page = options?.page || 1;
//     const limit = options?.limit || 20;
//     const sortBy = this.resolveSortField(options?.sortBy);
//     const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

//     const baseMatch: Record<string, any> = {
//       restaurantId: new Types.ObjectId(restaurantId),
//     };

//     if (branchId) {
//       baseMatch.branchId = new Types.ObjectId(branchId);
//     }

//     if (filters?.status) baseMatch.status = filters.status;
//     if (filters?.employmentType) baseMatch.employmentType = filters.employmentType;

//     const requestedRole = filters?.role || filters?.staffType;
//     const pipeline: any[] = [
//       { $match: baseMatch },
//       {
//         $lookup: {
//           from: this.userCollectionName(),
//           localField: 'userId',
//           foreignField: '_id',
//           as: 'userId',
//         },
//       },
//       {
//         $unwind: {
//           path: '$userId',
//           preserveNullAndEmptyArrays: true,
//         },
//       },
//     ];

//     const matchAfterLookup: Record<string, any> = {};
//     if (requestedRole) {
//       matchAfterLookup['userId.role'] = requestedRole;
//     }
//     if (filters?.search) {
//       Object.assign(matchAfterLookup, this.buildSearchMatch(filters.search));
//     }

//     if (Object.keys(matchAfterLookup).length > 0) {
//       pipeline.push({ $match: matchAfterLookup });
//     }

//     pipeline.push(
//       { $sort: { [sortBy]: sortOrder } },
//       {
//         $facet: {
//           data: [{ $skip: (page - 1) * limit }, { $limit: limit }],
//           total: [{ $count: 'count' }],
//         },
//       },
//     );

//     return { pipeline, page, limit };
//   }

//   // async create(
//   //   data: Partial<IStaffProfile> & {
//   //     restaurantId: string | Types.ObjectId;
//   //     branchId: string | Types.ObjectId;
//   //   },
//   //   createdBy: string | Types.ObjectId,
//   //   session?: any,
//   // ): Promise<IStaffProfile> {
//   //   const staff = await StaffProfileModel.create(
//   //     [
//   //       {
//   //         ...data,
//   //         restaurantId: new Types.ObjectId(data.restaurantId),
//   //         branchId: new Types.ObjectId(data.branchId),
//   //         createdBy: new Types.ObjectId(createdBy),
//   //       },
//   //     ],
//   //     session ? { session } : undefined,
//   //   );

//   //   const createdStaff = await this.findByIdInBranch(
//   //     staff[0]._id.toString(),
//   //     data.restaurantId,
//   //     data.branchId,
//   //   );

//   //   if (!createdStaff) {
//   //     throw new Error('Failed to create staff profile');
//   //   }

//   //   return createdStaff;
//   // }
//  async create(data:any){
//  try{

//    console.log("STAFF CREATE DATA =>", data);

//    const staff = await StaffProfileModel.create(data);

//    return staff;

//  }catch(error:any){

//    console.log(
//      "STAFF CREATE ERROR =>",
//      error.message
//    );

//    throw error;
//  }
// }

  
//   async findByIdInBranch(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<IStaffProfile | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(staffId),
//     });

//     return StaffProfileModel.findOne(filter).populate(this.getPopulateStrategy());
//   }

//   async findAll(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     const { pipeline, page, limit } = this.buildAggregationPipeline({
//       restaurantId,
//       branchId,
//       options,
//     });

//     const [result] = await StaffProfileModel.aggregate(pipeline);

//     const data = result?.data || [];
//     const total = result?.total?.[0]?.count || 0;

//     return {
//       data,
//       pagination: {
//         total,
//         page,
//         limit,
//         pages: Math.ceil(total / limit),
//       },
//     };
//   }

//   async findWithFilters(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     filters: {
//       status?: string;
//       role?: string;
//       staffType?: string; // backward-compatible alias
//       employmentType?: string;
//       search?: string;
//     },
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     const { pipeline, page, limit } = this.buildAggregationPipeline({
//       restaurantId,
//       branchId,
//       filters,
//       options,
//     });

//     const [result] = await StaffProfileModel.aggregate(pipeline);

//     const data = result?.data || [];
//     const total = result?.total?.[0]?.count || 0;

//     return {
//       data,
//       pagination: {
//         total,
//         page,
//         limit,
//         pages: Math.ceil(total / limit),
//       },
//     };
//   }

//   async update(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<IStaffProfile>,
//     updatedBy: string | Types.ObjectId,
//   ): Promise<IStaffProfile | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(staffId),
//     });

//     return StaffProfileModel.findOneAndUpdate(
//       filter,
//       {
//         ...updateData,
//         updatedBy: new Types.ObjectId(updatedBy),
//         updatedAt: new Date(),
//       },
//       { new: true, runValidators: true },
//     ).populate(this.getPopulateStrategy());
//   }

//   async delete(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     softDelete: boolean = true,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(staffId),
//     });

//     if (softDelete) {
//       const result = await StaffProfileModel.findOneAndUpdate(
//         filter,
//         { status: 'terminated', exitDate: new Date() },
//         { new: true },
//       );
//       return !!result;
//     }

//     const result = await StaffProfileModel.deleteOne(filter);
//     return result.deletedCount > 0;
//   }

//   async countByStatus(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<Record<string, number>> {
//     const filter = this.buildBaseFilter(restaurantId, branchId);

//     const counts = await StaffProfileModel.aggregate([
//       { $match: filter },
//       {
//         $group: {
//           _id: '$status',
//           count: { $sum: 1 },
//         },
//       },
//     ]);

//     const result: Record<string, number> = {
//       active: 0,
//       on_leave: 0,
//       suspended: 0,
//       terminated: 0,
//       resigned: 0,
//     };

//     counts.forEach((item) => {
//       result[item._id] = item.count;
//     });

//     return result;
//   }

//   async findByRole(
//     role: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     return this.findWithFilters(
//       restaurantId,
//       branchId as any,
//       { role },
//       options,
//     );
//   }

//   async findByType(
//     staffType: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     return this.findByRole(staffType, restaurantId, branchId, options);
//   }

//   async exists(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(staffId),
//     });

//     return (await StaffProfileModel.countDocuments(filter)) > 0;
//   }

//   async getActiveCount(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<number> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       status: 'active',
//     });

//     return StaffProfileModel.countDocuments(filter);
//   }

//   async search(
//     query: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     return this.findWithFilters(
//       restaurantId,
//       branchId as any,
//       { search: query },
//       options,
//     );
//   }
// }

// export default new StaffRepository();



// import { Types, FilterQuery, ClientSession } from 'mongoose';
// import StaffProfileModel, { IStaffProfile } from './staff.model';
// import UserModel from '../../models/User';

// export interface PaginationOptions {
//   page?: number;
//   limit?: number;
//   sortBy?: string;
//   sortOrder?: 'asc' | 'desc';
// }

// export interface PaginatedResult<T> {
//   data: T[];
//   pagination: {
//     total: number;
//     page: number;
//     limit: number;
//     pages: number;
//   };
// }

// export class StaffRepository {
//   private buildBaseFilter(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     additionalFilters?: Record<string, any>,
//   ): FilterQuery<IStaffProfile> {
//     const filter: FilterQuery<IStaffProfile> = {
//       restaurantId: new Types.ObjectId(restaurantId),
//       ...(additionalFilters || {}),
//     };

//     if (branchId) {
//       filter.branchId = new Types.ObjectId(branchId);
//     }

//     return filter;
//   }

//   private getPopulateStrategy() {
//     return [
//       {
//         path: 'userId',
//         select: 'name email phone avatar status role branchId restaurantId managerScope',
//       },
//       { path: 'createdBy', select: 'name email' },
//       { path: 'updatedBy', select: 'name email' },
//     ];
//   }

//   private userCollectionName(): string {
//     return UserModel.collection.name;
//   }

//   private resolveSortField(sortBy?: string): string {
//     if (!sortBy) return 'createdAt';
//     if (sortBy === 'name') return 'userId.name';
//     if (sortBy === 'email') return 'userId.email';
//     return sortBy;
//   }

//   private buildSearchMatch(search?: string): Record<string, any> {
//     if (!search) return {};

//     return {
//       $or: [
//         { employeeCode: { $regex: search, $options: 'i' } },
//         { cnic: { $regex: search, $options: 'i' } },
//         { 'userId.name': { $regex: search, $options: 'i' } },
//         { 'userId.email': { $regex: search, $options: 'i' } },
//         { 'userId.phone': { $regex: search, $options: 'i' } },
//       ],
//     };
//   }

//   private buildAggregationPipeline(params: {
//     restaurantId: string | Types.ObjectId;
//     branchId?: string | Types.ObjectId;
//     filters?: {
//       status?: string;
//       role?: string;
//       employmentType?: string;
//       search?: string;
//     };
//     options?: PaginationOptions;
//   }) {
//     const { restaurantId, branchId, filters, options } = params;
//     const page = options?.page || 1;
//     const limit = options?.limit || 20;
//     const sortBy = this.resolveSortField(options?.sortBy);
//     const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;

//     const baseMatch: Record<string, any> = {
//       restaurantId: new Types.ObjectId(restaurantId),
//     };

//     if (branchId) {
//       baseMatch.branchId = new Types.ObjectId(branchId);
//     }

//     if (filters?.status) baseMatch.status = filters.status;
//     if (filters?.employmentType) baseMatch.employmentType = filters.employmentType;

//     const pipeline: any[] = [
//       { $match: baseMatch },
//       {
//         $lookup: {
//           from: this.userCollectionName(),
//           let: { uid: '$userId' },
//           pipeline: [
//             { $match: { $expr: { $eq: ['$_id', '$$uid'] } } },
//             {
//               $project: {
//                 name: 1,
//                 email: 1,
//                 phone: 1,
//                 avatar: 1,
//                 status: 1,
//                 role: 1,
//                 branchId: 1,
//                 restaurantId: 1,
//                 managerScope: 1,
//               },
//             },
//           ],
//           as: 'userId',
//         },
//       },
//       {
//         $unwind: {
//           path: '$userId',
//           preserveNullAndEmptyArrays: true,
//         },
//       },
//       {
//   $lookup: {
//     from: 'shiftassignments',
//     let: {
//       staffId: '$_id'
//     },
//     pipeline: [
//       {
//         $match: {
//           $expr: {
//             $and: [
//               {
//                 $eq:[
//                   '$staffProfileId',
//                   '$$staffId'
//                 ]
//               },
//               {
//                 $eq:[
//                   '$isActive',
//                   true
//                 ]
//               }
//             ]
//           }
//         }
//       },
//       {
//         $lookup:{
//           from:'shifts',
//           localField:'shiftId',
//           foreignField:'_id',
//           as:'shift'
//         }
//       },
//       {
//         $unwind:{
//           path:'$shift',
//           preserveNullAndEmptyArrays:true
//         }
//       },
//       {
//         $project:{
//           _id:1,
//           shift:{
//             _id:1,
//             name:1,
//             startTime:1,
//             endTime:1
//           }
//         }
//       },
//       {
//         $limit:1
//       }
//     ],
//     as:'currentShift'
//   }
// },
// {
//   $unwind:{
//     path:'$currentShift',
//     preserveNullAndEmptyArrays:true
//   }
// },
//     ];

//     if (filters?.role) {
//       pipeline.push({ $match: { 'userId.role': filters.role } });
//     }

//     if (filters?.search) {
//       pipeline.push({ $match: this.buildSearchMatch(filters.search) });
//     }

//     pipeline.push(
//       { $sort: { [sortBy]: sortOrder } },
//       {
//         $facet: {
//           data: [
//             { $skip: (page - 1) * limit },
//             { $limit: limit },
//           ],
//           total: [{ $count: 'count' }],
//         },
//       },
//     );

//     return { pipeline, page, limit };
//   }

//   async create(
//     data: Partial<IStaffProfile> & {
//       restaurantId: string | Types.ObjectId;
//       branchId: string | Types.ObjectId;
//     },
//     createdBy: string | Types.ObjectId,
//     session?: ClientSession,
//   ): Promise<IStaffProfile> {
//     const [staff] = await StaffProfileModel.create(
//       [
//         {
//           ...data,
//           restaurantId: new Types.ObjectId(data.restaurantId),
//           branchId: new Types.ObjectId(data.branchId),
//           createdBy: new Types.ObjectId(createdBy),
//         },
//       ],
//       session ? { session } : undefined,
//     );

//     const createdStaff = await this.findByIdInBranch(
//       staff._id.toString(),
//       data.restaurantId,
//       data.branchId,
//       session,
//     );

//     if (!createdStaff) {
//       throw new Error('Failed to create staff profile');
//     }

//     return createdStaff;
//   }

//   async findByIdInBranch(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     session?: ClientSession,
//   ): Promise<IStaffProfile | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(staffId),
//     });

//     const query = StaffProfileModel.findOne(filter).populate(this.getPopulateStrategy());
//     if (session) query.session(session);
//     return query;
//   }

//   async findAll(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//     filters?:any,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     const { pipeline, page, limit } = this.buildAggregationPipeline({
//       restaurantId,
//       branchId,
//       options,
//       filters
//     });

//     const [result] = await StaffProfileModel.aggregate(pipeline);

//     const data = result?.data || [];
//     const total = result?.total?.[0]?.count || 0;

//     return {
//       data,
//       pagination: {
//         total,
//         page,
//         limit,
//         pages: Math.ceil(total / limit),
//       },
//     };
//   }

//   async findWithFilters(
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     filters: {
//       status?: string;
//       role?: string;
//       employmentType?: string;
//       search?: string;
//     },
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     const { pipeline, page, limit } = this.buildAggregationPipeline({
//       restaurantId,
//       branchId,
//       filters,
//       options,
//     });

//     const [result] = await StaffProfileModel.aggregate(pipeline);

//     const data = result?.data || [];
//     const total = result?.total?.[0]?.count || 0;

//     return {
//       data,
//       pagination: {
//         total,
//         page,
//         limit,
//         pages: Math.ceil(total / limit),
//       },
//     };
//   }

//   async update(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     updateData: Partial<IStaffProfile>,
//     updatedBy: string | Types.ObjectId,
//   ): Promise<IStaffProfile | null> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(staffId),
//     });

//     return StaffProfileModel.findOneAndUpdate(
//       filter,
//       {
//         ...updateData,
//         updatedBy: new Types.ObjectId(updatedBy),
//         updatedAt: new Date(),
//       },
//       { new: true, runValidators: true },
//     ).populate(this.getPopulateStrategy());
//   }

//   async delete(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId: string | Types.ObjectId,
//     softDelete: boolean = true,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(staffId),
//     });

//     if (softDelete) {
//       const result = await StaffProfileModel.findOneAndUpdate(
//         filter,
//         { status: 'terminated', exitDate: new Date() },
//         { new: true },
//       );
//       return !!result;
//     }

//     const result = await StaffProfileModel.deleteOne(filter);
//     return result.deletedCount > 0;
//   }

//   async countByStatus(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<Record<string, number>> {
//     const filter = this.buildBaseFilter(restaurantId, branchId);

//     const counts = await StaffProfileModel.aggregate([
//       { $match: filter },
//       {
//         $group: {
//           _id: '$status',
//           count: { $sum: 1 },
//         },
//       },
//     ]);

//     const result: Record<string, number> = {
//       active: 0,
//       on_leave: 0,
//       suspended: 0,
//       terminated: 0,
//       resigned: 0,
//     };

//     counts.forEach((item) => {
//       result[item._id] = item.count;
//     });

//     return result;
//   }

//   async findByRole(
//     role: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     return this.findWithFilters(restaurantId, branchId as any, { role }, options);
//   }

//   async findByType(
//     role: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     return this.findByRole(role, restaurantId, branchId, options);
//   }

//   async exists(
//     staffId: string | Types.ObjectId,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<boolean> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       _id: new Types.ObjectId(staffId),
//     });

//     return (await StaffProfileModel.countDocuments(filter)) > 0;
//   }

//   async getActiveCount(
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//   ): Promise<number> {
//     const filter = this.buildBaseFilter(restaurantId, branchId, {
//       status: 'active',
//     });

//     return StaffProfileModel.countDocuments(filter);
//   }

//   async search(
//     query: string,
//     restaurantId: string | Types.ObjectId,
//     branchId?: string | Types.ObjectId,
//     options?: PaginationOptions,
//   ): Promise<PaginatedResult<IStaffProfile>> {
//     return this.findWithFilters(restaurantId, branchId as any, { search: query }, options);
//   }
// }

// export default new StaffRepository();


import { Types, FilterQuery, ClientSession } from 'mongoose';
import StaffProfileModel, { IStaffProfile } from './staff.model';
import UserModel from '../../models/User';

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export class StaffRepository {
  private buildBaseFilter(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    additionalFilters?: Record<string, any>,
  ): FilterQuery<IStaffProfile> {
    const filter: FilterQuery<IStaffProfile> = {
      restaurantId: new Types.ObjectId(restaurantId),
      ...(additionalFilters || {}),
    };

    if (branchId) {
      filter.branchId = new Types.ObjectId(branchId);
    }

    return filter;
  }

  private getPopulateStrategy() {
    return [
      {
        path: 'userId',
        select: 'name email phone avatar status role branchId restaurantId managerScope',
      },
      { path: 'createdBy', select: 'name email' },
      { path: 'updatedBy', select: 'name email' },
    ];
  }

  private userCollectionName(): string {
    return UserModel.collection.name;
  }

  private resolveSortField(sortBy?: string): string {
    if (!sortBy) return 'createdAt';
    if (sortBy === 'name') return 'userId.name';
    if (sortBy === 'email') return 'userId.email';
    return sortBy;
  }

  private buildSearchMatch(search?: string): Record<string, any> {
    if (!search) return {};

    return {
      $or: [
        { employeeCode: { $regex: search, $options: 'i' } },
        { cnic: { $regex: search, $options: 'i' } },
        { 'userId.name': { $regex: search, $options: 'i' } },
        { 'userId.email': { $regex: search, $options: 'i' } },
        { 'userId.phone': { $regex: search, $options: 'i' } },
      ],
    };
  }

  private buildAggregationPipeline(params: {
    restaurantId: string | Types.ObjectId;
    branchId?: string | Types.ObjectId;
    filters?: {
      status?: string;
      role?: string;
      employmentType?: string;
      search?: string;
    };
    options?: PaginationOptions;
  }) {
    const { restaurantId, branchId, filters, options } = params;
    const page = options?.page || 1;
    const limit = options?.limit || 20;
    const sortBy = this.resolveSortField(options?.sortBy);
    const sortOrder = options?.sortOrder === 'asc' ? 1 : -1;
    const now = new Date();

    const baseMatch: Record<string, any> = {
      restaurantId: new Types.ObjectId(restaurantId),
    };

    if (branchId) {
      baseMatch.branchId = new Types.ObjectId(branchId);
    }

    if (filters?.status) baseMatch.status = filters.status;
    if (filters?.employmentType) baseMatch.employmentType = filters.employmentType;

    const pipeline: any[] = [
      { $match: baseMatch },
      {
        $lookup: {
          from: this.userCollectionName(),
          let: { uid: '$userId' },
          pipeline: [
            { $match: { $expr: { $eq: ['$_id', '$$uid'] } } },
            {
              $project: {
                name: 1,
                email: 1,
                phone: 1,
                avatar: 1,
                status: 1,
                role: 1,
                branchId: 1,
                restaurantId: 1,
                managerScope: 1,
              },
            },
          ],
          as: 'userId',
        },
      },
      {
        $unwind: {
          path: '$userId',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'shiftassignments',
          let: { staffId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$staffProfileId', '$$staffId'] },
                    { $eq: ['$isActive', true] },
                    { $lte: ['$effectiveFrom', now] },
                    {
                      $or: [
                        { $eq: ['$effectiveTo', null] },
                        { $gte: ['$effectiveTo', now] },
                      ],
                    },
                  ],
                },
              },
            },
            {
              $lookup: {
                from: 'shifts',
                localField: 'shiftId',
                foreignField: '_id',
                as: 'shift',
              },
            },
            {
              $unwind: {
                path: '$shift',
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $project: {
                _id: 1,
                assignmentId: '$_id',
                shift: {
                  _id: '$shift._id',
                  name: '$shift.name',
                  startTime: '$shift.startTime',
                  endTime: '$shift.endTime',
                  shiftType: '$shift.shiftType',
                  breakMinutes: '$shift.breakMinutes',
                  lateGraceMinutes: '$shift.lateGraceMinutes',
                  overtimeAllowedAfterMinutes: '$shift.overtimeAllowedAfterMinutes',
                },
              },
            },
            { $limit: 1 },
          ],
          as: 'currentShift',
        },
      },
      {
        $unwind: {
          path: '$currentShift',
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    if (filters?.role) {
      pipeline.push({ $match: { 'userId.role': filters.role } });
    }

    if (filters?.search) {
      pipeline.push({ $match: this.buildSearchMatch(filters.search) });
    }

    pipeline.push(
      { $sort: { [sortBy]: sortOrder } },
      {
        $facet: {
          data: [{ $skip: (page - 1) * limit }, { $limit: limit }],
          total: [{ $count: 'count' }],
        },
      },
    );

    return { pipeline, page, limit };
  }

  async create(
    data: Partial<IStaffProfile> & {
      restaurantId: string | Types.ObjectId;
      branchId: string | Types.ObjectId;
    },
    createdBy: string | Types.ObjectId,
    session?: ClientSession,
  ): Promise<IStaffProfile> {
    const [staff] = await StaffProfileModel.create(
      [
        {
          ...data,
          restaurantId: new Types.ObjectId(data.restaurantId),
          branchId: new Types.ObjectId(data.branchId),
          createdBy: new Types.ObjectId(createdBy),
        },
      ],
      session ? { session } : undefined,
    );

    const createdStaff = await this.findByIdInBranch(
      staff._id.toString(),
      data.restaurantId,
      data.branchId,
      session,
    );

    if (!createdStaff) {
      throw new Error('Failed to create staff profile');
    }

    return createdStaff;
  }

  async findByIdInBranch(
    staffId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    session?: ClientSession,
  ): Promise<IStaffProfile | null> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(staffId),
    });

    const query = StaffProfileModel.findOne(filter).populate(this.getPopulateStrategy());
    if (session) query.session(session);
    return query;
  }

  async findAll(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
    filters?: any,
  ): Promise<PaginatedResult<IStaffProfile>> {
    const { pipeline, page, limit } = this.buildAggregationPipeline({
      restaurantId,
      branchId,
      options,
      filters,
    });

    const [result] = await StaffProfileModel.aggregate(pipeline);

    const data = result?.data || [];
    const total = result?.total?.[0]?.count || 0;

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findWithFilters(
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    filters: {
      status?: string;
      role?: string;
      employmentType?: string;
      search?: string;
    },
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IStaffProfile>> {
    const { pipeline, page, limit } = this.buildAggregationPipeline({
      restaurantId,
      branchId,
      filters,
      options,
    });

    const [result] = await StaffProfileModel.aggregate(pipeline);

    const data = result?.data || [];
    const total = result?.total?.[0]?.count || 0;

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async update(
    staffId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    updateData: Partial<IStaffProfile>,
    updatedBy: string | Types.ObjectId,
  ): Promise<IStaffProfile | null> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(staffId),
    });

    return StaffProfileModel.findOneAndUpdate(
      filter,
      {
        ...updateData,
        updatedBy: new Types.ObjectId(updatedBy),
        updatedAt: new Date(),
      },
      { new: true, runValidators: true },
    ).populate(this.getPopulateStrategy());
  }

  async delete(
    staffId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId: string | Types.ObjectId,
    softDelete: boolean = true,
  ): Promise<boolean> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(staffId),
    });

    if (softDelete) {
      const result = await StaffProfileModel.findOneAndUpdate(
        filter,
        { status: 'terminated', exitDate: new Date() },
        { new: true },
      );
      return !!result;
    }

    const result = await StaffProfileModel.deleteOne(filter);
    return result.deletedCount > 0;
  }

  async countByStatus(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ): Promise<Record<string, number>> {
    const filter = this.buildBaseFilter(restaurantId, branchId);

    const counts = await StaffProfileModel.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const result: Record<string, number> = {
      active: 0,
      on_leave: 0,
      suspended: 0,
      terminated: 0,
      resigned: 0,
    };

    counts.forEach((item) => {
      result[item._id] = item.count;
    });

    return result;
  }

  async findByRole(
    role: string,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IStaffProfile>> {
    return this.findWithFilters(restaurantId, branchId as any, { role }, options);
  }

  async findByType(
    role: string,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IStaffProfile>> {
    return this.findByRole(role, restaurantId, branchId, options);
  }

  async exists(
    staffId: string | Types.ObjectId,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ): Promise<boolean> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      _id: new Types.ObjectId(staffId),
    });

    return (await StaffProfileModel.countDocuments(filter)) > 0;
  }

  async getActiveCount(
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
  ): Promise<number> {
    const filter = this.buildBaseFilter(restaurantId, branchId, {
      status: 'active',
    });

    return StaffProfileModel.countDocuments(filter);
  }

  async search(
    query: string,
    restaurantId: string | Types.ObjectId,
    branchId?: string | Types.ObjectId,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<IStaffProfile>> {
    return this.findWithFilters(restaurantId, branchId as any, { search: query }, options);
  }
}

export default new StaffRepository();