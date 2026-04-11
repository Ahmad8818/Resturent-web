import AppError from '../utils/AppError';
import { UserRepository } from '../repositories/user.repository';

const VALID_STATUSES = ['Active', 'Inactive', 'Suspended'] as const;
type UserStatus = (typeof VALID_STATUSES)[number];

export class UserService {

    static async getAllUsers() {
        return UserRepository.findAll();
    }

    static async getUser(id: string) {
        const user = await UserRepository.findById(id);
        if (!user) throw new AppError('User not found.', 404);
        return user;
    }

    static async updateUserStatus(id: string, status: string) {
        if (!(VALID_STATUSES as readonly string[]).includes(status)) {
            throw new AppError('Invalid status. Accepted: Active, Inactive, Suspended.', 400);
        }

        const user = await UserRepository.updateStatus(id, status as UserStatus);
        if (!user) throw new AppError('User not found.', 404);
        return user;
    }

    static async createStaff(data: any, creator: any) {
        const { name, email, password, role, branchId } = data;

        // 1. Policy: Admin can create anyone, Manager can only create staff for their branch
        let targetRole = role;
        let targetBranch = branchId;

        if (creator.role === 'manager') {
            if (!['kitchen', 'waiter', 'delivery'].includes(role)) {
                throw new AppError('Managers can only create operational staff (Kitchen, Waiter, Delivery).', 403);
            }
            // Force the staff member to the manager's branch
            targetBranch = creator.branchId;
        }

        // 2. Validate branch exists for non-admins (Admins MUST specify branch for staff)
        if (targetRole !== 'admin' && !targetBranch) {
             throw new AppError('Staff must be assigned to a branch.', 400);
        }

        // 3. Create user
        const user = await UserRepository.create({
            name,
            email,
            password,
            role: targetRole,
            branchId: targetBranch,
            verify_email: true, // Internal staff created by admins are pre-verified
            status: 'Active'
        });

        return user;
    }

    static async searchUsers(query: string) {
        return UserRepository.search(query);
    }
}
