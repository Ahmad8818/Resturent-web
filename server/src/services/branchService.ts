// import BranchModel from '../models/Branch';
// import AppError from '../utils/AppError';

// export class BranchService {
//     static async getAllBranches() {
//         return await BranchModel.find({ isActive: true }).sort({ name: 1 });
//     }

//     static async getBranchById(id: string) {
//         const branch = await BranchModel.findById(id);
//         if (!branch) throw new AppError('Branch not found.', 404);
//         return branch;
//     }

//     static async createBranch(body: any) {
//         // Check if branch already exists
//         if (body.name) {
//             const existingBranch = await BranchModel.findOne({ name: body.name });
//             if (existingBranch) {
//                 throw new AppError(`Branch "${body.name}" already exists.`, 400);
//             }
//         }

//         const branch = await BranchModel.create({
//             name: body.name,
//             description: body.description,
//             location: body.location,
//             contact: body.contact,
//             totalCapacity: body.totalCapacity,
//             maxBookingDuration: body.maxBookingDuration || 120,
//             minBookingDuration: body.minBookingDuration || 60,
//             bufferTime: body.bufferTime || 15,
//             operatingHours: body.operatingHours,
//         });

//         return branch;
//     }

//     static async updateBranch(id: string, body: any) {
//         const branch = await BranchModel.findByIdAndUpdate(id, body, {
//             new: true,
//             runValidators: true,
//         });
//         if (!branch) throw new AppError('Branch not found.', 404);
//         return branch;
//     }

//     static async deleteBranch(id: string) {
//         const branch = await BranchModel.findByIdAndDelete(id);
//         if (!branch) throw new AppError('Branch not found.', 404);
//         return null;
//     }

//     static async getBranchTables(id: string) {
//         // Lazy loading to avoid circular dependencies issues between domain initializations
//         const TableModel = require('../models/Table').default;

//         const branch = await BranchModel.findById(id);
//         if (!branch) throw new AppError('Branch not found.', 404);

//         const tables = await TableModel.find({ branchId: id, isActive: true }).sort({ tableNumber: 1 });
//         return tables;
//     }
// }

// note:test code 

import BranchModel from '../models/Branch';
import AppError from '../utils/AppError';

export class BranchService {
    static async getAllBranches(restaurantId: string) {
        return await BranchModel.find({ restaurantId, isActive: true }).sort({ name: 1 });
    }

    static async getBranchById(id: string, restaurantId: string) {
        const branch = await BranchModel.findOne({ _id: id, restaurantId });
        if (!branch) throw new AppError('Branch not found.', 404);
        return branch;
    }

    static async createBranch(body: any) {
        const { restaurantId, name } = body;
        
        if (!restaurantId) throw new AppError('Restaurant ID is required.', 400);
        
        if (name) {
            const existingBranch = await BranchModel.findOne({ restaurantId, name });
            if (existingBranch) {
                throw new AppError(`Branch "${name}" already exists in this restaurant.`, 400);
            }
        }

        const branch = await BranchModel.create({
            restaurantId,
            name: body.name,
            description: body.description,
            location: body.location,
            contact: body.contact,
            totalCapacity: body.totalCapacity,
            maxBookingDuration: body.maxBookingDuration || 120,
            minBookingDuration: body.minBookingDuration || 60,
            bufferTime: body.bufferTime || 15,
            operatingHours: body.operatingHours,
            reservationSettings: {
                enabled: body.reservationSettings?.enabled ?? true,
                slotInterval: body.reservationSettings?.slotInterval ?? 30,
                maxAdvanceDays: body.reservationSettings?.maxAdvanceDays ?? 30,
                reservationStartOffset: body.reservationSettings?.reservationStartOffset ?? 0,
                reservationEndOffset: body.reservationSettings?.reservationEndOffset ?? 60,
                minGuestsPerReservation: body.reservationSettings?.minGuestsPerReservation ?? 1,
                maxGuestsPerReservation: body.reservationSettings?.maxGuestsPerReservation ?? 12,
            },
        });

        return branch;
    }

    static async updateBranch(id: string, body: any, restaurantId: string) {
        const existing = await BranchModel.findOne({ _id: id, restaurantId });
        if (!existing) throw new AppError('Branch not found.', 404);

        const updatePayload: any = {
            ...body,
        };

        // Prevent changing restaurantId after creation
        delete updatePayload.restaurantId;

        if (body.reservationSettings) {
            updatePayload.reservationSettings = {
                enabled: body.reservationSettings.enabled ?? existing.reservationSettings?.enabled ?? true,
                slotInterval: body.reservationSettings.slotInterval ?? existing.reservationSettings?.slotInterval ?? 30,
                maxAdvanceDays: body.reservationSettings.maxAdvanceDays ?? existing.reservationSettings?.maxAdvanceDays ?? 30,
                reservationStartOffset:
                    body.reservationSettings.reservationStartOffset ??
                    existing.reservationSettings?.reservationStartOffset ??
                    0,
                reservationEndOffset:
                    body.reservationSettings.reservationEndOffset ??
                    existing.reservationSettings?.reservationEndOffset ??
                    60,
                minGuestsPerReservation:
                    body.reservationSettings.minGuestsPerReservation ??
                    existing.reservationSettings?.minGuestsPerReservation ??
                    1,
                maxGuestsPerReservation:
                    body.reservationSettings.maxGuestsPerReservation ??
                    existing.reservationSettings?.maxGuestsPerReservation ??
                    12,
            };
        }

        const branch = await BranchModel.findByIdAndUpdate(id, updatePayload, {
            new: true,
            runValidators: true,
        });

        if (!branch) throw new AppError('Branch not found.', 404);
        return branch;
    }

    static async deleteBranch(id: string, restaurantId: string) {
        const branch = await BranchModel.findOneAndDelete({ _id: id, restaurantId });
        if (!branch) throw new AppError('Branch not found.', 404);
        return null;
    }

    static async getBranchTables(id: string) {
        const TableModel = require('../models/Table').default;

        const branch = await BranchModel.findById(id);
        if (!branch) throw new AppError('Branch not found.', 404);

        const tables = await TableModel.find({ branchId: id, isActive: true }).sort({ tableNumber: 1 });
        return tables;
    }
}