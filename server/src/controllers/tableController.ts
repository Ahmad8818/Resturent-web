// import { Request, Response, NextFunction } from 'express';
// import asyncHandler from '../utils/asyncHandler';
// import AppError from '../utils/AppError';
// import TableModel from '../models/Table';
// import TableBookingModel from '../models/TableBooking';
// import OrderModel from '../modules/order/order.model';
// import BranchModel from '../models/Branch';
// // ─── GET /api/tables ───────────────────────────────────────────────────────────
// export const getAllTables = asyncHandler(async (_req: Request, res: Response) => {
//     // const tables = await TableModel.find().sort({ tableNumber: 1 });
//     //note: test code
//   const query: any = {};

// if (
//   _req.user?.role !== 'admin' &&
//   _req.user?.branchId
// ) {
//   query.branchId = _req.user.branchId;
// }

// const tables = await TableModel.find(query)
// .populate('branchId', 'name')
// .sort({ tableNumber: 1 });
//     res.status(200).json({
//         success: true,
//         data: tables,
//     });
// });

// // ─── POST /api/tables (admin) ──────────────────────────────────────────────────
// // export const createTable = asyncHandler(async (req: Request, res: Response) => {
// //     const { tableNumber, capacity, type } = req.body;

// //     const existing = await TableModel.findOne({ tableNumber });
// //     if (existing) {
// //         throw new AppError(`Table number ${tableNumber} already exists.`, 400);
// //     }

// //     const table = await TableModel.create({ tableNumber, capacity, type });

// //     res.status(201).json({
// //         success: true,
// //         message: 'Table created successfully.',
// //         data: table,
// //     });
// // });

// // note:test code
// // export const createTable = asyncHandler(async (req: Request, res: Response) => {
// //     const {
// //         tableNumber,
// //         capacity,
// //         type,
// //         branchId,
// //     } = req.body;

// //     if (!branchId) {
// //         throw new AppError(
// //             'Branch is required.',
// //             400,
// //         );
// //     }

// //     const existing = await TableModel.findOne({
// //         branchId,
// //         tableNumber,
// //     });

// //     if (existing) {
// //         throw new AppError(
// //             `Table ${tableNumber} already exists in this branch.`,
// //             400,
// //         );
// //     }

// //     const table = await TableModel.create({
// //         tableNumber,
// //         capacity,
// //         type,
// //         branchId,
// //     });

// //     res.status(201).json({
// //         success: true,
// //         message: 'Table created successfully.',
// //         data: table,
// //     });
// // });

// export const createTable = asyncHandler(async (req: Request, res: Response) => {
// const {
// tableNumber,
// capacity,
// type,
// branchId,
// } = req.body;


// if (!branchId) {
//     throw new AppError('Branch is required.', 400);
// }

// const branch = await BranchModel.findById(branchId);

// if (!branch) {
//     throw new AppError('Branch not found.', 404);
// }

// const existing = await TableModel.findOne({
//     branchId,
//     tableNumber,
// });

// if (existing) {
//     throw new AppError(
//         `Table ${tableNumber} already exists in this branch.`,
//         400,
//     );
// }

// // Calculate current capacity usage
// const tables = await TableModel.find({ branchId });

// const currentCapacity = tables.reduce(
//     (sum, table) => sum + table.capacity,
//     0,
// );

// const newTotalCapacity = currentCapacity + Number(capacity);

// if (newTotalCapacity > branch.totalCapacity) {
//     throw new AppError(
//         `Cannot create table. Branch capacity is ${branch.totalCapacity}. Current tables use ${currentCapacity}. Remaining capacity is ${branch.totalCapacity - currentCapacity}.`,
//         400,
//     );
// }

// const table = await TableModel.create({
//     tableNumber,
//     capacity,
//     type,
//     branchId,
// });

// res.status(201).json({
//     success: true,
//     message: 'Table created successfully.',
//     data: table,
// });


// });


// export const updateTable = asyncHandler(
// async (req: Request, res: Response, next: NextFunction) => {
// const existingTable = await TableModel.findById(req.params.id);


//     if (!existingTable) {
//         return next(new AppError('Table not found.', 404));
//     }

//     const branch = await BranchModel.findById(existingTable.branchId);

//     if (!branch) {
//         return next(new AppError('Branch not found.', 404));
//     }

//     const tables = await TableModel.find({
//         branchId: existingTable.branchId,
//         _id: { $ne: existingTable._id },
//     });

//     const otherTablesCapacity = tables.reduce(
//         (sum, table) => sum + table.capacity,
//         0,
//     );

//     const newCapacity =
//         req.body.capacity !== undefined
//             ? Number(req.body.capacity)
//             : existingTable.capacity;

//     const totalAfterUpdate =
//         otherTablesCapacity + newCapacity;

//     if (totalAfterUpdate > branch.totalCapacity) {
//         return next(
//             new AppError(
//                 `Cannot update table. Branch capacity is ${branch.totalCapacity}. Total after update would be ${totalAfterUpdate}.`,
//                 400,
//             ),
//         );
//     }

//     const table = await TableModel.findByIdAndUpdate(
//         req.params.id,
//         req.body,
//         {
//             new: true,
//             runValidators: true,
//         },
//     );

//     res.status(200).json({
//         success: true,
//         message: 'Table updated successfully.',
//         data: table,
//     });
// },


// );

// // ─── PATCH /api/tables/:id (admin) ─────────────────────────────────────────────
// // export const updateTable = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
// //     const table = await TableModel.findByIdAndUpdate(req.params.id, req.body, {
// //         new: true,
// //         runValidators: true,
// //     });

// //     if (!table) return next(new AppError('Table not found.', 404));

// //     res.status(200).json({
// //         success: true,
// //         message: 'Table updated successfully.',
// //         data: table,
// //     });
// // });

// // ─── DELETE /api/tables/:id (admin) ────────────────────────────────────────────
// export const deleteTable = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
//     const activeBooking = await TableBookingModel.findOne({
//   table: req.params.id,
//   status: {
//     $in: [
//       'pending',
//       'confirmed'
//     ]
//   }
// });

// if (activeBooking) {
//   throw new AppError(
//     'Cannot delete table with active bookings',
//     400,
//   );
// }
//     const table = await TableModel.findByIdAndDelete(req.params.id);
//     if (!table) return next(new AppError('Table not found.', 404));

//     res.status(200).json({
//         success: true,
//         message: 'Table deleted successfully.',
//     });
// });

// // ─── GET /api/tables/status ─────────────────────────────────────────────────────
// // Returns tables with their status (Available, Booked) for a given date/time
// // export const getTablesWithStatus = asyncHandler(async (req: Request, res: Response) => {
// //     const { date, startTime, duration } = req.query; // date format: YYYY-MM-DD, startTime: HH:mm, duration: minutes
// //     const targetDate = date ? new Date(date as string) : new Date();
// //     targetDate.setHours(0, 0, 0, 0);

// //     const tables = await TableModel.find({ isActive: true }).sort({ tableNumber: 1 });
    
// //     // Fetch all confirmed/pending bookings for this date
// //     const dayEnd = new Date(targetDate);
// //     dayEnd.setHours(23, 59, 59, 999);

// //     const bookings = await TableBookingModel.find({
// //         date: { $gte: targetDate, $lte: dayEnd },
// //         status: { $in: ['confirmed', 'pending'] }
// //     });

// //     const result = tables.map(table => {
// //         const tableBookings = bookings.filter(b => b.table?.toString() === table._id.toString());
        
// //         let status = 'available';

// //         if (startTime) {
// //             // If startTime is provided, check for overlapping bookings
// //             const reqStart = new Date(`${date}T${startTime}`);
// //             const reqDuration = parseInt(duration as string) || 60;
// //             const reqEnd = new Date(reqStart.getTime() + reqDuration * 60000);

// //             const isBooked = tableBookings.some(b => {
// //                 const bStart = new Date(`${date}T${b.time}`);
// //                 const bDuration = (b as any).duration || 60;
// //                 const bEnd = new Date(bStart.getTime() + bDuration * 60000);

// //                 // Overlap check: (start1 < end2) && (end1 > start2)
// //                 return (reqStart < bEnd) && (reqEnd > bStart);
// //             });

// //             status = isBooked ? 'booked' : 'available';
// //         } else {
// //             // Fallback to simple check if any booking exists on that day
// //             status = tableBookings.length > 0 ? 'booked' : 'available';
// //         }

// //         return {
// //             ...table.toObject(),
// //             bookings: tableBookings,
// //             status
// //         };
// //     });

// //     res.status(200).json({
// //         success: true,
// //         data: result,
// //     });
// // });

// // ─── POST /api/tables/seed (admin) ─────────────────────────────────────────────
// export const seedTables = asyncHandler(async (req: Request, res: Response) => {
//     const { branchId } = req.body;

//     if (!branchId) {
//         throw new AppError('Branch ID is required', 400);
//     }

//     const existingCount = await TableModel.countDocuments({
//         branchId,
//     });

//     if (existingCount > 0) {
//         return res.status(200).json({
//             success: true,
//             message: 'Tables already seeded for this branch.',
//         });
//     }

//     const initialTables = [
//         { tableNumber: 1, capacity: 2, type: 'couple' },
//         { tableNumber: 2, capacity: 2, type: 'couple' },
//         { tableNumber: 3, capacity: 4, type: 'friends' },
//         { tableNumber: 4, capacity: 4, type: 'friends' },
//         { tableNumber: 5, capacity: 6, type: 'family' },
//         { tableNumber: 6, capacity: 6, type: 'family' },
//         { tableNumber: 7, capacity: 8, type: 'family' },
//         { tableNumber: 8, capacity: 4, type: 'business' },
//         { tableNumber: 9, capacity: 2, type: 'couple' },
//         { tableNumber: 10, capacity: 4, type: 'friends' },
//     ];

//     await TableModel.insertMany(
//         initialTables.map(table => ({
//             ...table,
//             branchId,
//         }))
//     );

//     res.status(201).json({
//         success: true,
//         message: '10 initial tables seeded successfully.',
//     });
// });


// // note: test code
// export const getTablesWithStatus = asyncHandler(
//   async (req: Request, res: Response) => {
//     const { date } = req.query;

//     const targetDate = date
//       ? new Date(date as string)
//       : new Date();

//     targetDate.setHours(0, 0, 0, 0);

//     const dayEnd = new Date(targetDate);
//     dayEnd.setHours(23, 59, 59, 999);

//     const now = new Date();

//     const earlyGraceMs = 15 * 60 * 1000;
//     const lateGraceMs = 15 * 60 * 1000;

//     const branchScopeId =
//       (req as any).branchId || req.user?.branchId;

//     const tableQuery: any = {
//       isActive: true,
//     };

//     if (branchScopeId) {
//       tableQuery.branchId = branchScopeId;
//     }

//     const bookingQuery: any = {
//       date: {
//         $gte: targetDate,
//         $lte: dayEnd,
//       },
//       status: {
//         $in: [
//           'pending',
//           'confirmed',
//           'seated',
//         ],
//       },
//     };

//     if (branchScopeId) {
//       bookingQuery.branchId = branchScopeId;
//     }

//     const orderQuery: any = {
//       orderType: 'dinein',
//       orderStatus: {
//         $in: [
//           'CREATED',
//           'CONFIRMED',
//           'PREPARING',
//           'READY',
//           'SERVED',
//         ],
//       },
//     };

//     if (branchScopeId) {
//       orderQuery.branchId = branchScopeId;
//     }

//     const [tables, bookings, orders] =
//       await Promise.all([
//         TableModel.find(tableQuery)
//           .populate(
//             'branchId',
//             'name city'
//           )
//           .sort({ tableNumber: 1 }),

//         TableBookingModel.find(
//           bookingQuery
//         )
//           .populate('table')
//           .sort({ time: 1 }),

//         OrderModel.find(orderQuery).select(
//           'orderCode tableNumber orderStatus customerName createdAt branchId'
//         ),
//       ]);

//     const buildDateTime = (
//       bookingDate: Date,
//       timeStr: string
//     ) => {
//       const dt = new Date(bookingDate);

//       const [hours, minutes] =
//         timeStr.split(':').map(Number);

//       dt.setHours(
//         hours,
//         minutes,
//         0,
//         0
//       );

//       return dt;
//     };

//     const result = tables.map((table) => {
//       const tableBookings =
//         bookings.filter((booking: any) => {
//           const bookingTableId =
//             typeof booking.table ===
//             'object'
//               ? booking.table?._id?.toString()
//               : booking.table?.toString();

//           return (
//             bookingTableId ===
//             table._id.toString()
//           );
//         });

//     //   const activeOrder = orders.find(
//     //     (order) =>
//     //       String(order.tableNumber) ===
//     //         String(
//     //           table.tableNumber
//     //         ) &&
//     //       String(order.branchId) ===
//     //         String(
//     //           table.branchId?._id ||
//     //             table.branchId
//     //         )
//     //   );
// const activeOrder = orders.find(
//   (order) =>
//     String(order.tableNumber) ===
//     String(table.tableNumber)
// );
//       let status:
//         | 'available'
//         | 'reserved'
//         | 'occupied'
//         | 'no_show' = 'available';

//       const currentReservation =
//         tableBookings.find(
//           (booking) => {
//             const start =
//               buildDateTime(
//                 booking.date,
//                 booking.time
//               );

//             const end = new Date(
//               start.getTime() +
//                 (booking.duration ||
//                   60) *
//                   60000
//             );

//             const reservationStart =
//               new Date(
//                 start.getTime() -
//                   earlyGraceMs
//               );

//             const reservationEnd =
//               new Date(
//                 end.getTime() +
//                   lateGraceMs
//               );

//             return (
//               now >=
//                 reservationStart &&
//               now <= reservationEnd
//             );
//           }
//         );

//       const expiredReservation =
//         tableBookings.find(
//           (booking) => {
//             const start =
//               buildDateTime(
//                 booking.date,
//                 booking.time
//               );

//             const end = new Date(
//               start.getTime() +
//                 (booking.duration ||
//                   60) *
//                   60000
//             );

//             const reservationEnd =
//               new Date(
//                 end.getTime() +
//                   lateGraceMs
//               );

//             return (
//               now >
//                 reservationEnd &&
//               booking.status !==
//                 'completed' &&
//               booking.status !==
//                 'cancelled'
//             );
//           }
//         );

//       if (activeOrder) {
//         status = 'occupied';
//       } else if (
//         currentReservation
//       ) {
//         status =
//           currentReservation.status ===
//           'seated'
//             ? 'occupied'
//             : 'reserved';
//       } else if (
//         expiredReservation
//       ) {
//         status = 'no_show';
//       } else {
//         status = 'available';
//       }

//       return {
//         ...table.toObject(),

//         status,

//         bookings:
//           tableBookings.map(
//             (booking) => ({
//               bookingId:
//                 booking._id,
//               name: booking.name,
//               guests:
//                 booking.guests,
//               time: booking.time,
//               status:
//                 booking.status,
//               duration:
//                 booking.duration,
//               specialRequest:
//                 booking.specialRequest,
//             })
//           ),

//         currentOrder:
//           activeOrder
//             ? {
//                 orderCode:
//                   activeOrder.orderCode,
//                 orderStatus:
//                   activeOrder.orderStatus,
//                 customerName:
//                   activeOrder.customerName,
//               }
//             : null,
//       };
//     });

//     return res.status(200).json({
//       success: true,
//       data: result,
//     });
//   }
// );

// import { Request, Response, NextFunction } from 'express';
// import mongoose from 'mongoose';
// import asyncHandler from '../utils/asyncHandler';
// import AppError from '../utils/AppError';
// import TableModel from '../models/Table';
// import TableBookingModel from '../models/TableBooking';
// import OrderModel from '../modules/order/order.model';
// import BranchModel from '../models/Branch';

// const toId = (value: unknown): string => {
//   if (!value) return '';
//   if (typeof value === 'string') return value.trim();
//   if (typeof value === 'object') {
//     const obj = value as { _id?: unknown; id?: unknown };
//     if (typeof obj._id === 'string') return obj._id.trim();
//     if (typeof obj.id === 'string') return obj.id.trim();
//   }
//   return String(value).trim();
// };

// const isValidObjectId = (value: string) => mongoose.Types.ObjectId.isValid(value);

// const getUser = (req: Request) =>
//   (req as any).user as
//     | {
//         role?: string;
//         branchId?: unknown;
//       }
//     | undefined;

// const getUserRole = (req: Request) => String(getUser(req)?.role || '').toLowerCase();

// const getUserBranchId = (req: Request) => toId(getUser(req)?.branchId);

// const getRequestedBranchId = (req: Request) => {
//   const raw =
//     (req.query as any)?.branchId ??
//     (req.body as any)?.branchId ??
//     '';

//   const value = toId(raw);

//   // allow "all" as a UI sentinel, but do not pass it to Mongo
//   if (!value || value.toLowerCase() === 'all') return '';

//   return value;
// };

// const isManager = (req: Request) => getUserRole(req) === 'manager';
// const isAdmin = (req: Request) => getUserRole(req) === 'admin';

// const requireManagerBranch = (req: Request) => {
//   const branchId = getUserBranchId(req);
//   if (!branchId) {
//     throw new AppError('Manager branch is not assigned.', 400);
//   }
//   if (!isValidObjectId(branchId)) {
//     throw new AppError('Invalid manager branch id.', 400);
//   }
//   return branchId;
// };

// const buildDateTime = (bookingDate: Date, timeStr: string) => {
//   const dt = new Date(bookingDate);
//   const [hours, minutes] = timeStr.split(':').map(Number);
//   dt.setHours(hours, minutes, 0, 0);
//   return dt;
// };

// const resolveBranchScope = (req: Request) => {
//   if (isManager(req)) {
//     return requireManagerBranch(req);
//   }

//   const branchId = getRequestedBranchId(req);

//   // Admin may choose "all" -> empty scope = all branches
//   if (!branchId) return '';

//   if (!isValidObjectId(branchId)) {
//     throw new AppError('Invalid branchId.', 400);
//   }

//   return branchId;
// };

// // GET /api/tables
// export const getAllTables = asyncHandler(async (req: Request, res: Response) => {
//   const query: any = {};

//   if (isManager(req)) {
//     query.branchId = requireManagerBranch(req);
//   } else {
//     const branchId = getRequestedBranchId(req);

//     // Admin and other roles can filter by a selected branch.
//     // "all" means no filter.
//     if (branchId) {
//       query.branchId = branchId;
//     }
//   }

//   const tables = await TableModel.find(query)
//     .populate('branchId', 'name location city totalCapacity')
//     .sort({ tableNumber: 1 });

//   return res.status(200).json({
//     success: true,
//     data: tables,
//   });
// });

// // POST /api/tables
// export const createTable = asyncHandler(async (req: Request, res: Response) => {
//   const { tableNumber, capacity, type } = req.body;

//   let branchId = getRequestedBranchId(req);

//   if (isManager(req)) {
//     branchId = requireManagerBranch(req);
//   }

//   if (!branchId) {
//     throw new AppError('Branch is required.', 400);
//   }

//   if (!isValidObjectId(branchId)) {
//     throw new AppError('Invalid branch id.', 400);
//   }

//   const branch = await BranchModel.findById(branchId);
//   if (!branch) {
//     throw new AppError('Branch not found.', 404);
//   }

//   const normalizedTableNumber = Number(tableNumber);
//   const normalizedCapacity = Number(capacity);

//   if (!normalizedTableNumber || normalizedTableNumber < 1) {
//     throw new AppError('Table number must be greater than 0.', 400);
//   }

//   if (!normalizedCapacity || normalizedCapacity < 1) {
//     throw new AppError('Capacity must be greater than 0.', 400);
//   }

//   const existing = await TableModel.findOne({
//     branchId,
//     tableNumber: normalizedTableNumber,
//   });

//   if (existing) {
//     throw new AppError(
//       `Table ${normalizedTableNumber} already exists in this branch.`,
//       400,
//     );
//   }

//   const branchTables = await TableModel.find({ branchId });
//   const currentCapacity = branchTables.reduce(
//     (sum, table) => sum + (table.capacity || 0),
//     0,
//   );

//   if (currentCapacity + normalizedCapacity > branch.totalCapacity) {
//     throw new AppError(
//       `Cannot create table. Branch capacity is ${branch.totalCapacity}. Current tables use ${currentCapacity}. Remaining capacity is ${
//         branch.totalCapacity - currentCapacity
//       }.`,
//       400,
//     );
//   }

//   const table = await TableModel.create({
//     tableNumber: normalizedTableNumber,
//     capacity: normalizedCapacity,
//     type,
//     branchId,
//     isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
//   });

//   return res.status(201).json({
//     success: true,
//     message: 'Table created successfully.',
//     data: table,
//   });
// });

// // PATCH /api/tables/:id
// export const updateTable = asyncHandler(
//   async (req: Request, res: Response, next: NextFunction) => {
//     const existingTable = await TableModel.findById(req.params.id);

//     if (!existingTable) {
//       return next(new AppError('Table not found.', 404));
//     }

//     // Managers can only update tables inside their own branch
//     if (isManager(req)) {
//       const managerBranchId = requireManagerBranch(req);
//       if (String(existingTable.branchId) !== String(managerBranchId)) {
//         return next(new AppError('Access denied for this branch.', 403));
//       }
//     }

//     const currentBranchId = String(existingTable.branchId);
//     let targetBranchId = currentBranchId;

//     if (isAdmin(req)) {
//       const requestedBranchId = getRequestedBranchId(req);
//       if (requestedBranchId) targetBranchId = requestedBranchId;
//     }

//     if (isManager(req)) {
//       targetBranchId = requireManagerBranch(req);
//     }

//     if (!isValidObjectId(targetBranchId)) {
//       return next(new AppError('Invalid branch id.', 400));
//     }

//     const branch = await BranchModel.findById(targetBranchId);
//     if (!branch) {
//       return next(new AppError('Branch not found.', 404));
//     }

//     const newTableNumber =
//       req.body.tableNumber !== undefined
//         ? Number(req.body.tableNumber)
//         : existingTable.tableNumber;

//     const newCapacity =
//       req.body.capacity !== undefined
//         ? Number(req.body.capacity)
//         : existingTable.capacity;

//     if (!newTableNumber || newTableNumber < 1) {
//       return next(new AppError('Table number must be greater than 0.', 400));
//     }

//     if (!newCapacity || newCapacity < 1) {
//       return next(new AppError('Capacity must be greater than 0.', 400));
//     }

//     const duplicate = await TableModel.findOne({
//       _id: { $ne: existingTable._id },
//       branchId: targetBranchId,
//       tableNumber: newTableNumber,
//     });

//     if (duplicate) {
//       return next(
//         new AppError(
//           `Table ${newTableNumber} already exists in this branch.`,
//           400,
//         ),
//       );
//     }

//     const otherTables = await TableModel.find({
//       branchId: targetBranchId,
//       _id: { $ne: existingTable._id },
//     });

//     const otherTablesCapacity = otherTables.reduce(
//       (sum, table) => sum + (table.capacity || 0),
//       0,
//     );

//     if (otherTablesCapacity + newCapacity > branch.totalCapacity) {
//       return next(
//         new AppError(
//           `Cannot update table. Branch capacity is ${branch.totalCapacity}. Total after update would be ${
//             otherTablesCapacity + newCapacity
//           }.`,
//           400,
//         ),
//       );
//     }

//     const updatedTable = await TableModel.findByIdAndUpdate(
//       existingTable._id,
//       {
//         tableNumber: newTableNumber,
//         capacity: newCapacity,
//         type: req.body.type ?? existingTable.type,
//         branchId: targetBranchId,
//         isActive:
//           req.body.isActive !== undefined
//             ? Boolean(req.body.isActive)
//             : existingTable.isActive,
//       },
//       {
//         new: true,
//         runValidators: true,
//       },
//     );

//     return res.status(200).json({
//       success: true,
//       message: 'Table updated successfully.',
//       data: updatedTable,
//     });
//   },
// );

// // DELETE /api/tables/:id
// export const deleteTable = asyncHandler(
//   async (req: Request, res: Response, next: NextFunction) => {
//     const table = await TableModel.findById(req.params.id);

//     if (!table) {
//       return next(new AppError('Table not found.', 404));
//     }

//     if (isManager(req)) {
//       const managerBranchId = requireManagerBranch(req);
//       if (String(table.branchId) !== String(managerBranchId)) {
//         return next(new AppError('Access denied for this branch.', 403));
//       }
//     }

//     const activeBooking = await TableBookingModel.findOne({
//       table: req.params.id,
//       status: {
//         $in: ['pending', 'confirmed', 'seated'],
//       },
//     });

//     if (activeBooking) {
//       return next(new AppError('Cannot delete table with active bookings', 400));
//     }

//     await TableModel.findByIdAndDelete(req.params.id);

//     return res.status(200).json({
//       success: true,
//       message: 'Table deleted successfully.',
//     });
//   },
// );

// // POST /api/tables/seed
// export const seedTables = asyncHandler(async (req: Request, res: Response) => {
//   let branchId = getRequestedBranchId(req);

//   if (isManager(req)) {
//     branchId = requireManagerBranch(req);
//   }

//   if (!branchId) {
//     throw new AppError('Branch ID is required', 400);
//   }

//   if (!isValidObjectId(branchId)) {
//     throw new AppError('Invalid branch id.', 400);
//   }

//   const branch = await BranchModel.findById(branchId);
//   if (!branch) {
//     throw new AppError('Branch not found', 404);
//   }

//   const existingCount = await TableModel.countDocuments({ branchId });

//   if (existingCount > 0) {
//     return res.status(200).json({
//       success: true,
//       message: 'Tables already seeded for this branch.',
//     });
//   }

//   const initialTables = [
//     { tableNumber: 1, capacity: 2, type: 'couple' },
//     { tableNumber: 2, capacity: 2, type: 'couple' },
//     { tableNumber: 3, capacity: 4, type: 'friends' },
//     { tableNumber: 4, capacity: 4, type: 'friends' },
//     { tableNumber: 5, capacity: 6, type: 'family' },
//     { tableNumber: 6, capacity: 6, type: 'family' },
//     { tableNumber: 7, capacity: 8, type: 'family' },
//     { tableNumber: 8, capacity: 4, type: 'business' },
//     { tableNumber: 9, capacity: 2, type: 'couple' },
//     { tableNumber: 10, capacity: 4, type: 'friends' },
//   ];

//   await TableModel.insertMany(
//     initialTables.map((table) => ({
//       ...table,
//       branchId,
//     })),
//   );

//   return res.status(201).json({
//     success: true,
//     message: '10 initial tables seeded successfully.',
//   });
// });

// // GET /api/tables/status
// export const getTablesWithStatus = asyncHandler(
//   async (req: Request, res: Response) => {
//     const { date } = req.query;

//     const targetDate = date ? new Date(date as string) : new Date();
//     targetDate.setHours(0, 0, 0, 0);

//     const dayEnd = new Date(targetDate);
//     dayEnd.setHours(23, 59, 59, 999);

//     const now = new Date();
//     const earlyGraceMs = 15 * 60 * 1000;
//     const lateGraceMs = 15 * 60 * 1000;

//     const branchScopeId = resolveBranchScope(req);

//     const tableQuery: any = { isActive: true };
//     const bookingQuery: any = {
//       date: { $gte: targetDate, $lte: dayEnd },
//       status: { $in: ['pending', 'confirmed', 'seated'] },
//     };
//     const orderQuery: any = {
//       orderType: 'dinein',
//       orderStatus: {
//         $in: ['CREATED', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED'],
//       },
//     };

//     if (branchScopeId) {
//       tableQuery.branchId = branchScopeId;
//       bookingQuery.branchId = branchScopeId;
//       orderQuery.branchId = branchScopeId;
//     }

//     const [tables, bookings, orders] = await Promise.all([
//       TableModel.find(tableQuery)
//         .populate('branchId', 'name city')
//         .sort({ tableNumber: 1 }),
//       TableBookingModel.find(bookingQuery).populate('table').sort({ time: 1 }),
//       OrderModel.find(orderQuery).select(
//         'orderCode tableNumber orderStatus customerName createdAt branchId',
//       ),
//     ]);

//     const result = tables.map((table) => {
//       const tableBookings = bookings.filter((booking: any) => {
//         const bookingTableId =
//           typeof booking.table === 'object'
//             ? booking.table?._id?.toString()
//             : booking.table?.toString();

//         return bookingTableId === table._id.toString();
//       });

//       const activeOrder = orders.find(
//         (order: any) =>
//           String(order.tableNumber) === String(table.tableNumber) &&
//           String(order.branchId) === String(table.branchId?._id || table.branchId),
//       );

//       let status: 'available' | 'reserved' | 'occupied' | 'no_show' = 'available';

//       const currentReservation = tableBookings.find((booking: any) => {
//         const start = buildDateTime(booking.date, booking.time);
//         const end = new Date(start.getTime() + (booking.duration || 60) * 60000);

//         const reservationStart = new Date(start.getTime() - earlyGraceMs);
//         const reservationEnd = new Date(end.getTime() + lateGraceMs);

//         return now >= reservationStart && now <= reservationEnd;
//       });

//       const expiredReservation = tableBookings.find((booking: any) => {
//         const start = buildDateTime(booking.date, booking.time);
//         const end = new Date(start.getTime() + (booking.duration || 60) * 60000);

//         const reservationEnd = new Date(end.getTime() + lateGraceMs);

//         return (
//           now > reservationEnd &&
//           booking.status !== 'completed' &&
//           booking.status !== 'cancelled'
//         );
//       });

//       if (activeOrder) {
//         status = 'occupied';
//       } else if (currentReservation) {
//         status = currentReservation.status === 'seated' ? 'occupied' : 'reserved';
//       } else if (expiredReservation) {
//         status = 'no_show';
//       } else {
//         status = 'available';
//       }

//       return {
//         ...table.toObject(),
//         status,
//         bookings: tableBookings.map((booking: any) => ({
//           bookingId: booking._id,
//           name: booking.name,
//           guests: booking.guests,
//           time: booking.time,
//           status: booking.status,
//           duration: booking.duration,
//           specialRequest: booking.specialRequest,
//         })),
//         currentOrder: activeOrder
//           ? {
//               orderCode: activeOrder.orderCode,
//               orderStatus: activeOrder.orderStatus,
//               customerName: activeOrder.customerName,
//             }
//           : null,
//       };
//     });

//     return res.status(200).json({
//       success: true,
//       data: result,
//     });
//   },
// );




import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';
import TableModel from '../models/Table';
import TableBookingModel from '../models/TableBooking';
import OrderModel from '../modules/order/order.model';
import BranchModel from '../models/Branch';


const toId = (value:any):string=>{

    if(!value) return '';

    if(typeof value === 'string'){
        return value.trim();
    }

    if(typeof value === 'object'){

        if(value._id){
            return String(value._id);
        }

        if(value.id){
            return String(value.id);
        }
    }


    return String(value).trim();

};



const isValidObjectId = (id:string)=>{

    return mongoose.Types.ObjectId.isValid(id);

};



const getUser = (req:Request)=>{

    return (req as any).user;

};



const getRole = (req:Request)=>{

    return String(
        getUser(req)?.role || ''
    ).toLowerCase();

};



const getUserBranchId = (req:Request)=>{

    return toId(
        getUser(req)?.branchId
    );

};



const isAdmin = (req:Request)=>{

    return getRole(req)==='admin';

};



const isLockedRole = (req:Request)=>{

    return [
        'manager',
        'waiter',
        'kitchen',
        'chef',
        'delivery',
        'cashier',
        'cleaner',
        'security',
        'other'
    ].includes(getRole(req));

};



const requireAssignedBranch = (req:Request)=>{


    const branchId =
        getUserBranchId(req);



    if(!branchId){

        throw new AppError(
            'No branch assigned to this account.',
            403
        );

    }



    if(!isValidObjectId(branchId)){

        throw new AppError(
            'Invalid assigned branch.',
            400
        );

    }



    return branchId;

};



const getRequestedBranchId = (req:Request)=>{


    const value =
        req.query.branchId ??
        req.body.branchId ??
        '';



    const branchId =
        toId(value);



    if(
        !branchId ||
        branchId === 'all'
    ){

        return '';

    }



    return branchId;

};



/**
 * Branch security resolver
 *
 * Admin:
 *  - can select any branch
 *
 * Manager/Waiter/Staff:
 *  - always own branch
 *
 */
const resolveBranchScope = (req:Request)=>{


    // ADMIN
    if(isAdmin(req)){


        const selected =
            getRequestedBranchId(req);



        if(!selected){

            return '';

        }



        if(!isValidObjectId(selected)){

            throw new AppError(
                'Invalid branch id.',
                400
            );

        }



        return selected;

    }



    // ALL STAFF
    if(isLockedRole(req)){


        return requireAssignedBranch(req);


    }



    return '';

};



const buildDateTime=(date:Date,time:string)=>{


    const dt =
        new Date(date);



    const [
        hour,
        minute
    ] =
    time.split(':')
    .map(Number);



    dt.setHours(
        hour,
        minute,
        0,
        0
    );


    return dt;

};


// GET ALL TABLES

export const getAllTables = asyncHandler(
async(req:Request,res:Response)=>{


    const query:any={};



    const branchId =
        resolveBranchScope(req);



    if(branchId){

        query.branchId =
            branchId;

    }



    const tables =
        await TableModel.find(query)
        .populate(
            'branchId',
            'name location city totalCapacity'
        )
        .sort({
            tableNumber:1
        });



    res.status(200).json({

        success:true,

        data:tables

    });


});


// CREATE TABLE

export const createTable = asyncHandler(
async(req:Request,res:Response)=>{


    const {
        tableNumber,
        capacity,
        type
    } = req.body;



    const branchId =
        resolveBranchScope(req);



    if(!branchId){

        throw new AppError(
            'Branch required.',
            400
        );

    }



    const branch =
        await BranchModel.findById(branchId);



    if(!branch){

        throw new AppError(
            'Branch not found.',
            404
        );

    }



    const number =
        Number(tableNumber);



    const cap =
        Number(capacity);



    if(number < 1){

        throw new AppError(
            'Invalid table number.',
            400
        );

    }



    if(cap < 1){

        throw new AppError(
            'Invalid capacity.',
            400
        );

    }



    const exists =
        await TableModel.findOne({

            branchId,

            tableNumber:number

        });



    if(exists){

        throw new AppError(
            'Table already exists.',
            400
        );

    }



    const tables =
        await TableModel.find({
            branchId
        });



    const used =
        tables.reduce(
            (a,b)=>
            a+b.capacity,
            0
        );



    if(
        used + cap >
        branch.totalCapacity
    ){

        throw new AppError(
            'Branch capacity exceeded.',
            400
        );

    }




    const table =
        await TableModel.create({

            tableNumber:number,

            capacity:cap,

            type,

            branchId,

            isActive:true

        });



    res.status(201).json({

        success:true,

        message:
        'Table created successfully',

        data:table

    });



});

// UPDATE TABLE

export const updateTable =
asyncHandler(
async(
req:Request,
res:Response,
next:NextFunction
)=>{


const table =
await TableModel.findById(req.params.id);



if(!table){

 return next(
 new AppError(
 'Table not found',
 404
 )
 );

}



const userBranch =
resolveBranchScope(req);



if(
 userBranch &&
 String(table.branchId)!==
 String(userBranch)
){

 return next(
 new AppError(
 'Access denied for this branch.',
 403
 )
 );

}



const branchId =
userBranch ||
String(table.branchId);



const updated =
await TableModel.findByIdAndUpdate(

req.params.id,

{

tableNumber:
req.body.tableNumber ??
table.tableNumber,


capacity:
req.body.capacity ??
table.capacity,


type:
req.body.type ??
table.type,


branchId,


isActive:
req.body.isActive ??
table.isActive


},

{
new:true
}

);



res.json({

success:true,

message:
'Table updated successfully',

data:updated

});


});

// DELETE TABLE


export const deleteTable =
asyncHandler(
async(
req:Request,
res:Response,
next:NextFunction
)=>{


const table =
await TableModel.findById(
req.params.id
);



if(!table){

return next(
new AppError(
'Table not found',
404
)
);

}



const branchId =
resolveBranchScope(req);



if(
branchId &&
String(table.branchId)!==
String(branchId)
){

return next(
new AppError(
'Access denied.',
403
)
);

}



await TableModel.findByIdAndDelete(
req.params.id
);



res.json({

success:true,

message:
'Table deleted successfully'

});


});


// SEED TABLES

export const seedTables =
asyncHandler(
async(req:Request,res:Response)=>{


const branchId =
resolveBranchScope(req);



if(!branchId){

throw new AppError(
'Branch required',
400
);

}



const count =
await TableModel.countDocuments({
branchId
});



if(count){

return res.json({

success:true,

message:
'Tables already exist'

});

}



const tables=[

1,2,3,4,5,6,7,8,9,10

].map(n=>({

tableNumber:n,

capacity:4,

type:'family',

branchId

}));



await TableModel.insertMany(tables);



res.status(201).json({

success:true,

message:
'Tables seeded'

});


});


// // GET /api/tables/status
export const getTablesWithStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { date } = req.query;

    const targetDate = date ? new Date(date as string) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);

    const now = new Date();
    const earlyGraceMs = 15 * 60 * 1000;
    const lateGraceMs = 15 * 60 * 1000;

    // const branchScopeId = resolveBranchScope(req);
    const branchScopeId = resolveBranchScope(req);

    const tableQuery: any = { isActive: true };
    const bookingQuery: any = {
      date: { $gte: targetDate, $lte: dayEnd },
      status: { $in: ['pending', 'confirmed', 'seated'] },
    };
    const orderQuery: any = {
      orderType: 'dinein',
      orderStatus: {
        $in: ['CREATED', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED'],
      },
    };

    if (branchScopeId) {
      tableQuery.branchId = branchScopeId;
      bookingQuery.branchId = branchScopeId;
      orderQuery.branchId = branchScopeId;
    }

    const [tables, bookings, orders] = await Promise.all([
      TableModel.find(tableQuery)
        .populate('branchId', 'name city')
        .sort({ tableNumber: 1 }),
      TableBookingModel.find(bookingQuery).populate('table').sort({ time: 1 }),
      OrderModel.find(orderQuery).select(
        'orderCode tableNumber orderStatus customerName createdAt branchId',
      ),
    ]);

    const result = tables.map((table) => {
      const tableBookings = bookings.filter((booking: any) => {
        const bookingTableId =
          typeof booking.table === 'object'
            ? booking.table?._id?.toString()
            : booking.table?.toString();

        return bookingTableId === table._id.toString();
      });

      const activeOrder = orders.find(
        (order: any) =>
          String(order.tableNumber) === String(table.tableNumber) &&
          String(order.branchId) === String(table.branchId?._id || table.branchId),
      );

      let status: 'available' | 'reserved' | 'occupied' | 'no_show' = 'available';

      const currentReservation = tableBookings.find((booking: any) => {
        const start = buildDateTime(booking.date, booking.time);
        const end = new Date(start.getTime() + (booking.duration || 60) * 60000);

        const reservationStart = new Date(start.getTime() - earlyGraceMs);
        const reservationEnd = new Date(end.getTime() + lateGraceMs);

        return now >= reservationStart && now <= reservationEnd;
      });

      const expiredReservation = tableBookings.find((booking: any) => {
        const start = buildDateTime(booking.date, booking.time);
        const end = new Date(start.getTime() + (booking.duration || 60) * 60000);

        const reservationEnd = new Date(end.getTime() + lateGraceMs);

        return (
          now > reservationEnd &&
          booking.status !== 'completed' &&
          booking.status !== 'cancelled'
        );
      });

      if (activeOrder) {
        status = 'occupied';
      } else if (currentReservation) {
        status = currentReservation.status === 'seated' ? 'occupied' : 'reserved';
      } else if (expiredReservation) {
        status = 'no_show';
      } else {
        status = 'available';
      }

      return {
        ...table.toObject(),
        status,
        bookings: tableBookings.map((booking: any) => ({
          bookingId: booking._id,
          name: booking.name,
          guests: booking.guests,
          time: booking.time,
          status: booking.status,
          duration: booking.duration,
          specialRequest: booking.specialRequest,
        })),
        currentOrder: activeOrder
          ? {
              orderCode: activeOrder.orderCode,
              orderStatus: activeOrder.orderStatus,
              customerName: activeOrder.customerName,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  },
);