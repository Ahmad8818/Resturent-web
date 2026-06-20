import { Types, FilterQuery } from 'mongoose';
import {
    SalaryProfileModel,
    SalaryPaymentModel,
    AdvancePaymentModel,
    StaffDueModel,
    ISalaryProfile,
    ISalaryPayment,
    IAdvancePayment,
    IStaffDue,
} from './payroll.model';
import AppError from '../../utils/AppError';

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PAYROLL REPOSITORY - Data Access Layer
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Manages all payroll data access with built-in branch safety.
 * 
 * SECURITY:
 * - ALL queries include restaurantId + branchId filters
 * - Cannot access payroll data from other branches
 * - Cannot be bypassed by passing custom IDs
 */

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

export class PayrollRepository {
    private buildBaseFilter(
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        additionalFilters?: Record<string, any>
    ): Record<string, any> {
        return {
            restaurantId: new Types.ObjectId(restaurantId),
            branchId: new Types.ObjectId(branchId),
            ...additionalFilters,
        };
    }

    // ─── SALARY PROFILE ────────────────────────────────────────────────────────

    /**
     * Create salary profile
     */
    async createSalaryProfile(
        data: Partial<ISalaryProfile> & {
            restaurantId: string | Types.ObjectId;
            branchId: string | Types.ObjectId;
        }
    ): Promise<ISalaryProfile> {
        const profileData = {
            ...data,
            restaurantId: new Types.ObjectId(data.restaurantId),
            branchId: new Types.ObjectId(data.branchId),
        };

        const profile = await SalaryProfileModel.create(profileData);
        return profile.populate('staffProfileId userId createdBy updatedBy') as Promise<ISalaryProfile>;
    }

    /**
     * Find salary profile by staff ID
     */
    async findByStaffId(
        staffProfileId: string | Types.ObjectId,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId
    ): Promise<ISalaryProfile | null> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            staffProfileId: new Types.ObjectId(staffProfileId),
        });

        return SalaryProfileModel.findOne(filter).populate('staffProfileId userId createdBy updatedBy');
    }

    /**
     * List salary profiles
     */
    async listSalaryProfiles(
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        options: PaginationOptions = {}
    ): Promise<PaginatedResult<ISalaryProfile>> {
        const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = options;
        const skip = (page - 1) * limit;

        const filter = this.buildBaseFilter(restaurantId, branchId, { isActive: true });

        const [profiles, total] = await Promise.all([
            SalaryProfileModel.find(filter)
                .populate('staffProfileId userId createdBy updatedBy')
                .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
                .skip(skip)
                .limit(limit),
            SalaryProfileModel.countDocuments(filter),
        ]);

        return {
            data: profiles,
            pagination: { total, page, limit, pages: Math.ceil(total / limit) },
        };
    }

    /**
     * Update salary profile
     */
    async updateSalaryProfile(
        staffProfileId: string | Types.ObjectId,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        updateData: Partial<ISalaryProfile>
    ): Promise<ISalaryProfile | null> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            staffProfileId: new Types.ObjectId(staffProfileId),
        });

        return SalaryProfileModel.findOneAndUpdate(filter, updateData, {
            new: true,
            runValidators: true,
        }).populate('staffProfileId userId createdBy updatedBy');
    }

    // ─── SALARY PAYMENT ────────────────────────────────────────────────────────

    /**
     * Create salary payment
     */
    async createPayment(
        data: Partial<ISalaryPayment> & {
            restaurantId: string | Types.ObjectId;
            branchId: string | Types.ObjectId;
        }
    ): Promise<ISalaryPayment> {
        const paymentData = {
            ...data,
            restaurantId: new Types.ObjectId(data.restaurantId),
            branchId: new Types.ObjectId(data.branchId),
        };

        const payment = await SalaryPaymentModel.create(paymentData);
        return payment.populate('staffProfileId userId processedBy') as Promise<ISalaryPayment>;
    }

    /**
     * Find payment by ID
     */
    async findPaymentById(
        paymentId: string | Types.ObjectId,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId
    ): Promise<ISalaryPayment | null> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            _id: new Types.ObjectId(paymentId),
        });

        return SalaryPaymentModel.findOne(filter).populate('staffProfileId userId processedBy');
    }

    /**
     * Find payment by staff and period
     */
    async findByStaffAndPeriod(
        staffProfileId: string | Types.ObjectId,
        period: string,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId
    ): Promise<ISalaryPayment | null> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            staffProfileId: new Types.ObjectId(staffProfileId),
            period,
        });

        return SalaryPaymentModel.findOne(filter).populate('staffProfileId userId processedBy');
    }

    /**
     * List payments with pagination
     */
    async listPayments(
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        options: PaginationOptions = {}
    ): Promise<PaginatedResult<ISalaryPayment>> {
        const { page = 1, limit = 20, sortBy = 'period', sortOrder = 'desc' } = options;
        const skip = (page - 1) * limit;

        const filter = this.buildBaseFilter(restaurantId, branchId);

        const [payments, total] = await Promise.all([
            SalaryPaymentModel.find(filter)
                .populate('staffProfileId userId processedBy')
                .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
                .skip(skip)
                .limit(limit),
            SalaryPaymentModel.countDocuments(filter),
        ]);

        return {
            data: payments,
            pagination: { total, page, limit, pages: Math.ceil(total / limit) },
        };
    }

    /**
     * Get payments by status
     */
    async findByStatus(
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        status: string
    ): Promise<ISalaryPayment[]> {
        const filter = this.buildBaseFilter(restaurantId, branchId, { status });

        return SalaryPaymentModel.find(filter)
            .populate('staffProfileId userId processedBy')
            .sort({ period: -1 });
    }

    /**
     * Update payment
     */
    async updatePayment(
        paymentId: string | Types.ObjectId,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        updateData: Partial<ISalaryPayment>
    ): Promise<ISalaryPayment | null> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            _id: new Types.ObjectId(paymentId),
        });

        return SalaryPaymentModel.findOneAndUpdate(filter, updateData, {
            new: true,
            runValidators: true,
        }).populate('staffProfileId userId processedBy');
    }

    // ─── ADVANCE PAYMENT ───────────────────────────────────────────────────────

    /**
     * Create advance request
     */
    async createAdvance(
        data: Partial<IAdvancePayment> & {
            restaurantId: string | Types.ObjectId;
            branchId: string | Types.ObjectId;
        }
    ): Promise<IAdvancePayment> {
        const advanceData = {
            ...data,
            restaurantId: new Types.ObjectId(data.restaurantId),
            branchId: new Types.ObjectId(data.branchId),
        };

        const advance = await AdvancePaymentModel.create(advanceData);
        return advance.populate('staffProfileId userId reviewedBy') as Promise<IAdvancePayment>;
    }

    /**
     * Find advance by ID
     */
    async findAdvanceById(
        advanceId: string | Types.ObjectId,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId
    ): Promise<IAdvancePayment | null> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            _id: new Types.ObjectId(advanceId),
        });

        return AdvancePaymentModel.findOne(filter).populate('staffProfileId userId reviewedBy');
    }

    /**
     * List advance requests with pagination
     */
    async listAdvances(
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        options: PaginationOptions = {}
    ): Promise<PaginatedResult<IAdvancePayment>> {
        const { page = 1, limit = 20, sortBy = 'requestDate', sortOrder = 'desc' } = options;
        const skip = (page - 1) * limit;

        const filter = this.buildBaseFilter(restaurantId, branchId);

        const [advances, total] = await Promise.all([
            AdvancePaymentModel.find(filter)
                .populate('staffProfileId userId reviewedBy')
                .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
                .skip(skip)
                .limit(limit),
            AdvancePaymentModel.countDocuments(filter),
        ]);

        return {
            data: advances,
            pagination: { total, page, limit, pages: Math.ceil(total / limit) },
        };
    }

    /**
     * Get pending advance requests
     */
    async findPendingAdvances(
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId
    ): Promise<IAdvancePayment[]> {
        const filter = this.buildBaseFilter(restaurantId, branchId, { status: 'pending' });

        return AdvancePaymentModel.find(filter)
            .populate('staffProfileId userId')
            .sort({ requestDate: -1 });
    }

    /**
     * Update advance request
     */
    async updateAdvance(
        advanceId: string | Types.ObjectId,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        updateData: Partial<IAdvancePayment>
    ): Promise<IAdvancePayment | null> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            _id: new Types.ObjectId(advanceId),
        });

        return AdvancePaymentModel.findOneAndUpdate(filter, updateData, {
            new: true,
            runValidators: true,
        }).populate('staffProfileId userId reviewedBy');
    }

    // ─── STAFF DUE ─────────────────────────────────────────────────────────────

    /**
     * Create staff due
     */
    async createDue(
        data: Partial<IStaffDue> & {
            restaurantId: string | Types.ObjectId;
            branchId: string | Types.ObjectId;
        }
    ): Promise<IStaffDue> {
        const dueData = {
            ...data,
            restaurantId: new Types.ObjectId(data.restaurantId),
            branchId: new Types.ObjectId(data.branchId),
        };

        const due = await StaffDueModel.create(dueData);
        return due.populate('staffProfileId userId createdBy') as Promise<IStaffDue>;
    }

    /**
     * Find due by ID
     */
    async findDueById(
        dueId: string | Types.ObjectId,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId
    ): Promise<IStaffDue | null> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            _id: new Types.ObjectId(dueId),
        });

        return StaffDueModel.findOne(filter).populate('staffProfileId userId createdBy');
    }

    /**
     * List staff dues with pagination
     */
    async listDues(
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        options: PaginationOptions = {}
    ): Promise<PaginatedResult<IStaffDue>> {
        const { page = 1, limit = 20, sortBy = 'incurredDate', sortOrder = 'desc' } = options;
        const skip = (page - 1) * limit;

        const filter = this.buildBaseFilter(restaurantId, branchId);

        const [dues, total] = await Promise.all([
            StaffDueModel.find(filter)
                .populate('staffProfileId userId createdBy')
                .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
                .skip(skip)
                .limit(limit),
            StaffDueModel.countDocuments(filter),
        ]);

        return {
            data: dues,
            pagination: { total, page, limit, pages: Math.ceil(total / limit) },
        };
    }

    /**
     * Get outstanding dues for staff
     */
    async getStaffOutstandingDues(
        staffProfileId: string | Types.ObjectId,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId
    ): Promise<IStaffDue[]> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            staffProfileId: new Types.ObjectId(staffProfileId),
            status: { $in: ['unpaid', 'partial'] },
        });

        return StaffDueModel.find(filter)
            .populate('staffProfileId userId createdBy')
            .sort({ incurredDate: -1 });
    }

    /**
     * Update due
     */
    async updateDue(
        dueId: string | Types.ObjectId,
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        updateData: Partial<IStaffDue>
    ): Promise<IStaffDue | null> {
        const filter = this.buildBaseFilter(restaurantId, branchId, {
            _id: new Types.ObjectId(dueId),
        });

        return StaffDueModel.findOneAndUpdate(filter, updateData, {
            new: true,
            runValidators: true,
        }).populate('staffProfileId userId createdBy');
    }

    /**
     * Get payroll summary for period
     */
    async getPayrollSummary(
        restaurantId: string | Types.ObjectId,
        branchId: string | Types.ObjectId,
        period: string
    ): Promise<{ totalPayable: number; paidCount: number; pendingCount: number }> {
        const filter = this.buildBaseFilter(restaurantId, branchId, { period });

        const payments = await SalaryPaymentModel.find(filter);

        const totalPayable = payments.reduce((sum, p) => sum + p.netPayable, 0);
        const paidCount = payments.filter((p) => p.status === 'paid').length;
        const pendingCount = payments.filter((p) => p.status === 'pending').length;

        return { totalPayable, paidCount, pendingCount };
    }
}

export default new PayrollRepository();
