// import api from '../config/api';
// import { ApiResponse } from '../types';

// // export interface ReportFilters {
// //   fromDate?: string;
// //   toDate?: string;
// //   orderType?: 'dinein' | 'takeaway' | 'online';
// //   paymentMethod?: 'COD' | 'STRIPE' | 'BANK';
// // }

// //note: test code
// export interface ReportFilters {
//     fromDate?: Date | string | null;
//     toDate?: Date | string | null;
//     orderType?: string | null;
//     paymentMethod?: string | null;
//     branchId?: string | null; // 👈 This was missing
// }

// export interface SalesReportData {
//   summary: {
//     totalSales: number;
//     subTotal: number;
//     tax: number;
//     deliveryFee: number;
//     discountAmount: number;
//     totalCost: number;
//     profit: number;
//     orderCount: number;
//   };
//   trend: Array<{
//     date: string;
//     revenue: number;
//     orders: number;
//   }>;
// }

// export interface InventoryBatchReportItem {
//   _id: string;
//   name: string;
//   sku: string;
//   batchId: string;
//   remainingQty: number;
//   costPrice: number;
//   createdAt: string;
//   totalValue: number;
// }

// export interface ProductReportData {
//   productId: string;
//   productName: string;
//   quantitySold: number;
//   revenueGenerated: number;
//   cogs: number;
//   netProfit: number;
// }

// export interface PaymentReportData {
//   paymentMethod: string;
//   totalAmount: number;
//   orderCount: number;
// }

// export interface KitchenReportData {
//   averagePrepTime: number;
//   maxPrepTime: number;
//   minPrepTime: number;
//   totalKitchenOrders: number;
// }

// export interface FraudReportData {
//   auditLogs: Array<{
//     _id: string;
//     action: string;
//     performedBy: {
//       _id: string;
//       name: string;
//       email: string;
//       role: string;
//     };
//     resourceType: string;
//     resourceId: string;
//     details: {
//       oldValue?: any;
//       newValue?: any;
//       message?: string;
//     };
//     timestamp: string;
//   }>;
//   suspiciousDiscounts: Array<{
//     _id: string;
//     orderCode: string;
//     customerName?: string;
//     subTotal: number;
//     discountAmount: number;
//     totalAmount: number;
//     paymentStatus: string;
//     orderStatus: string;
//     createdBy?: {
//       _id: string;
//       name: string;
//       email: string;
//       role: string;
//     };
//     discountRatio: number;
//   }>;
//   cancellationsByUser: Array<{
//     user?: {
//       _id: string;
//       name: string;
//       email: string;
//       role: string;
//     };
//     cancelledCount: number;
//     lostRevenue: number;
//   }>;
// }

// export const reportsService = {
//   fetchSalesReport: async (filters?: ReportFilters): Promise<SalesReportData> => {
//     const response = await api.get<ApiResponse<SalesReportData>>('/reports/sales', { params: filters });
//     return response.data.data;
//   },

//   fetchProductReport: async (filters?: ReportFilters): Promise<ProductReportData[]> => {
//     const response = await api.get<ApiResponse<ProductReportData[]>>('/reports/products', { params: filters });
//     return response.data.data;
//   },

//   fetchPaymentReport: async (filters?: ReportFilters): Promise<PaymentReportData[]> => {
//     const response = await api.get<ApiResponse<PaymentReportData[]>>('/reports/payments', { params: filters });
//     return response.data.data;
//   },

//   fetchKitchenReport: async (filters?: ReportFilters): Promise<KitchenReportData> => {
//     const response = await api.get<ApiResponse<KitchenReportData>>('/reports/kitchen', { params: filters });
//     return response.data.data;
//   },

//   fetchFraudReport: async (filters?: ReportFilters): Promise<FraudReportData> => {
//     const response = await api.get<ApiResponse<FraudReportData>>('/reports/fraud', { params: filters });
//     return response.data.data;
//   },

//   fetchInventoryBatchReport: async (): Promise<InventoryBatchReportItem[]> => {
//     const response = await api.get<ApiResponse<InventoryBatchReportItem[]>>('/reports/inventory-batch');
//     return response.data.data;
//   }
// };



import api from '../config/api';
import { ApiResponse } from '../types';



export interface ReportFilters {

  branchId?: string | null;

  fromDate?: Date | string | null;

  toDate?: Date | string | null;

  orderType?: string | null;

  paymentMethod?: string | null;

}



export interface SalesReportData {

  summary:{
    totalSales:number;
    subTotal:number;
    tax:number;
    deliveryFee:number;
    discountAmount:number;
    totalCost:number;
    profit:number;
    orderCount:number;
  };


  trend:Array<{

    date:string;

    revenue:number;

    orders:number;

  }>;

}




export interface ProductReportData {

  productId:string;

  productName:string;

  quantitySold:number;

  revenueGenerated:number;

  cogs:number;

  netProfit:number;

}




export interface PaymentReportData {

  paymentMethod:string;

  totalAmount:number;

  orderCount:number;

}




export interface KitchenReportData {

  averagePrepTime:number;

  maxPrepTime:number;

  minPrepTime:number;

  totalKitchenOrders:number;

}





export interface FraudReportData {

 auditLogs:Array<{

  _id:string;

  action:string;

  performedBy:{
    _id:string;
    name:string;
    email:string;
    role:string;
  };


  resourceType:string;

  resourceId:string;

  details:{
    oldValue?:unknown;
    newValue?:unknown;
    message?:string;
  };


  timestamp:string;

 }>;



suspiciousDiscounts:Array<{

  _id:string;

  orderCode:string;

  customerName?:string;


  subTotal:number;


  discountAmount:number;


  totalAmount:number;


  paymentStatus:string;


  orderStatus:string;



  createdBy?:{

    _id:string;

    name:string;

    email:string;

    role:string;

  };



  discountRatio:number;


}>;



}





export interface InventoryBatchReportItem {

 _id:string;

 name:string;

 sku:string;

 batchId:string;

 remainingQty:number;

 costPrice:number;

 createdAt:string;

 totalValue:number;

}





const buildParams=(

filters?:ReportFilters

)=>{


const params:any={};



if(filters?.branchId)

params.branchId=filters.branchId;



if(filters?.fromDate)

params.fromDate =

filters.fromDate instanceof Date

?

filters.fromDate.toISOString()

:

filters.fromDate;



if(filters?.toDate)

params.toDate =

filters.toDate instanceof Date

?

filters.toDate.toISOString()

:

filters.toDate;



if(filters?.orderType)

params.orderType =
filters.orderType;



if(filters?.paymentMethod)

params.paymentMethod =
filters.paymentMethod;



return params;

};









export const reportsService={




fetchSalesReport:async(

filters?:ReportFilters

):Promise<SalesReportData>=>{


const response = await api.get<
ApiResponse<SalesReportData>
>(

'/reports/sales',

{

params:buildParams(filters)

}

);



return response.data.data;

},







fetchProductReport:async(

filters?:ReportFilters

):Promise<ProductReportData[]>=>{


const response =
await api.get<
ApiResponse<ProductReportData[]>
>(


'/reports/products',

{

params:buildParams(filters)

}


);



return response.data.data || [];

},









fetchPaymentReport:async(

filters?:ReportFilters

):Promise<PaymentReportData[]>=>{


const response =
await api.get<
ApiResponse<PaymentReportData[]>
>(


'/reports/payments',

{

params:buildParams(filters)

}


);



return response.data.data || [];

},







fetchKitchenReport:async(

filters?:ReportFilters

):Promise<KitchenReportData>=>{


const response =
await api.get<
ApiResponse<KitchenReportData>
>(


'/reports/kitchen',

{

params:buildParams(filters)

}


);



return response.data.data;

},







fetchFraudReport:async(

filters?:ReportFilters

):Promise<FraudReportData>=>{


const response =
await api.get<
ApiResponse<FraudReportData>
>(


'/reports/fraud',

{

params:buildParams(filters)

}


);



return response.data.data;

},







fetchInventoryBatchReport:async(

branchId?:string

):Promise<InventoryBatchReportItem[]>=>{


const response =
await api.get<
ApiResponse<InventoryBatchReportItem[]>
>(


'/reports/inventory-batch',

{

params:{
branchId
}

}


);



return response.data.data || [];

}




};