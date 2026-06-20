/**
 * Migration Script: Backfill restaurantId for Orders
 * 
 * Purpose: Add restaurantId to all existing orders that lack it
 * 
 * Logic:
 * 1. Find all orders without restaurantId
 * 2. For each order, lookup the branch by branchId
 * 3. Set order.restaurantId = branch.restaurantId
 * 4. Save the order
 * 
 * Run this script after deploying the restaurantId field to the Order model.
 * 
 * Command: npx ts-node src/scripts/backfill_order_restaurantid.ts
 */

import mongoose from 'mongoose';
import OrderModel from '../modules/order/order.model';
import BranchModel from '../models/Branch';

const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            throw new Error('MONGODB_URI is not defined in environment variables');
        }
        await mongoose.connect(uri);
        console.log('[Backfill] Connected to MongoDB');
    } catch (error) {
        console.error('[Backfill] MongoDB connection error:', error);
        process.exit(1);
    }
};

const backfillOrderRestaurantIds = async () => {
    try {
        console.log('[Backfill] Starting backfill process...');

        // Find all orders without restaurantId
        const ordersWithoutRestaurant = await OrderModel.find({
            $or: [
                { restaurantId: { $exists: false } },
                { restaurantId: null }
            ]
        });

        console.log(`[Backfill] Found ${ordersWithoutRestaurant.length} orders without restaurantId`);

        if (ordersWithoutRestaurant.length === 0) {
            console.log('[Backfill] No orders need backfill. Exiting.');
            return;
        }

        let successCount = 0;
        let errorCount = 0;
        const errors: Array<{ orderId: string; error: string }> = [];

        for (const order of ordersWithoutRestaurant) {
            try {
                // Find the branch to get the restaurantId
                const branch = await BranchModel.findById(order.branchId);

                if (!branch) {
                    errorCount++;
                    errors.push({
                        orderId: order._id.toString(),
                        error: `Branch ${order.branchId.toString()} not found`
                    });
                    continue;
                }

                // Update the order with restaurantId
                order.restaurantId = branch.restaurantId;
                await order.save();

                successCount++;
                console.log(`[Backfill] ✓ Order ${order.orderCode} updated`);
            } catch (err) {
                errorCount++;
                const errorMsg = err instanceof Error ? err.message : String(err);
                errors.push({
                    orderId: order._id.toString(),
                    error: errorMsg
                });
                console.error(`[Backfill] ✗ Error updating order ${order._id.toString()}: ${errorMsg}`);
            }
        }

        console.log('\n[Backfill] Summary:');
        console.log(`  ✓ Successfully updated: ${successCount}`);
        console.log(`  ✗ Failed to update: ${errorCount}`);

        if (errors.length > 0) {
            console.log('\n[Backfill] Errors:');
            errors.forEach(err => {
                console.log(`  - Order ${err.orderId}: ${err.error}`);
            });
        }

        console.log('[Backfill] Backfill process completed');
    } catch (error) {
        console.error('[Backfill] Fatal error during backfill:', error);
        process.exit(1);
    }
};

const main = async () => {
    await connectDB();
    await backfillOrderRestaurantIds();
    await mongoose.connection.close();
    console.log('[Backfill] Disconnected from MongoDB');
};

main().catch(error => {
    console.error('[Backfill] Unhandled error:', error);
    process.exit(1);
});
