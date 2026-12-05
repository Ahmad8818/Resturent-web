import assert from 'node:assert/strict';
import { Types } from 'mongoose';
import AppError from '../utils/AppError';
import { allocateWastage } from '../modules/inventory/inventory.service';
import type { IStockBatch } from '../modules/inventory/inventory.model';

const batch = (
  id: string,
  remainingQty: number,
  costPrice: number,
  expiryDate: Date | undefined,
  createdAt: Date,
): IStockBatch => ({
  _id: new Types.ObjectId(id),
  quantity: remainingQty,
  remainingQty,
  costPrice,
  expiryDate,
  status: 'ACTIVE',
  isDeleted: false,
  createdAt,
});

const first = batch(
  'aaaaaaaaaaaaaaaaaaaaaaaa',
  40,
  10,
  new Date('2026-12-01T00:00:00.000Z'),
  new Date('2026-10-01T00:00:00.000Z'),
);
const second = batch(
  'bbbbbbbbbbbbbbbbbbbbbbbb',
  60,
  20,
  new Date('2026-12-10T00:00:00.000Z'),
  new Date('2026-10-02T00:00:00.000Z'),
);

const fifo = allocateWastage([second, first], 100, 50);
assert.deepEqual(
  fifo.map((allocation) => ({
    batchId: allocation.batchId.toString(),
    quantityUsed: allocation.quantityUsed,
  })),
  [
    { batchId: first._id.toString(), quantityUsed: 40 },
    { batchId: second._id.toString(), quantityUsed: 10 },
  ],
);

const exactBatch = allocateWastage([first], 40, 40);
assert.equal(exactBatch[0].quantityUsed, 40);

assert.throws(
  () => allocateWastage([first, second], 20, 21),
  (error: unknown) => error instanceof AppError && error.statusCode === 400,
);

console.log('Phase 1.2B-R1 wastage allocation checks passed.');
