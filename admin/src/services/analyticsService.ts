// import api from '../config/api';
// import { ApiResponse } from '../types';

// export interface AnalyticsFilters {
//   orderType?: 'dinein' | 'takeaway' | 'online';
//   fromDate?: string;
//   toDate?: string;
// }

// export interface AnalyticsOverviewData {
//   overview: {
//     totalRevenue: number;
//     totalCost: number;
//     totalProfit: number;
//     profitMargin: number;
//     totalOrders: number;
//     completedOrdersCount: number;
//   };
//   chartData: Array<{
//     name: string;
//     date: string;
//     revenue: number;
//     cost: number;
//     profit: number;
//   }>;
//   breakdown: Array<{
//     orderType: string;
//     totalOrders: number;
//     totalRevenue: number;
//     averageOrderValue: number;
//   }>;
// }

// export interface TopProduct {
//   productId: string;
//   productName: string;
//   totalSold: number;
//   totalRevenue: number;
//   averagePrice: number;
// }

// export const analyticsService = {
//   fetchAnalyticsOverview: async (filters?: AnalyticsFilters): Promise<AnalyticsOverviewData> => {
//     try {
//       // Build query parameters
//       const params: any = { useCache: true };
//       if (filters?.orderType) params.orderType = filters.orderType;
//       if (filters?.fromDate) params.fromDate = filters.fromDate;
//       if (filters?.toDate) params.toDate = filters.toDate;

//       const response = await api.get<ApiResponse<AnalyticsOverviewData>>(
//         '/analytics/overview',
//         {
//           timeout: 5000,  // 5 second timeout
//           params
//         }
//       );

//       // Validate response data exists
//       if (!response.data.data) {
//         throw new Error('Invalid analytics response - no data returned');
//       }

//       const data = response.data.data;

//       // Ensure all numbers are valid (prevent NaN/negative from breaking UI)
//       data.overview.totalRevenue = Math.max(0, data.overview.totalRevenue || 0);
//       data.overview.totalCost = Math.max(0, data.overview.totalCost || 0);
//       data.overview.totalProfit = data.overview.totalRevenue - data.overview.totalCost;
//       data.overview.profitMargin = data.overview.totalRevenue > 0 
//         ? (data.overview.totalProfit / data.overview.totalRevenue) * 100 
//         : 0;
//       data.overview.totalOrders = Math.max(0, data.overview.totalOrders || 0);
//       data.overview.completedOrdersCount = Math.max(0, data.overview.completedOrdersCount || 0);

//       // Validate chart data
//       if (Array.isArray(data.chartData)) {
//         data.chartData = data.chartData.map(day => ({
//           ...day,
//           revenue: Math.max(0, day.revenue || 0),
//           cost: Math.max(0, day.cost || 0),
//           profit: (day.revenue || 0) - (day.cost || 0)
//         }));
//       } else {
//         data.chartData = [];
//       }

//       // Validate breakdown
//       if (!Array.isArray(data.breakdown)) {
//         data.breakdown = [];
//       }

//       return data;
//     } catch (error) {
//       console.error('Failed to fetch analytics:', error);
//       // Return default data instead of throwing - prevents dashboard crash
//       return {
//         overview: {
//           totalRevenue: 0,
//           totalCost: 0,
//           totalProfit: 0,
//           profitMargin: 0,
//           totalOrders: 0,
//           completedOrdersCount: 0
//         },
//         chartData: [],
//         breakdown: []
//       };
//     }
//   },

//   /**
//    * Fetch top selling products
//    */
//   fetchTopSellingProducts: async (filters?: AnalyticsFilters, limit: number = 10): Promise<TopProduct[]> => {
//     try {
//       const params: any = { limit };
//       if (filters?.orderType) params.orderType = filters.orderType;
//       if (filters?.fromDate) params.fromDate = filters.fromDate;
//       if (filters?.toDate) params.toDate = filters.toDate;

//       const response = await api.get<ApiResponse<TopProduct[]>>(
//         '/analytics/top-products',
//         {
//           timeout: 5000,
//           params
//         }
//       );

//       if (!response.data.data || !Array.isArray(response.data.data)) {
//         return [];
//       }

//       return response.data.data.map(product => ({
//         productId: product.productId,
//         productName: product.productName,
//         totalSold: Math.max(0, product.totalSold || 0),
//         totalRevenue: Math.max(0, product.totalRevenue || 0),
//         averagePrice: Math.max(0, product.averagePrice || 0)
//       }));
//     } catch (error) {
//       console.error('Failed to fetch top products:', error);
//       return [];
//     }
//   },

//   /**
//    * Fetch order type breakdown
//    */
//   fetchOrderTypeBreakdown: async (filters?: AnalyticsFilters) => {
//     try {
//       const params: any = {};
//       if (filters?.fromDate) params.fromDate = filters.fromDate;
//       if (filters?.toDate) params.toDate = filters.toDate;

//       const response = await api.get<ApiResponse<any[]>>(
//         '/analytics/order-type-breakdown',
//         {
//           timeout: 5000,
//           params
//         }
//       );

//       return response.data.data || [];
//     } catch (error) {
//       console.error('Failed to fetch order type breakdown:', error);
//       return [];
//     }
//   }
// };



import api from '../config/api';
import { ApiResponse } from '../types';



export interface AnalyticsFilters {


branchId?:string;


orderType?:
'dinein'
|
'takeaway'
|
'online';



fromDate?:string;


toDate?:string;


}




export interface AnalyticsOverviewData {

overview:{

totalRevenue:number;

totalCost:number;

totalProfit:number;

profitMargin:number;

totalOrders:number;

completedOrdersCount:number;

};



chartData:Array<{

name:string;

date:string;

revenue:number;

orders:number;

cost:number;

profit:number;

}>;



breakdown:Array<{

orderType:string;

totalOrders:number;

totalRevenue:number;

averageOrderValue:number;

}>;


}





export interface TopProduct {


productId:string;

productName:string;

totalSold:number;

totalRevenue:number;

averagePrice:number;


}





const buildParams=(filters?:AnalyticsFilters)=>{


const params:any={

useCache:false

};



if(filters?.branchId)

params.branchId =
filters.branchId;



if(filters?.orderType)

params.orderType =
filters.orderType;



if(filters?.fromDate)

params.fromDate =
filters.fromDate;



if(filters?.toDate)

params.toDate =
filters.toDate;



return params;


};





export const analyticsService={



fetchAnalyticsOverview:async(

filters?:AnalyticsFilters

)=>{


const response = await api.get<
ApiResponse<AnalyticsOverviewData>
>(

'/analytics/overview',

{

params:
buildParams(filters),

timeout:10000

}

);



return response.data.data;



},





fetchTopSellingProducts:async(

filters?:AnalyticsFilters,

limit:number=10

)=>{


const response =
await api.get<
ApiResponse<TopProduct[]>
>(

'/analytics/top-products',

{


params:{

...buildParams(filters),

limit

},


timeout:10000


}


);



return response.data.data || [];

},






fetchOrderTypeBreakdown:async(

filters?:AnalyticsFilters

)=>{


const response =
await api.get<

ApiResponse<any[]>

>(


'/analytics/order-type-breakdown',


{


params:
buildParams(filters),


timeout:10000


}


);



return response.data.data || [];

}



};
