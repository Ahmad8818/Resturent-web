import RestaurantModel from '../models/Restaurant';
import BranchModel from '../models/Branch';
import AppError from '../utils/AppError';
import UserModel from '../models/User';
import { deleteImage } from './cloudinaryService';

export class RestaurantService {

    // CREATE RESTAURANT
    static async createRestaurant(data: any) {
        const { name, slug, description, location } = data;

        // Check if restaurant already exists by name or slug
        const exists = await RestaurantModel.findOne({
            $or: [{ name }, { slug }]
        });

        if (exists) {
            throw new AppError('Restaurant already exists', 400);
        }

        // Generate slug from name if not provided
        const finalSlug = slug || name.toLowerCase().replace(/\s+/g, '-');

        const restaurant = await RestaurantModel.create({
            name,
            slug: finalSlug,
            description,
            location,
            subscription: {
                plan: 'free',
                status: 'active',
            },
            isActive: true
        });

        return restaurant;
    }

    // GET ALL RESTAURANTS
    static async getRestaurants() {
        return await RestaurantModel.find({ isActive: true })
            .select('-owner')
            .sort({ createdAt: -1 });
    }

    // GET SINGLE RESTAURANT
    static async getRestaurant(id: string) {
        const restaurant = await RestaurantModel.findById(id);

        if (!restaurant) {
            throw new AppError('Restaurant not found', 404);
        }

        return restaurant;
    }

    // UPDATE RESTAURANT
    static async updateRestaurant(id: string, data: any, user: any) {
        // Only admin can update restaurants
        if (user.role !== 'admin') {
            throw new AppError('Only admins can update restaurants', 403);
        }

        const restaurant = await RestaurantModel.findById(id);
        if (!restaurant) {
            throw new AppError('Restaurant not found', 404);
        }

        // Don't allow updating subscription through this endpoint
        const updateData = { ...data };
        delete updateData.subscription;
        delete updateData.owner;

        if (updateData.logo && restaurant.logo?.public_id && restaurant.logo.public_id !== updateData.logo.public_id) {
            await deleteImage(restaurant.logo.public_id);
        }

        const updatedRestaurant = await RestaurantModel.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        return updatedRestaurant;
    }

    // DELETE RESTAURANT
    static async deleteRestaurant(id: string) {
        // First check if restaurant has branches
        const branchCount = await BranchModel.countDocuments({ restaurantId: id });
        
        if (branchCount > 0) {
            throw new AppError(
                `Cannot delete restaurant with ${branchCount} branch(es). Please delete branches first.`,
                400
            );
        }

        const restaurant = await RestaurantModel.findById(id);
        if (!restaurant) {
            throw new AppError('Restaurant not found', 404);
        }

        if (restaurant.logo?.public_id) {
            await deleteImage(restaurant.logo.public_id);
        }

        await RestaurantModel.findByIdAndDelete(id);

        return null;
    }

    // GET RESTAURANT DASHBOARD DATA
    static async getDashboard(restaurantId: string) {
        const [
            totalBranches,
            activeRestaurant
        ] = await Promise.all([
            BranchModel.countDocuments({ restaurantId, isActive: true }),
            RestaurantModel.findById(restaurantId)
        ]);

        return {
            restaurant: activeRestaurant,
            totalBranches
        };
    }

}