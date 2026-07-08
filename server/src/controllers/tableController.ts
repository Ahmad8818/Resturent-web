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