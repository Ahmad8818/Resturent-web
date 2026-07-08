// import { z } from 'zod';

// const mongoIdRegex = /^[0-9a-fA-F]{24}$/;
// const mongoIdSchema = z.string().regex(mongoIdRegex, 'Invalid MongoDB ObjectId format');

// const dealItemValidationSchema = z.object({
//     productId: mongoIdSchema,
//     quantity: z.number().int().positive('Quantity must be at least 1'),
//     isFree: z.boolean().default(false)
// });

// export const createDealSchema = z.object({
//     name: z.string().min(1, 'Name is required').max(100, 'Name cannot exceed 100 characters'),
//     description: z.string().min(1, 'Description is required').max(500, 'Description cannot exceed 500 characters'),
//     restaurantId: mongoIdSchema.optional(), // Can be inferred from user token
//     branchIds: z.array(mongoIdSchema).min(1, 'At least one branch is required'),
//     type: z.enum(['COMBO', 'PERCENTAGE', 'FIXED', 'BUY_GET', 'COUPON']),
//     status: z.enum(['ACTIVE', 'INACTIVE', 'EXPIRED']).default('ACTIVE'),
//     items: z.array(dealItemValidationSchema).optional(),
//     couponCode: z.string().uppercase().trim().optional(),
//     discountValue: z.number().min(0, 'Discount value cannot be negative').optional(),
//     buyQty: z.number().int().positive('Buy quantity must be positive').optional(),
//     getQty: z.number().int().positive('Get quantity must be positive').optional(),
//     sellingPrice: z.number().min(0, 'Selling price cannot be negative'),
//     startDate: z.string().datetime({ precision: 3 }).or(z.string().date()).optional().transform(val => val ? new Date(val) : undefined),
//     endDate: z.string().datetime({ precision: 3 }).or(z.string().date()).optional().transform(val => val ? new Date(val) : undefined),
//     startTime: z.string().regex(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be HH:MM format').optional(),
//     endTime: z.string().regex(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, 'End time must be HH:MM format').optional(),
//     daysOfWeek: z.array(z.number().min(0).max(6)).optional()
// }).refine((data) => {
//     if (data.type === 'COMBO' && (!data.items || data.items.length === 0)) {
//         return false;
//     }
//     return true;
// }, {
//     message: 'Combo deals must contain at least one product item',
//     path: ['items']
// }).refine((data) => {
//     if (data.type === 'COUPON' && !data.couponCode) {
//         return false;
//     }
//     return true;
// }, {
//     message: 'Coupon code is required for COUPON deals',
//     path: ['couponCode']
// }).refine((data) => {
//     if ((data.type === 'PERCENTAGE' || data.type === 'FIXED') && (data.discountValue === undefined || data.discountValue === null)) {
//         return false;
//     }
//     return true;
// }, {
//     message: 'Discount value is required for percentage and fixed discount deals',
//     path: ['discountValue']
// }).refine((data) => {
//     if (data.type === 'PERCENTAGE' && data.discountValue !== undefined && (data.discountValue < 0 || data.discountValue > 100)) {
//         return false;
//     }
//     return true;
// }, {
//     message: 'Percentage discount must be between 0 and 100',
//     path: ['discountValue']
// }).refine((data) => {
//     if (data.type === 'BUY_GET' && (!data.buyQty || !data.getQty)) {
//         return false;
//     }
//     return true;
// }, {
//     message: 'Buy quantity and Get quantity are required for BUY_GET deals',
//     path: ['buyQty']
// }).refine((data) => {
//     if (data.startDate && data.endDate && data.startDate > data.endDate) {
//         return false;
//     }
//     return true;
// }, {
//     message: 'Start date must be before end date',
//     path: ['endDate']
// });

// export const updateDealSchema = createDealSchema.partial().refine((data) => {
//     if (data.startDate && data.endDate && data.startDate > data.endDate) {
//         return false;
//     }
//     return true;
// }, {
//     message: 'Start date must be before end date',
//     path: ['endDate']
// });

// export const queryDealSchema = z.object({
//     branchId: mongoIdSchema.optional(),
//     status: z.enum(['ACTIVE', 'INACTIVE', 'EXPIRED']).optional(),
//     type: z.enum(['COMBO', 'PERCENTAGE', 'FIXED', 'BUY_GET', 'COUPON']).optional(),
//     startDate: z.string().optional(),
//     endDate: z.string().optional(),
//     page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1),
//     limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 10),
//     search: z.string().optional()
// });


// import { z } from 'zod';

// const mongoIdRegex = /^[0-9a-fA-F]{24}$/;
// const mongoIdSchema = z.string().regex(mongoIdRegex, 'Invalid MongoDB ObjectId format');

// const dealItemValidationSchema = z.object({
//     productId: mongoIdSchema,
//     quantity: z.number().int().positive('Quantity must be at least 1'),
//     isFree: z.boolean().default(false)
// });

// // 1. EXTRACTION: Pure object shape without refinements
// const baseDealSchema = z.object({
//     name: z.string().min(1, 'Name is required').max(100, 'Name cannot exceed 100 characters'),
//     description: z.string().min(1, 'Description is required').max(500, 'Description cannot exceed 500 characters'),
//     restaurantId: mongoIdSchema.optional(), // Can be inferred from user token
//     branchIds: z.array(mongoIdSchema).min(1, 'At least one branch is required'),
//     type: z.enum(['COMBO', 'PERCENTAGE', 'FIXED', 'BUY_GET', 'COUPON']),
//     status: z.enum(['ACTIVE', 'INACTIVE', 'EXPIRED']).default('ACTIVE'),
//     items: z.array(dealItemValidationSchema).optional(),
//     couponCode: z.string().uppercase().trim().optional(),
//     discountValue: z.number().min(0, 'Discount value cannot be negative').optional(),
//     buyQty: z.number().int().positive('Buy quantity must be positive').optional(),
//     getQty: z.number().int().positive('Get quantity must be positive').optional(),
//     sellingPrice: z.number().min(0, 'Selling price cannot be negative'),
//     startDate: z.string().datetime({ precision: 3 }).or(z.string().date()).optional().transform(val => val ? new Date(val) : undefined),
//     endDate: z.string().datetime({ precision: 3 }).or(z.string().date()).optional().transform(val => val ? new Date(val) : undefined),
//     startTime: z.string().regex(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be HH:MM format').optional(),
//     endTime: z.string().regex(/^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, 'End time must be HH:MM format').optional(),
//     daysOfWeek: z.array(z.number().min(0).max(6)).optional()
// });

// // 2. CREATE SCHEMA: Chain refinements onto the base schema
// export const createDealSchema = baseDealSchema
//     .refine((data) => {
//         if (data.type === 'COMBO' && (!data.items || data.items.length === 0)) {
//             return false;
//         }
//         return true;
//     }, {
//         message: 'Combo deals must contain at least one product item',
//         path: ['items']
//     })
//     .refine((data) => {
//         if (data.type === 'COUPON' && !data.couponCode) {
//             return false;
//         }
//         return true;
//     }, {
//         message: 'Coupon code is required for COUPON deals',
//         path: ['couponCode']
//     })
//     .refine((data) => {
//         if ((data.type === 'PERCENTAGE' || data.type === 'FIXED') && (data.discountValue === undefined || data.discountValue === null)) {
//             return false;
//         }
//         return true;
//     }, {
//         message: 'Discount value is required for percentage and fixed discount deals',
//         path: ['discountValue']
//     })
//     .refine((data) => {
//         if (data.type === 'PERCENTAGE' && data.discountValue !== undefined && (data.discountValue < 0 || data.discountValue > 100)) {
//             return false;
//         }
//         return true;
//     }, {
//         message: 'Percentage discount must be between 0 and 100',
//         path: ['discountValue']
//     })
//     .refine((data) => {
//         if (data.type === 'BUY_GET' && (!data.buyQty || !data.getQty)) {
//             return false;
//         }
//         return true;
//     }, {
//         message: 'Buy quantity and Get quantity are required for BUY_GET deals',
//         path: ['buyQty']
//     })
//     .refine((data) => {
//         if (data.startDate && data.endDate && data.startDate > data.endDate) {
//             return false;
//         }
//         return true;
//     }, {
//         message: 'Start date must be before end date',
//         path: ['endDate']
//     });

// // 3. UPDATE SCHEMA: Call .partial() safely on the pure base schema
// export const updateDealSchema = baseDealSchema.partial().refine((data) => {
//     if (data.startDate && data.endDate && data.startDate > data.endDate) {
//         return false;
//     }
//     return true;
// }, {
//     message: 'Start date must be before end date',
//     path: ['endDate']
// });

// // Query schema remains unchanged
// export const queryDealSchema = z.object({
//     branchId: mongoIdSchema.optional(),
//     status: z.enum(['ACTIVE', 'INACTIVE', 'EXPIRED']).optional(),
//     type: z.enum(['COMBO', 'PERCENTAGE', 'FIXED', 'BUY_GET', 'COUPON']).optional(),
//     startDate: z.string().optional(),
//     endDate: z.string().optional(),
//     page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1),
//     limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 10),
//     search: z.string().optional()
// });

import { z } from 'zod';

const mongoIdRegex = /^[0-9a-fA-F]{24}$/;

const mongoIdSchema = z
    .string()
    .regex(mongoIdRegex, 'Invalid MongoDB ObjectId format');


// ---------- FORM DATA CONVERSION ----------

const numberSchema = z.coerce.number();

const positiveIntSchema = z.coerce
    .number()
    .int()
    .positive('Value must be greater than 0');


const booleanSchema = z.preprocess(
    (val) => {
        if (typeof val === "boolean") return val;

        if (val === "true") return true;

        if (val === "false") return false;

        return val;
    },
    z.boolean()
);


// ---------- DATE HANDLING ----------

// const dateSchema = z
//     .string()
//     .transform((val)=>{

//         const date = new Date(val);


//         if(isNaN(date.getTime())){
//             throw new Error("Invalid date");
//         }


//         return date;

//     });

const dateSchema = z
    .string()
    .transform((val)=>{

        if(!val){
            return undefined;
        }


        // Handle ISO datetime
        if(val.includes("T")){

            return val.split("T")[0];

        }


        // Handle Date object string
        const date = new Date(val);


        if(!isNaN(date.getTime())){

            return date
            .toISOString()
            .split("T")[0];

        }


        return val;


    })
    .refine((val)=>{

        if(!val) return true;


        return /^\d{4}-\d{2}-\d{2}$/.test(val);


    },{
        message:"Date must be YYYY-MM-DD"
    });

// ---------- DEAL ITEM ----------

const dealItemValidationSchema = z.object({

    productId: mongoIdSchema,


    quantity: positiveIntSchema,


    isFree: booleanSchema
        .default(false)

});




// ---------- BASE DEAL SCHEMA ----------


const baseDealSchema = z.object({


    name: z
        .string()
        .min(1,'Name is required')
        .max(100,'Name cannot exceed 100 characters'),



    description: z
        .string()
        .min(1,'Description is required')
        .max(500,'Description cannot exceed 500 characters'),



    restaurantId:
        mongoIdSchema.optional(),



    branchIds:
        z.array(mongoIdSchema)
        .min(1,'At least one branch is required'),



    type:
        z.enum([
            'COMBO',
            'PERCENTAGE',
            'FIXED',
            'BUY_GET',
            'COUPON'
        ]),



    status:
        z.enum([
            'ACTIVE',
            'INACTIVE',
            'EXPIRED'
        ])
        .default('ACTIVE'),



    items:
        z.array(dealItemValidationSchema)
        .optional(),



    couponCode:
        z.string()
        .uppercase()
        .trim()
        .optional(),



    discountValue:
        numberSchema
        .min(0,'Discount cannot be negative')
        .optional(),



    buyQty:
        positiveIntSchema
        .optional(),



    getQty:
        positiveIntSchema
        .optional(),



    sellingPrice:
        numberSchema
        .min(0,'Selling price cannot be negative'),



    startDate:
        dateSchema
        .optional(),



    endDate:
        dateSchema
        .optional(),



    startTime:
        z.string()
        .regex(
            /^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/,
            'Start time must be HH:MM format'
        )
        .optional(),



    endTime:
        z.string()
        .regex(
            /^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/,
            'End time must be HH:MM format'
        )
        .optional(),



    daysOfWeek:

        z.array(
            z.coerce.number()
            .min(0)
            .max(6)
        )
        .optional()


});




// ---------- CREATE DEAL ----------


export const createDealSchema = baseDealSchema



.refine((data)=>{


    if(
        data.type === "COMBO" &&
        (!data.items || data.items.length === 0)
    ){

        return false;

    }


    return true;


},{
    message:"Combo deals must contain at least one product item",

    path:["items"]

})




.refine((data)=>{


    if(
        data.type === "COUPON" &&
        !data.couponCode
    ){

        return false;

    }


    return true;


},{
    message:"Coupon code is required for COUPON deals",

    path:["couponCode"]

})





.refine((data)=>{


    if(

        (
            data.type === "PERCENTAGE" ||
            data.type === "FIXED"

        )
        &&
        data.discountValue === undefined

    ){

        return false;

    }


    return true;


},{
    message:"Discount value is required",

    path:["discountValue"]

})





.refine((data)=>{


    if(

        data.type === "PERCENTAGE" &&

        data.discountValue !== undefined &&

        data.discountValue > 100

    ){

        return false;

    }


    return true;


},{
    message:"Percentage discount must be between 0 and 100",

    path:["discountValue"]

})





.refine((data)=>{


    if(

        data.type === "BUY_GET" &&

        (!data.buyQty || !data.getQty)

    ){

        return false;

    }


    return true;


},{
    message:"Buy quantity and Get quantity are required",

    path:["buyQty"]

})





// .refine((data)=>{


//     if(
//         !data.startDate ||
//         !data.endDate
//     ){

//         return true;

//     }



//     return (

//         data.startDate.getTime()

//         <=

//         data.endDate.getTime()

//     );



// },{
//     message:"Start date must be before end date",

//     path:["endDate"]

// });




// ---------- UPDATE ----------

.refine((data)=>{


    if(
        !data.startDate ||
        !data.endDate
    ){
        return true;
    }


    return data.startDate <= data.endDate;


},{
    message:"Start date must be before end date",
    path:["endDate"]
})

export const updateDealSchema =

baseDealSchema
.partial()

// .refine((data)=>{


//     if(
//         !data.startDate ||
//         !data.endDate
//     ){

//         return true;

//     }



//     return (

//         data.startDate.getTime()

//         <=

//         data.endDate.getTime()

//     );



// },{
//     message:"Start date must be before end date",

//     path:["endDate"]

// });




// ---------- QUERY ----------

.refine((data)=>{


    if(
        !data.startDate ||
        !data.endDate
    ){
        return true;
    }


    return data.startDate <= data.endDate;


},{
    message:"Start date must be before end date",
    path:["endDate"]
})

export const queryDealSchema = z.object({


    branchId:
        mongoIdSchema.optional(),



    status:
        z.enum([
            'ACTIVE',
            'INACTIVE',
            'EXPIRED'
        ])
        .optional(),



    type:
        z.enum([
            'COMBO',
            'PERCENTAGE',
            'FIXED',
            'BUY_GET',
            'COUPON'
        ])
        .optional(),



    startDate:
        z.string()
        .optional(),



    endDate:
        z.string()
        .optional(),



    page:
        z.coerce
        .number()
        .default(1),



    limit:
        z.coerce
        .number()
        .default(10),



    search:
        z.string()
        .optional()


});