import 'dotenv/config';

// ─── 1. OVERRIDE ENVIRONMENT VARIABLES BEFORE ANY IMPORTS ───────────────────
process.env.STRIPE_SECRET_KEY = 'sk_test_mockedsecretkey';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_mockedsecretkey';
process.env.JWT_SECRET = 'jwt_mocked_secret_key_for_testing';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';

const originalUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/resturentWeb';
const parts = originalUri.split('/');
const lastPart = parts[parts.length - 1];
const questionIdx = lastPart.indexOf('?');
const options = questionIdx !== -1 ? lastPart.substring(questionIdx) : '';
parts[parts.length - 1] = 'resturentWeb_qa_test' + options;
process.env.MONGODB_URI = parts.join('/');

const TEST_PORT = 3010;
process.env.PORT = TEST_PORT.toString();

import mongoose from 'mongoose';
import { createApp } from '../app';
import connectDb from '../config/connectDb';
import InventoryItemModel from '../modules/inventory/inventory.model';
import RecipeModel from '../modules/recipe/recipe.model';
import MenuItemModel from '../modules/product/product.model';
import OrderModel from '../modules/order/order.model';
import StockReservationModel from '../modules/stock/stockReservation.model';
import StockLogModel from '../modules/stock/stockLog.model';
import UserModel from '../models/User';
import BranchModel from '../models/Branch';
import CategoryModel from '../models/Category';
import { generateAccessToken } from '../utils/generateToken';
import stripe from '../config/stripe';

// ─── 2. STRIPE SDK MOCKING ──────────────────────────────────────────────────
const sessionMap = new Map<string, any>();

stripe.checkout.sessions.create = async (params: any) => {
    const sessionId = 'cs_test_' + Math.random().toString(36).substring(2, 11);
    const sessionObj = {
        id: sessionId,
        payment_status: 'paid',
        payment_intent: 'pi_mock_' + Math.random().toString(36).substring(2, 11),
        metadata: params.metadata || {}
    };
    sessionMap.set(sessionId, sessionObj);
    return {
        id: sessionId,
        url: `https://checkout.stripe.com/pay/${sessionId}`
    } as any;
};

stripe.checkout.sessions.retrieve = async (id: string) => {
    return sessionMap.get(id) || {
        id,
        payment_status: 'paid',
        payment_intent: 'pi_mock_123',
        metadata: {}
    };
};

stripe.webhooks.constructEvent = (body: any, sig: string, secret: string) => {
    return JSON.parse(body.toString());
};

stripe.refunds.create = async (params: any) => {
    return { id: 're_mock_123' } as any;
};

// Colors for terminal log
const green = (text: string) => `\x1b[32m${text}\x1b[0m`;
const red = (text: string) => `\x1b[31m${text}\x1b[0m`;
const yellow = (text: string) => `\x1b[33m${text}\x1b[0m`;
const blue = (text: string) => `\x1b[34m${text}\x1b[0m`;

function getSessionId(checkoutUrl?: string): string {
    if (!checkoutUrl) return '';
    return checkoutUrl.substring(checkoutUrl.lastIndexOf('/') + 1);
}

async function main() {
    console.log(blue('======================================================'));
    console.log(blue('=== POS SYSTEM QA STRESS & INTEGRATION TEST RUNNER ==='));
    console.log(blue('======================================================'));

    // Connect to QA DB
    await connectDb();
    console.log(green('Connected to isolated test database: ') + process.env.MONGODB_URI);

    // Drop database to guarantee fresh state
    await mongoose.connection.db?.dropDatabase();
    console.log(green('Database resturentWeb_qa_test cleared completely.'));

    // Boot HTTP Server
    const app = createApp();
    const server = app.listen(TEST_PORT, () => {
        console.log(green(`Test HTTP Server booted successfully on http://localhost:${TEST_PORT}`));
    });

    try {
        // Seed Branch, Users, Category, Menu Item (Burger)
        console.log(blue('\n--- SEEDING SYSTEM CONFIGURATION ---'));
        const branch = await BranchModel.create({
            name: 'QA Test Branch',
            location: {
                latitude: 40.7128,
                longitude: -74.0060,
                address: '123 QA Street',
                city: 'QA City'
            },
            contact: {
                phone: '+11111111111'
            },
            totalCapacity: 100,
            operatingHours: Array.from({ length: 7 }).map((_, i) => ({
                dayOfWeek: i,
                openTime: '00:00',
                closeTime: '23:59'
            })),
            isActive: true
        });
        process.env.DEFAULT_BRANCH_ID = branch._id.toString();

        const adminUser = await UserModel.create({
            name: 'QA Admin',
            email: 'admin@pos-qa.com',
            password: 'password123',
            role: 'admin',
            status: 'Active',
            onDuty: true
        });

        const chefUser = await UserModel.create({
            name: 'QA Chef',
            email: 'chef@pos-qa.com',
            password: 'password123',
            role: 'chef',
            status: 'Active',
            onDuty: true,
            isAvailable: true,
            maxCapacity: 100,
            activeOrdersCount: 0,
            branchId: branch._id
        });

        const category = await CategoryModel.create({
            name: 'Burgers',
            isActive: true
        });

        const burgerItem = await MenuItemModel.create({
            name: 'Burger',
            description: 'Delicious Burger for testing',
            price: 15,
            category: category._id,
            branchId: branch._id,
            image: {
                url: 'http://localhost/burger.jpg',
                public_id: 'burger_img'
            },
            isAvailable: true,
            maxAvailable: 9999
        });

        const adminToken = generateAccessToken(adminUser._id.toString());
        const chefToken = generateAccessToken(chefUser._id.toString());
        const baseUrl = `http://localhost:${TEST_PORT}`;

        const authHeader = {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
            'x-branch-id': branch._id.toString()
        };

        const chefHeader = {
            'Authorization': `Bearer ${chefToken}`,
            'Content-Type': 'application/json',
            'x-branch-id': branch._id.toString()
        };

        // ---------------------------------------------------------
        // STEP 1: INVENTORY API TESTS
        // ---------------------------------------------------------
        console.log(blue('\n--- STEP 1: TESTING INVENTORY APIs ---'));
        
        // 1. Create items (Chicken, Bun, Cheese, Sauce)
        const ingredientsToCreate = [
            { name: 'Chicken', sku: 'CHICK-100', quantity: 10, unit: 'kg', minThreshold: 1, costPerUnit: 10 },
            { name: 'Bun', sku: 'BUN-100', quantity: 50, unit: 'piece', minThreshold: 5, costPerUnit: 0.5 },
            { name: 'Cheese', sku: 'CHEESE-100', quantity: 2, unit: 'kg', minThreshold: 0.2, costPerUnit: 8 },
            { name: 'Sauce', sku: 'SAUCE-100', quantity: 3, unit: 'l', minThreshold: 0.1, costPerUnit: 4 }
        ];

        const ingredientIds: Record<string, string> = {};

        for (const ing of ingredientsToCreate) {
            const res = await fetch(`${baseUrl}/api/inventory`, {
                method: 'POST',
                headers: authHeader,
                body: JSON.stringify(ing)
            });
            const data = await res.json() as any;
            if (!res.ok) {
                throw new Error(`Failed to create inventory item ${ing.name}: ${JSON.stringify(data)}`);
            }
            console.log(green(`✔ Created inventory item: ${data.data.name} with quantity ${data.data.quantity}${data.data.unit}`));
            
            // Check threshold unit normalization:
            if (ing.unit === 'kg' || ing.unit === 'l') {
                const expectedQty = ing.quantity * 1000;
                const expectedThreshold = ing.minThreshold * 1000;
                if (data.data.quantity !== expectedQty || data.data.minThreshold !== expectedThreshold) {
                    throw new Error(`Normalization error on creation of ${ing.name}. Got qty=${data.data.quantity}, threshold=${data.data.minThreshold}, expected qty=${expectedQty}, threshold=${expectedThreshold}`);
                }
            }

            ingredientIds[ing.name] = data.data._id;
        }

        // 2. Fetch inventory list
        const listRes = await fetch(`${baseUrl}/api/inventory`, {
            method: 'GET',
            headers: authHeader
        });
        const listData = await listRes.json() as any;
        if (!listRes.ok || listData.data.length !== 4) {
            throw new Error(`Fetch inventory list failed or returned incorrect counts: ${JSON.stringify(listData)}`);
        }
        console.log(green('✔ Fetched inventory list. Retrieved 4 items.'));

        // 3. Update stock (restock)
        const restockRes = await fetch(`${baseUrl}/api/inventory/${ingredientIds['Bun']}/restock`, {
            method: 'PATCH',
            headers: authHeader,
            body: JSON.stringify({
                addedQuantity: 10,
                inputUnit: 'piece'
            })
        });
        const restockData = await restockRes.json() as any;
        if (!restockRes.ok) {
            throw new Error(`Restocking failed: ${JSON.stringify(restockData)}`);
        }
        console.log(green(`✔ Restocked Buns. New quantity: ${restockData.data.quantity}, Available: ${restockData.data.availableQuantity}`));
        if (restockData.data.quantity !== 60 || restockData.data.availableQuantity !== 60) {
            throw new Error(`Stale availableQuantity desync detected! Expected 60/60, got qty=${restockData.data.quantity}, available=${restockData.data.availableQuantity}`);
        }

        // 4. Manual deduct (NEW endpoint)
        const deductRes = await fetch(`${baseUrl}/api/inventory/${ingredientIds['Bun']}/deduct`, {
            method: 'PATCH',
            headers: authHeader,
            body: JSON.stringify({
                deductedQuantity: 10,
                inputUnit: 'piece'
            })
        });
        const deductData = await deductRes.json() as any;
        if (!deductRes.ok) {
            throw new Error(`Manual deduction failed: ${JSON.stringify(deductData)}`);
        }
        console.log(green(`✔ Deducted 10 Buns manually. Quantity: ${deductData.data.quantity}, Available: ${deductData.data.availableQuantity}`));
        if (deductData.data.quantity !== 50 || deductData.data.availableQuantity !== 50) {
            throw new Error(`Deduction mismatch. Expected 50/50, got qty=${deductData.data.quantity}, available=${deductData.data.availableQuantity}`);
        }

        // 5. Test no negative stock allowed in manual deduction
        const failDeductRes = await fetch(`${baseUrl}/api/inventory/${ingredientIds['Bun']}/deduct`, {
            method: 'PATCH',
            headers: authHeader,
            body: JSON.stringify({
                deductedQuantity: 100,
                inputUnit: 'piece'
            })
        });
        const failDeductData = await failDeductRes.json() as any;
        if (failDeductRes.ok || failDeductRes.status !== 400) {
            throw new Error(`Deduction should have failed with status 400 for negative stock but got: ${failDeductRes.status}`);
        }
        console.log(green(`✔ PASS: Prevented negative stock manually. Error: ${failDeductData.message}`));

        // Verify stock log was created for manual deduction
        const manualLogs = await StockLogModel.find({ itemId: ingredientIds['Bun'], source: 'MANUAL' });
        if (manualLogs.length !== 1 || manualLogs[0].type !== 'OUT') {
            throw new Error(`Manual stock log verification failed! Logs: ${JSON.stringify(manualLogs)}`);
        }
        console.log(green('✔ PASS: Manual stock log correctly created.'));

        // ---------------------------------------------------------
        // STEP 2: RECIPE SYSTEM API TESTS
        // ---------------------------------------------------------
        console.log(blue('\n--- STEP 2: TESTING RECIPE APIs ---'));
        
        // 1. Create recipe for Burger
        const recipeBody = {
            productId: burgerItem._id.toString(),
            ingredients: [
                { inventoryItemId: ingredientIds['Chicken'], quantityRequired: 150 }, // 150g
                { inventoryItemId: ingredientIds['Bun'], quantityRequired: 1 },        // 1 piece
                { inventoryItemId: ingredientIds['Sauce'], quantityRequired: 20 }      // 20ml
            ]
        };

        const recipeCreateRes = await fetch(`${baseUrl}/api/recipes`, {
            method: 'POST',
            headers: authHeader,
            body: JSON.stringify(recipeBody)
        });
        const recipeCreateData = await recipeCreateRes.json() as any;
        if (!recipeCreateRes.ok) {
            throw new Error(`Recipe creation failed: ${JSON.stringify(recipeCreateData)}`);
        }
        console.log(green('✔ Recipe created successfully.'));

        // 2. Fetch recipe
        const recipeGetRes = await fetch(`${baseUrl}/api/recipes/${burgerItem._id}`, {
            method: 'GET',
            headers: authHeader
        });
        const recipeGetData = await recipeGetRes.json() as any;
        if (!recipeGetRes.ok) {
            throw new Error(`Fetch recipe failed: ${JSON.stringify(recipeGetData)}`);
        }
        console.log(green('✔ Recipe retrieved successfully.'));

        // 3. Verify Burger availability recalculation
        // Chicken: 10000g / 150g = 66.6 burgers
        // Bun: 50 pcs / 1 pc = 50 burgers
        // Sauce: 3000ml / 20ml = 150 burgers
        // min(66, 50, 150) = 50 burgers available
        const updatedBurger = await MenuItemModel.findById(burgerItem._id);
        console.log(green(`Burger availability: isAvailable=${updatedBurger?.isAvailable}, maxAvailable=${updatedBurger?.maxAvailable}`));
        if (!updatedBurger?.isAvailable || updatedBurger?.maxAvailable !== 50) {
            throw new Error(`Availability recalculation mismatch! Expected isAvailable=true, maxAvailable=50, got isAvailable=${updatedBurger?.isAvailable}, maxAvailable=${updatedBurger?.maxAvailable}`);
        }
        console.log(green('✔ PASS: Ingredient-to-Product availability mapping correctly verified.'));

        // ---------------------------------------------------------
        // STEP 3: STOCK RESERVATION SYSTEM LIFECYCLE
        // ---------------------------------------------------------
        console.log(blue('\n--- STEP 3: TESTING STOCK RESERVATION LIFECYCLE ---'));

        // 1. Create Order / Reserve Stock
        const orderData = {
            orderCode: 'QATEST-001',
            branchId: branch._id.toString(),
            orderType: 'online',
            paymentMethod: 'STRIPE',
            items: [{ menuItemId: burgerItem._id.toString(), quantity: 2 }],
            deliveryAddress: { street: 'QA Rd', city: 'QA City', phone: '1112223333' }
        };

        const checkoutRes = await fetch(`${baseUrl}/api/orders`, {
            method: 'POST',
            headers: { ...authHeader, 'idempotency-key': 'qa-order-key-1' },
            body: JSON.stringify(orderData)
        });
        const checkoutData = await checkoutRes.json() as any;
        if (!checkoutRes.ok) {
            throw new Error(`Order checkout failed: ${JSON.stringify(checkoutData)}`);
        }
        const order1Id = checkoutData.data.order._id;
        console.log(green(`✔ Order checked out. ID: ${order1Id}, status: ${checkoutData.data.order.orderStatus}`));

        // Verify reservation exists and available quantities are decremented
        const resList = await StockReservationModel.findOne({ orderId: order1Id });
        if (!resList || resList.status !== 'RESERVED') {
            throw new Error(`Reservation not found or status not RESERVED. Got: ${JSON.stringify(resList)}`);
        }
        console.log(green('✔ Stock Reservation created in status RESERVED.'));

        let chickenStock = await InventoryItemModel.findById(ingredientIds['Chicken']);
        let bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Stock State: Chicken(qty=${chickenStock?.quantity}, res=${chickenStock?.reservedQuantity}, avail=${chickenStock?.availableQuantity})`));
        console.log(green(`Stock State: Bun(qty=${bunStock?.quantity}, res=${bunStock?.reservedQuantity}, avail=${bunStock?.availableQuantity})`));

        // Order requires: 2 Burgers = Chicken 300g, Bun 2 pcs, Sauce 40ml
        // Expected Chicken: qty=10000, res=300, avail=9700
        // Expected Bun: qty=50, res=2, avail=48
        if (chickenStock?.availableQuantity !== 9700 || bunStock?.availableQuantity !== 48) {
            throw new Error(`Reservation quantities incorrect! Bun available stock expected 48, got ${bunStock?.availableQuantity}`);
        }
        console.log(green('✔ PASS: Available stock temporarily held/reduced. Physical stock untouched.'));

        // 2. Simulate Payment Success -> Confirm stock
        // Stripe webhook payment success
        const webhookRes = await fetch(`${baseUrl}/api/orders/stripe-webhook`, {
            method: 'POST',
            headers: {
                'stripe-signature': 'mock_signature',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: 'checkout.session.completed',
                data: {
                    object: {
                        id: getSessionId(checkoutData.data.checkoutUrl),
                        metadata: { orderId: order1Id }
                    }
                }
            })
        });
        if (!webhookRes.ok) {
            throw new Error(`Webhook simulation failed!`);
        }
        console.log(green('✔ Webhook payment success sent.'));

        chickenStock = await InventoryItemModel.findById(ingredientIds['Chicken']);
        bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Stock State Post-Confirm: Chicken(qty=${chickenStock?.quantity}, res=${chickenStock?.reservedQuantity}, avail=${chickenStock?.availableQuantity})`));
        console.log(green(`Stock State Post-Confirm: Bun(qty=${bunStock?.quantity}, res=${bunStock?.reservedQuantity}, avail=${bunStock?.availableQuantity})`));

        if (chickenStock?.quantity !== 9700 || bunStock?.quantity !== 48 || bunStock?.reservedQuantity !== 0) {
            throw new Error(`Payment confirmation stock adjustments failed! Got Bun qty=${bunStock?.quantity}, res=${bunStock?.reservedQuantity}`);
        }
        console.log(green('✔ PASS: Physical stock correctly decremented. Reservation hold released.'));

        // Verify stock log was created
        const stockLogs = await StockLogModel.find({ referenceId: order1Id });
        if (stockLogs.length === 0) {
            throw new Error('Stock log not found for confirmed order!');
        }
        console.log(green(`✔ Verification log entries found: ${stockLogs.length} items logged.`));

        // 3. Expiration TTL Test
        console.log(blue('\n--- TESTING RESERVATION EXPIRATION HANDLING ---'));
        const orderData2 = {
            orderCode: 'QATEST-002',
            branchId: branch._id.toString(),
            orderType: 'online',
            paymentMethod: 'STRIPE',
            items: [{ menuItemId: burgerItem._id.toString(), quantity: 1 }],
            deliveryAddress: { street: 'QA Rd', city: 'QA City', phone: '1112223333' }
        };
        const checkout2Res = await fetch(`${baseUrl}/api/orders`, {
            method: 'POST',
            headers: { ...authHeader, 'idempotency-key': 'qa-order-key-2' },
            body: JSON.stringify(orderData2)
        });
        const checkout2Data = await checkout2Res.json() as any;
        const order2Id = checkout2Data.data.order._id;
        
        bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Bun stock before expiration: qty=${bunStock?.quantity}, avail=${bunStock?.availableQuantity}`));
        if (bunStock?.availableQuantity !== 47) {
            throw new Error(`Second checkout failed to hold stock. Expected 47, got ${bunStock?.availableQuantity}`);
        }

        // Manipulate reservation's expiresAt to 1 hour in the past
        await StockReservationModel.updateOne({ orderId: order2Id }, { expiresAt: new Date(Date.now() - 3600 * 1000) });
        console.log(green('✔ Manipulated reservation expiresAt to the past. Running cleanup job...'));

        const cleanupRes = await fetch(`${baseUrl}/api/orders/cleanup-expired`, {
            method: 'POST',
            headers: authHeader
        });
        if (!cleanupRes.ok) {
            throw new Error('Failed to run cleanup expired orders API');
        }

        bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Bun stock after expiration: qty=${bunStock?.quantity}, avail=${bunStock?.availableQuantity}`));
        if (bunStock?.availableQuantity !== 48) {
            throw new Error(`Expiration cleanup failed to restore available quantity! Expected 48, got ${bunStock?.availableQuantity}`);
        }
        
        const expiredOrder = await OrderModel.findById(order2Id);
        console.log(green(`Expired Order Status: ${expiredOrder?.orderStatus}`));
        if (expiredOrder?.orderStatus !== 'CANCELLED') {
            throw new Error(`Expired order status not marked as CANCELLED! Got ${expiredOrder?.orderStatus}`);
        }
        console.log(green('✔ PASS: Expiration system successfully recovered stock reservations and updated order status.'));

        // 4. Payment Failure Rollback
        console.log(blue('\n--- TESTING PAYMENT FAILURE ROLLBACK ---'));
        const orderData3 = {
            orderCode: 'QATEST-003',
            branchId: branch._id.toString(),
            orderType: 'online',
            paymentMethod: 'STRIPE',
            items: [{ menuItemId: burgerItem._id.toString(), quantity: 5 }],
            deliveryAddress: { street: 'QA Rd', city: 'QA City', phone: '1112223333' }
        };
        const checkout3Res = await fetch(`${baseUrl}/api/orders`, {
            method: 'POST',
            headers: { ...authHeader, 'idempotency-key': 'qa-order-key-3' },
            body: JSON.stringify(orderData3)
        });
        const checkout3Data = await checkout3Res.json() as any;
        const order3Id = checkout3Data.data.order._id;

        bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Bun stock held: qty=${bunStock?.quantity}, avail=${bunStock?.availableQuantity}`)); // expected avail = 43

        // Simulate stripe payment failure webhook: checkout.session.expired
        const webhookFailRes = await fetch(`${baseUrl}/api/orders/stripe-webhook`, {
            method: 'POST',
            headers: {
                'stripe-signature': 'mock_signature',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: 'checkout.session.expired',
                data: {
                    object: {
                        id: getSessionId(checkout3Data.data.checkoutUrl),
                        metadata: { orderId: order3Id }
                    }
                }
            })
        });
        if (!webhookFailRes.ok) {
            throw new Error('Failed to run webhook fail API');
        }
        
        bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Bun stock after payment failure: qty=${bunStock?.quantity}, avail=${bunStock?.availableQuantity}`));
        if (bunStock?.availableQuantity !== 48) {
            throw new Error(`Payment failure rollback failed. Expected available buns = 48, got ${bunStock?.availableQuantity}`);
        }
        console.log(green('✔ PASS: Payment failure rollback successfully restored stock.'));

        // 5. Order Cancellation Rollback (CONFIRMED -> CANCELLED)
        console.log(blue('\n--- TESTING ORDER CANCELLATION ROLLBACK ---'));
        const orderData4 = {
            orderCode: 'QATEST-004',
            branchId: branch._id.toString(),
            orderType: 'online',
            paymentMethod: 'STRIPE',
            items: [{ menuItemId: burgerItem._id.toString(), quantity: 2 }],
            deliveryAddress: { street: 'QA Rd', city: 'QA City', phone: '1112223333' }
        };
        const checkout4Res = await fetch(`${baseUrl}/api/orders`, {
            method: 'POST',
            headers: { ...authHeader, 'idempotency-key': 'qa-order-key-4' },
            body: JSON.stringify(orderData4)
        });
        const checkout4Data = await checkout4Res.json() as any;
        const order4Id = checkout4Data.data.order._id;

        // Confirm
        await fetch(`${baseUrl}/api/orders/stripe-webhook`, {
            method: 'POST',
            headers: { 'stripe-signature': 'mock_signature', 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'checkout.session.completed',
                data: { object: { id: getSessionId(checkout4Data.data.checkoutUrl), metadata: { orderId: order4Id } } }
            })
        });

        bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Bun stock after confirm: qty=${bunStock?.quantity}, avail=${bunStock?.availableQuantity}`)); // expected 46/46

        // Cancel order
        const cancelRes = await fetch(`${baseUrl}/api/orders/${order4Id}/status`, {
            method: 'PATCH',
            headers: authHeader,
            body: JSON.stringify({
                orderStatus: 'CANCELLED'
            })
        });
        const cancelData = await cancelRes.json() as any;
        if (!cancelRes.ok) {
            throw new Error(`Cancellation API failed: ${JSON.stringify(cancelData)}`);
        }

        bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Bun stock after cancellation: qty=${bunStock?.quantity}, avail=${bunStock?.availableQuantity}`));
        if (bunStock?.quantity !== 48 || bunStock?.availableQuantity !== 48) {
            throw new Error(`Cancellation rollback failed! Buns should be 48/48, got ${bunStock?.quantity}/${bunStock?.availableQuantity}`);
        }
        console.log(green('✔ PASS: Order cancellation rollback successfully restored stock.'));

        // ---------------------------------------------------------
        // STEP 4: KITCHEN WORKFLOW TESTS
        // ---------------------------------------------------------
        console.log(blue('\n--- STEP 4: TESTING KITCHEN WORKFLOW APIs ---'));
        const orderData5 = {
            orderCode: 'QATEST-005',
            branchId: branch._id.toString(),
            orderType: 'online',
            paymentMethod: 'STRIPE',
            items: [{ menuItemId: burgerItem._id.toString(), quantity: 1 }],
            deliveryAddress: { street: 'QA Rd', city: 'QA City', phone: '1112223333' }
        };
        const checkout5Res = await fetch(`${baseUrl}/api/orders`, {
            method: 'POST',
            headers: { ...authHeader, 'idempotency-key': 'qa-order-key-5' },
            body: JSON.stringify(orderData5)
        });
        const checkout5Data = await checkout5Res.json() as any;
        const order5Id = checkout5Data.data.order._id;

        // Confirm payment
        await fetch(`${baseUrl}/api/orders/stripe-webhook`, {
            method: 'POST',
            headers: { 'stripe-signature': 'mock_signature', 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'checkout.session.completed',
                data: { object: { id: getSessionId(checkout5Data.data.checkoutUrl), metadata: { orderId: order5Id } } }
            })
        });

        // 1. Assign Chef
        const assignRes = await fetch(`${baseUrl}/api/orders/${order5Id}/assign-chef`, {
            method: 'POST',
            headers: authHeader,
            body: JSON.stringify({ chefId: chefUser._id.toString() })
        });
        if (!assignRes.ok) throw new Error(`Assign chef failed: ${await assignRes.text()}`);
        console.log(green('✔ Chef assigned.'));

        // 2. Accept Order (Chef)
        const acceptRes = await fetch(`${baseUrl}/api/orders/${order5Id}/accept`, {
            method: 'PATCH',
            headers: chefHeader
        });
        if (!acceptRes.ok) throw new Error(`Chef accept failed: ${await acceptRes.text()}`);
        console.log(green('✔ Order accepted by chef.'));

        // 3. Start Preparing (Chef)
        const prepRes = await fetch(`${baseUrl}/api/orders/${order5Id}/start-preparing`, {
            method: 'PATCH',
            headers: chefHeader
        });
        if (!prepRes.ok) throw new Error(`Start preparing failed: ${await prepRes.text()}`);
        console.log(green('✔ Preparation started by chef.'));

        // 4. Mark Ready (Chef)
        const readyRes = await fetch(`${baseUrl}/api/orders/${order5Id}/mark-ready`, {
            method: 'PATCH',
            headers: chefHeader
        });
        if (!readyRes.ok) throw new Error(`Mark ready failed: ${await readyRes.text()}`);
        console.log(green('✔ Order marked as ready by chef.'));

        // ---------------------------------------------------------
        // STEP 5: CONCURRENCY STRESS TESTS (20-100 parallel orders)
        // ---------------------------------------------------------
        console.log(blue('\n--- STEP 5: CONCURRENCY STRESS TESTING ---'));
        
        bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Bun available stock before stress test: ${bunStock?.availableQuantity}`));
        const initialAvail = bunStock?.availableQuantity || 0; // expected 47 (since 48 - 1 from order5)

        const stressRequestCount = 50;
        console.log(yellow(`Triggering ${stressRequestCount} parallel checkout requests at the exact same millisecond...`));
        
        const stressPromises = Array.from({ length: stressRequestCount }).map(async (_, idx) => {
            const code = `STRESS-${1000 + idx}`;
            try {
                const res = await fetch(`${baseUrl}/api/orders`, {
                    method: 'POST',
                    headers: {
                        ...authHeader,
                        'idempotency-key': `key-stress-${code}`
                    },
                    body: JSON.stringify({
                        orderCode: code,
                        branchId: branch._id.toString(),
                        orderType: 'online',
                        paymentMethod: 'STRIPE',
                        items: [{ menuItemId: burgerItem._id.toString(), quantity: 1 }],
                        deliveryAddress: { street: 'QA Rd', city: 'QA City', phone: '1112223333' }
                    })
                });
                const body = await res.json() as any;
                return { success: res.ok, status: res.status, code, body };
            } catch (err: any) {
                return { success: false, error: err.message, code };
            }
        });

        const stressResults = await Promise.all(stressPromises);

        const succeeded = stressResults.filter(r => r.success);
        const failed = stressResults.filter(r => !r.success);

        console.log(green(`Stress Test Finished.`));
        console.log(`- Success Count: ${succeeded.length}`);
        console.log(`- Failure Count: ${failed.length}`);

        bunStock = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Bun stock after stress test: qty=${bunStock?.quantity}, res=${bunStock?.reservedQuantity}, avail=${bunStock?.availableQuantity}`));

        if (succeeded.length !== initialAvail) {
            throw new Error(`CONCURRENCY VIOLATION! Buns available was ${initialAvail}, but ${succeeded.length} checkouts succeeded!`);
        }
        
        if (bunStock?.availableQuantity !== 0) {
            throw new Error(`CONCURRENCY VIOLATION! Bun available stock should be 0, but is ${bunStock?.availableQuantity}`);
        }

        console.log(green('✔ PASS: Concurrency safety verified successfully. Zero overselling. Zero negative stock.'));

        // ---------------------------------------------------------
        // STEP 6: IDEMPOTENCY / WEBHOOK DUPLICATION TEST
        // ---------------------------------------------------------
        console.log(blue('\n--- STEP 6: TESTING IDEMPOTENCY AND WEBHOOK DUPLICATION ---'));
        const firstSuccessOrder = succeeded[0].body.data.order;
        const firstSuccessOrderId = firstSuccessOrder._id;

        console.log(yellow('Triggering duplicate stripe webhook payments for same order...'));
        const firstWebhookCall = await fetch(`${baseUrl}/api/orders/stripe-webhook`, {
            method: 'POST',
            headers: { 'stripe-signature': 'mock_sig', 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'checkout.session.completed',
                data: { object: { id: getSessionId(succeeded[0].body.data.checkoutUrl), metadata: { orderId: firstSuccessOrderId } } }
            })
        });

        const secondWebhookCall = await fetch(`${baseUrl}/api/orders/stripe-webhook`, {
            method: 'POST',
            headers: { 'stripe-signature': 'mock_sig', 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'checkout.session.completed',
                data: { object: { id: getSessionId(succeeded[0].body.data.checkoutUrl), metadata: { orderId: firstSuccessOrderId } } }
            })
        });

        if (!firstWebhookCall.ok || !secondWebhookCall.ok) {
            throw new Error('Duplicate webhook calls failed');
        }

        const bunStockCheck = await InventoryItemModel.findById(ingredientIds['Bun']);
        console.log(green(`Bun Stock after duplicate webhook: qty=${bunStockCheck?.quantity}, res=${bunStockCheck?.reservedQuantity}, avail=${bunStockCheck?.availableQuantity}`));
        
        if (bunStockCheck?.quantity !== 46 || bunStockCheck?.reservedQuantity !== 46) {
            throw new Error(`Idempotency failure! Duplicate confirmation caused duplicate physical stock deduction! Expected physical=46, reserved=46. Got: physical=${bunStockCheck?.quantity}, reserved=${bunStockCheck?.reservedQuantity}`);
        }
        console.log(green('✔ PASS: Webhook idempotency protects against duplicate stock deduction.'));

        // ---------------------------------------------------------
        // ADMIN API TESTS: STOCK LOGS, RESERVATION TRACKING
        // ---------------------------------------------------------
        console.log(blue('\n--- STEP 7: TESTING ADMIN APIS ---'));
        
        const logsRes = await fetch(`${baseUrl}/api/stock/logs`, {
            method: 'GET',
            headers: authHeader
        });
        const logsData = await logsRes.json() as any;
        if (!logsRes.ok || logsData.data.length === 0) {
            throw new Error(`Failed to retrieve stock logs: ${JSON.stringify(logsData)}`);
        }
        console.log(green(`✔ Retrieved stock logs successfully. Count: ${logsData.data.length}`));

        const reservationsRes = await fetch(`${baseUrl}/api/stock/reservations`, {
            method: 'GET',
            headers: authHeader
        });
        const reservationsData = await reservationsRes.json() as any;
        if (!reservationsRes.ok || reservationsData.data.length === 0) {
            throw new Error(`Failed to retrieve stock reservations: ${JSON.stringify(reservationsData)}`);
        }
        console.log(green(`✔ Retrieved stock reservations successfully. Count: ${reservationsData.data.length}`));

        console.log(green('\n======================================================'));
        console.log(green('🎉 ALL POS BACKEND SYSTEM API AND CONCURRENCY TESTS PASSED SUCCESSFULLY!'));
        console.log(green('======================================================'));
        
        server.close();
        await mongoose.connection.close();
        process.exit(0);

    } catch (err: any) {
        console.error(red('\n❌ TESTING ENCOUNTERED A FAILURE:'));
        console.error(red(err.stack || err.message || err));
        
        server.close();
        await mongoose.connection.close();
        process.exit(1);
    }
}

main();
