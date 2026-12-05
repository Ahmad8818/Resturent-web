/**
 * order.calculator.ts — Pure domain logic for order pricing.
 *
 * Rules:
 *  - No mongoose imports
 *  - No side effects
 *  - Deterministic: same input → same output
 */

import BigNumber from 'bignumber.js';
import type { CurrencyRate } from '../../modules/settings/settings.schema';
import AppError from '../../utils/AppError';

export interface PricedLineItem {
    price:    number;
    quantity: number;
}

export interface OrderTotals {
    subTotal:    number;
    tax:         number;
    deliveryFee: number;
    totalAmount: number;
}

export type OrderType = 'online' | 'dinein' | 'takeaway';

// ─── Constants ────────────────────────────────────────────────────────────────

/** Unified tax rate applied to all order types. */
const TAX_RATE = 0.15;

/** Flat delivery fee for online orders; free for dine-in and takeaway. */
const ONLINE_DELIVERY_FEE = 300.00;

// ─── Calculator ───────────────────────────────────────────────────────────────

/**
 * Calculates the breakdown of an order's monetary totals.
 * All values are rounded to 2 decimal places.
 *
 * @param items     - Line items with server-locked prices and quantities.
 * @param orderType - Determines whether a delivery fee applies.
 * @returns         OrderTotals object with subTotal, tax, deliveryFee, totalAmount.
 */
export function calculateOrderTotals(
    items:     PricedLineItem[],
    orderType: OrderType,
    taxPercent = TAX_RATE * 100,
): OrderTotals {
    const subTotal    = round2(items.reduce((sum, i) => sum + i.price * i.quantity, 0));
    const tax         = round2(subTotal * taxPercent / 100);
    const deliveryFee = orderType === 'online' ? ONLINE_DELIVERY_FEE : 0.00;
    const totalAmount = round2(subTotal + tax + deliveryFee);

    return { subTotal, tax, deliveryFee, totalAmount };
}

/** Rounds a number to 2 decimal places — avoids floating-point drift. */
function round2(value: number): number {
    return parseFloat(value.toFixed(2));
}

export interface CheckoutPricing extends OrderTotals, CurrencyRate {
    effectiveAt: Date;
    unitPrices: number[];
}

/** Catalog, cost and reporting amounts use PKR. Capture the actual customer charge separately. */
export function priceWithRate(items: PricedLineItem[], orderType: OrderType, taxPercent: number,
    rate: CurrencyRate & { effectiveAt: Date }) {
    const modes = { nearest: BigNumber.ROUND_HALF_UP, up: BigNumber.ROUND_UP, down: BigNumber.ROUND_DOWN } as const;
    const money = (value: BigNumber, mode: BigNumber.RoundingMode = modes[rate.rounding]) => {
        const rounded = value.decimalPlaces(2, mode);
        if (!rounded.isFinite() || rounded.isNegative() || rounded.times(100).gt(Number.MAX_SAFE_INTEGER))
            throw new AppError('Amount outside supported range.', 409);
        return rounded.toNumber();
    };
    const unitPrices = items.map(item => {
        const unit = money(new BigNumber(item.price).div(rate.pkrPerUnit));
        if (!unit && item.price > 0) throw new AppError('A menu price rounds to zero in the selected currency.', 409);
        return unit;
    });
    const subTotal = money(items.reduce((sum, item, i) => sum.plus(new BigNumber(unitPrices[i]).times(item.quantity)), new BigNumber(0)));
    const tax = money(new BigNumber(subTotal).times(taxPercent).div(100));
    const deliveryFee = orderType === 'online' ? rate.deliveryFee : 0;
    const totalAmount = money(new BigNumber(subTotal).plus(tax).plus(deliveryFee));
    const snapshot: CheckoutPricing = { currency: rate.currency, rounding: rate.rounding, pkrPerUnit: rate.pkrPerUnit,
        effectiveAt: rate.effectiveAt, subTotal, tax, deliveryFee, totalAmount, unitPrices };
    const toPkr = (value: number) => money(new BigNumber(value).times(rate.pkrPerUnit), BigNumber.ROUND_HALF_UP);
    // Retain the full PKR unit equivalent. Post subtotal, tax and fee to the ledger at two decimals.
    const baseUnitPrices = unitPrices.map(unit => new BigNumber(unit).times(rate.pkrPerUnit).toNumber());
    const baseSubTotal = toPkr(subTotal), baseTax = toPkr(tax), baseFee = toPkr(deliveryFee);
    const base = { subTotal: baseSubTotal, tax: baseTax, deliveryFee: baseFee,
        totalAmount: money(new BigNumber(baseSubTotal).plus(baseTax).plus(baseFee)) };
    return { snapshot, base, baseUnitPrices };
}

export function receiptPrices<T extends { items: PricedLineItem[]; customerPricing?: CheckoutPricing }>(order: T) {
    const { customerPricing, ...receipt } = order;
    if (!customerPricing) return receipt;
    const { currency, subTotal, tax, deliveryFee, totalAmount, unitPrices } = customerPricing;
    if (unitPrices.length !== order.items.length) throw new AppError('Saved order prices require reconciliation.', 409);
    return { ...receipt, currency, subTotal, tax, deliveryFee, totalAmount,
        items: order.items.map((item, i) => ({ ...item, price: unitPrices[i] })) };
}
