import mongoose from 'mongoose';
import 'dotenv/config';
import connectDb from '../../config/connectDb';
import InventoryItemModel from '../inventory/inventory.model';
import RecipeModel from '../recipe/recipe.model';
import MenuItemModel from '../product/product.model';
import OrderModel from '../order/order.model';
import StockReservationModel from './stockReservation.model';
import { StockService } from './stock.service';
import { OrderOrchestrator } from '../order/order.orchestrator';

const testBranchId = new mongoose.Types.ObjectId();
const adminUserId = new mongoose.Types.ObjectId();

async function setupTestData() {
    console.log('\n[1/5] Setting up test inventory, recipe, and product...');
    
    // Clear any leftover data from prior interrupted runs
    await InventoryItemModel.deleteMany({ sku: 'TEST-BUN-999' });
    await MenuItemModel.deleteMany({ name: 'Verification Burger' });

    // 1. Create a test ingredient with exactly 2 available stock
    const ingredient = await InventoryItemModel.create({
        name: 'Verification Burger Bun',
        sku: 'TEST-BUN-999',
        quantity: 2,
        reservedQuantity: 0,
        availableQuantity: 2,
        unit: 'piece',
        branchId: testBranchId,
        minRequired: 1,
        createdBy: adminUserId,
    });

    // 2. Create a test MenuItem
    const product = await MenuItemModel.create({
        name: 'Verification Burger',
        description: 'A delicious burger for integration verification testing.',
        price: 9.99,
        category: new mongoose.Types.ObjectId(),
        image: {
            public_id: 'test_public_id_999',
            url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd'
        },
        isAvailable: true,
        maxAvailable: 2,
        branchId: testBranchId,
    });

    // 3. Create a recipe mapping 1 bun per burger
    const recipe = await RecipeModel.create({
        productId: product._id,
        ingredients: [
            {
                inventoryItemId: ingredient._id,
                quantityRequired: 1,
                isOptional: false,
            }
        ],
        branchId: testBranchId,
    });

    console.log(`Setup complete. Ingredient ID: ${ingredient._id}, Product ID: ${product._id}`);
    return { ingredientId: ingredient._id, productId: product._id };
}

async function runConcurrencyTest(productId: string) {
    console.log('\n[2/5] Triggering 10 parallel checkout requests (Stock Cap = 2)...');

    const checkoutData = {
        branchId: testBranchId.toString(),
        userId: adminUserId.toString(),
        orderType: 'online' as const,
        paymentMethod: 'STRIPE' as const,
        items: [
            {
                menuItemId: productId,
                quantity: 1,
            }
        ],
        deliveryAddress: {
            street: '123 Test St',
            city: 'Testville',
            phone: '1234567890'
        }
    };

    const promises = Array.from({ length: 10 }).map(async (_, idx) => {
        try {
            const OrderService = (await import('../order/order.service')).default;
            const paymentResponse = await OrderService.createBulletproofOrder(checkoutData) as any;
            const order = paymentResponse.order;
            return { success: true, orderCode: order.orderCode, orderId: order._id };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    });

    const results = await Promise.all(promises);

    const succeeded = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    console.log(`Concurrency execution complete.`);
    console.log(`Successful Orders: ${succeeded.length}`);
    console.log(`Failed Orders: ${failed.length}`);
    if (failed.length > 0) {
        console.log('Failed checkout details:');
        failed.forEach((f, idx) => console.log(`  Fail ${idx + 1}: ${f.error}`));
    }

    // Assertion 1: Concurrency safety
    if (succeeded.length !== 2) {
        throw new Error(`CONCURRENCY VIOLATION: Expected exactly 2 orders to succeed, but ${succeeded.length} succeeded!`);
    }
    console.log('✅ PASS: Concurrency guard successfully prevented overselling.');
    return { succeeded, failed };
}

async function verifyStateAfterReservation(ingredientId: any) {
    console.log('\n[3/5] Verifying database reservation state...');
    const item = await InventoryItemModel.findById(ingredientId);
    if (!item) throw new Error('Ingredient not found');

    console.log(`Ingredient state: quantity=${item.quantity}, reservedQuantity=${item.reservedQuantity}, availableQuantity=${item.availableQuantity}`);

    // Assertion 2: Reservation allocation
    if (item.quantity !== 2 || item.reservedQuantity !== 2 || item.availableQuantity !== 0) {
        throw new Error(`STATE MISMATCH: Expected qty=2, reserved=2, available=0. Got qty=${item.quantity}, reserved=${item.reservedQuantity}, available=${item.availableQuantity}`);
    }
    console.log('✅ PASS: Database state matches expected reservation hold configuration.');
}

async function verifyLifecycleTransitions(succeededOrders: any[], ingredientId: any) {
    console.log('\n[4/5] Simulating payment success on Order 1 and payment failure on Order 2...');
    
    const [order1, order2] = succeededOrders;

    // Simulate Order 1 Payment Success (CONFIRM Stock)
    const dbSession1 = await mongoose.startSession();
    dbSession1.startTransaction();
    try {
        const orderDoc = await OrderModel.findById(order1.orderId);
        if (!orderDoc) throw new Error('Order 1 not found');
        
        await OrderOrchestrator.handlePaymentSuccess(orderDoc, dbSession1, {
            stripePaymentIntentId: 'pi_test_123',
            stripeCheckoutSessionId: 'cs_test_123'
        });
        await dbSession1.commitTransaction();
        console.log(`Order 1 (#${order1.orderCode}) payment successful. Stock confirmed.`);
    } catch (err: any) {
        await dbSession1.abortTransaction();
        throw err;
    } finally {
        dbSession1.endSession();
    }

    // Verify database state after confirm
    let item = await InventoryItemModel.findById(ingredientId);
    if (!item) throw new Error('Ingredient not found');
    console.log(`Post-Payment 1 State: qty=${item.quantity}, reserved=${item.reservedQuantity}, available=${item.availableQuantity}`);
    if (item.quantity !== 1 || item.reservedQuantity !== 1 || item.availableQuantity !== 0) {
        throw new Error(`STATE MISMATCH after payment: Expected qty=1, reserved=1, available=0.`);
    }
    console.log('✅ PASS: Payment success correctly converted reservation into permanent stock deduction.');

    // Simulate Order 2 Payment Failure (RELEASE Stock)
    const dbSession2 = await mongoose.startSession();
    dbSession2.startTransaction();
    try {
        const orderDoc = await OrderModel.findById(order2.orderId);
        if (!orderDoc) throw new Error('Order 2 not found');
        
        orderDoc.paymentStatus = 'failed';
        await OrderOrchestrator.handleOrderCancelled(orderDoc, dbSession2);
        await dbSession2.commitTransaction();
        console.log(`Order 2 (#${order2.orderCode}) payment failed. Reservation released.`);
    } catch (err: any) {
        await dbSession2.abortTransaction();
        throw err;
    } finally {
        dbSession2.endSession();
    }

    // Verify database state after release
    item = await InventoryItemModel.findById(ingredientId);
    if (!item) throw new Error('Ingredient not found');
    console.log(`Post-Payment 2 (Failure) State: qty=${item.quantity}, reserved=${item.reservedQuantity}, available=${item.availableQuantity}`);
    if (item.quantity !== 1 || item.reservedQuantity !== 0 || item.availableQuantity !== 1) {
        throw new Error(`STATE MISMATCH after release: Expected qty=1, reserved=0, available=1.`);
    }
    console.log('✅ PASS: Payment failure correctly released the reservation hold.');
}

async function cleanupTestData(ingredientId: any, productId: any, succeededOrders: any[]) {
    console.log('\n[5/5] Cleaning up test database documents...');
    await InventoryItemModel.deleteMany({ branchId: testBranchId });
    await MenuItemModel.deleteMany({ branchId: testBranchId });
    await RecipeModel.deleteMany({ branchId: testBranchId });
    await OrderModel.deleteMany({ branchId: testBranchId });
    await StockReservationModel.deleteMany({ branchId: testBranchId });
    console.log('Cleanup completed successfully.');
}

async function run() {
    try {
        console.log('=== STARTING STOCK RESERVATION INTEGRATION VERIFICATION ===');
        await connectDb();
        
        const { ingredientId, productId } = await setupTestData();
        const { succeeded } = await runConcurrencyTest(productId.toString());
        await verifyStateAfterReservation(ingredientId);
        await verifyLifecycleTransitions(succeeded, ingredientId);
        await cleanupTestData(ingredientId, productId, succeeded);
        
        console.log('\n======================================================');
        console.log('🎉 ALL RESERVATION SYSTEM INTEGRATION TESTS PASSED 🎉');
        console.log('======================================================\n');
        process.exit(0);
    } catch (error: any) {
        console.error('\n❌ VERIFICATION TEST FAILED:', error.message);
        process.exit(1);
    }
}

run();
