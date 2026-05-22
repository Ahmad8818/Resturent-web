import mongoose, { Types } from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

import InventoryItemModel from './modules/inventory/inventory.model';
import MenuItemModel from './modules/product/product.model';
import RecipeModel from './modules/recipe/recipe.model';
import OrderModel from './modules/order/order.model';
import { ProductService } from './modules/product/product.service';
import { AnalyticsService } from './modules/analytics/analytics.service';

const runVerification = async () => {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) throw new Error('MONGODB_URI not defined in .env');

        await mongoose.connect(uri);
        console.log('Connected to DB successfully.');

        const branchId = new Types.ObjectId();
        console.log(`Generated temporary branchId: ${branchId.toString()}`);

        // 1. Create temporary inventory item (Patty, cost Rs 60)
        const patty = await InventoryItemModel.create({
            name: 'Mock Patty',
            sku: `MOCK-PATTY-${Date.now()}`,
            unit: 'piece',
            quantity: 10,
            minThreshold: 2,
            costPerUnit: 60,
            branchId: branchId,
            isActive: true
        });
        console.log(`Created inventory item: ${patty.name} with cost ${patty.costPerUnit}`);

        // 2. Create temporary menu item (Burger, price Rs 150)
        const burgerCategory = new Types.ObjectId();
        const burger = await MenuItemModel.create({
            name: 'Mock Burger',
            description: 'Delicious mock burger',
            price: 150,
            category: burgerCategory,
            image: {
                url: 'https://example.com/burger.jpg',
                public_id: 'mock_burger'
            },
            branchId: branchId,
            isAvailable: true,
            maxAvailable: 10,
            costPrice: 0 // initially 0
        });
        console.log(`Created menu item: ${burger.name} with price ${burger.price}`);

        // 3. Create recipe: 1 Burger = 1 Patty
        const recipe = await RecipeModel.create({
            productId: burger._id,
            branchId: branchId,
            ingredients: [
                {
                    inventoryItemId: patty._id,
                    quantityRequired: 1,
                    isOptional: false
                }
            ]
        });
        console.log('Created recipe linking burger to patty.');

        // 4. Trigger recalculation of costPrice
        await ProductService.recalculateAvailabilityForProduct(burger._id.toString(), branchId.toString());

        // Check if costPrice updated to 60
        const updatedBurger = await MenuItemModel.findById(burger._id);
        console.log(`Recalculated Burger costPrice: ${updatedBurger?.costPrice}`);
        if (!updatedBurger || updatedBurger.costPrice !== 60) {
            throw new Error(`Expected costPrice to be 60, got ${updatedBurger?.costPrice}`);
        }
        console.log('✅ Phase 1 Product Cost recalculation verified successfully.');

        // 5. Create a completed order with 2 Burgers (total Rs 300)
        const order = await OrderModel.create({
            orderCode: `MOCK-ORD-${Date.now()}`,
            branchId: branchId,
            orderType: 'dinein',
            items: [
                {
                    menuItem: burger._id,
                    name: burger.name,
                    image: burger.image.url,
                    quantity: 2,
                    price: burger.price
                }
            ],
            subTotal: 300,
            tax: 0,
            deliveryFee: 0,
            totalAmount: 300,
            paymentMethod: 'COD',
            paymentStatus: 'paid',
            isPaid: true,
            orderStatus: 'COMPLETED',
            priority: 'normal',
            deliveryAddress: {
                street: '123 Mock St',
                city: 'Mocktown',
                state: 'Mockstate',
                zipCode: '12345'
            }
        });
        console.log('Created completed order for 2 Burgers.');

        // 6. Test Analytics Overview
        const stats = await AnalyticsService.getOverviewStats(branchId.toString());
        console.log('Overview stats:', stats);

        if (stats.totalRevenue !== 300) {
            throw new Error(`Expected totalRevenue to be 300, got ${stats.totalRevenue}`);
        }
        if (stats.totalCost !== 120) {
            throw new Error(`Expected totalCost to be 120, got ${stats.totalCost}`);
        }
        if (stats.totalProfit !== 180) {
            throw new Error(`Expected totalProfit to be 180, got ${stats.totalProfit}`);
        }
        if (stats.profitMargin !== 60) {
            throw new Error(`Expected profitMargin to be 60%, got ${stats.profitMargin}%`);
        }
        if (stats.totalOrders !== 1) {
            throw new Error(`Expected totalOrders to be 1, got ${stats.totalOrders}`);
        }
        console.log('✅ Phase 2 & 6 Analytics calculations and margin verified successfully.');

        // 7. Test Chart Data
        const chartData = await AnalyticsService.getChartData(branchId.toString());
        console.log('Chart data:', chartData);
        if (!Array.isArray(chartData) || chartData.length !== 7) {
            throw new Error(`Expected 7 days of chart data, got ${chartData.length}`);
        }
        const todayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
        const todayChart = chartData.find(c => c.name === todayName);
        if (!todayChart || todayChart.revenue !== 300 || todayChart.cost !== 120 || todayChart.profit !== 180) {
            throw new Error('Chart data for today is incorrect or missing.');
        }
        console.log('✅ Chart data successfully grouped and zero-padded.');

        // 8. Clean up mock data
        console.log('Cleaning up mock database records...');
        await OrderModel.findByIdAndDelete(order._id);
        await RecipeModel.findByIdAndDelete(recipe._id);
        await MenuItemModel.findByIdAndDelete(burger._id);
        await InventoryItemModel.findByIdAndDelete(patty._id);

        console.log('\n⭐⭐⭐ ALL TESTS PASSED SUCCESSFULLY ⭐⭐⭐\n');
        process.exit(0);
    } catch (err) {
        console.error('❌ Verification failed:', err);
        process.exit(1);
    }
};

runVerification();
