// import { useQuery } from '@tanstack/react-query';
// import { reportsService, ReportFilters } from '../../services/reportsService';

// export const REPORTS_QUERY_KEY = ['reports'];

// export const useSalesReportQuery = (filters?: ReportFilters) => {
//   return useQuery({
//     queryKey: [...REPORTS_QUERY_KEY, 'sales', filters],
//     queryFn: () => reportsService.fetchSalesReport(filters),
//     staleTime: 2 * 60 * 1000, // 2 minutes
//   });
// };

// export const useProductReportQuery = (filters?: ReportFilters) => {
//   return useQuery({
//     queryKey: [...REPORTS_QUERY_KEY, 'products', filters],
//     queryFn: () => reportsService.fetchProductReport(filters),
//     staleTime: 2 * 60 * 1000,
//   });
// };

// export const usePaymentReportQuery = (filters?: ReportFilters) => {
//   return useQuery({
//     queryKey: [...REPORTS_QUERY_KEY, 'payments', filters],
//     queryFn: () => reportsService.fetchPaymentReport(filters),
//     staleTime: 2 * 60 * 1000,
//   });
// };

// export const useKitchenReportQuery = (filters?: ReportFilters) => {
//   return useQuery({
//     queryKey: [...REPORTS_QUERY_KEY, 'kitchen', filters],
//     queryFn: () => reportsService.fetchKitchenReport(filters),
//     staleTime: 2 * 60 * 1000,
//   });
// };

// export const useFraudReportQuery = (filters?: ReportFilters, enabled: boolean = true) => {
//   return useQuery({
//     queryKey: [...REPORTS_QUERY_KEY, 'fraud', filters],
//     queryFn: () => reportsService.fetchFraudReport(filters),
//     staleTime: 2 * 60 * 1000,
//     enabled
//   });
// };


//note:  test code 

// import { useQuery } from '@tanstack/react-query';
// import { reportsService, ReportFilters } from '../../services/reportsService';

// export const REPORTS_QUERY_KEY = ['reports'] as const;

// // Helper to make query keys strictly deterministic regardless of filter reference updates
// // const createReportKey = (type: string, filters?: ReportFilters) => {
// //   return [
// //     ...REPORTS_QUERY_KEY,
// //     type,
// //     {
// //       fromDate: filters?.fromDate instanceof Date ? filters.fromDate.toISOString() : filters?.fromDate,
// //       toDate: filters?.toDate instanceof Date ? filters.toDate.toISOString() : filters?.toDate,
// //       orderType: filters?.orderType || null,
// //       paymentMethod: filters?.paymentMethod || null,
// //       branchId: filters?.branchId || null
// //     }
// //   ];
// // };
// // note:test code 
// // Helper to make query keys strictly deterministic regardless of filter reference updates
// const createReportKey = (type: string, filters?: ReportFilters) => {
//   // Safe helper check to see if a value is actually a Date object instance
//   const isDateObject = (val: any): val is Date => val instanceof Date;

//   return [
//     ...REPORTS_QUERY_KEY,
//     type,
//     {
//       fromDate: isDateObject(filters?.fromDate) 
//         ? filters.fromDate.toISOString() 
//         : filters?.fromDate || null,
        
//       toDate: isDateObject(filters?.toDate) 
//         ? filters.toDate.toISOString() 
//         : filters?.toDate || null,
        
//       orderType: filters?.orderType || null,
//       paymentMethod: filters?.paymentMethod || null,
//       branchId: filters?.branchId || null
//     }
//   ];
// };

// export const useSalesReportQuery = (filters?: ReportFilters) => {
//   return useQuery({
//     queryKey: createReportKey('sales', filters),
//     queryFn: () => reportsService.fetchSalesReport(filters),
//     staleTime: 30 * 1000, // 30 seconds for optimal UI freshness vs backend performance
//     gcTime: 5 * 60 * 1000, // Explicit cache lifecycle management
//   });
// };

// export const useProductReportQuery = (filters?: ReportFilters) => {
//   return useQuery({
//     queryKey: createReportKey('products', filters),
//     queryFn: () => reportsService.fetchProductReport(filters),
//     staleTime: 30 * 1000,
//     gcTime: 5 * 60 * 1000,
//   });
// };

// export const usePaymentReportQuery = (filters?: ReportFilters) => {
//   return useQuery({
//     queryKey: createReportKey('payments', filters),
//     queryFn: () => reportsService.fetchPaymentReport(filters),
//     staleTime: 1 * 60 * 1000,
//   });
// };

// export const useKitchenReportQuery = (filters?: ReportFilters) => {
//   return useQuery({
//     queryKey: createReportKey('kitchen', filters),
//     queryFn: () => reportsService.fetchKitchenReport(filters),
//     staleTime: 15 * 1000, // Kitchen data moves fast, lower staleTime
//   });
// };

// export const useFraudReportQuery = (filters?: ReportFilters, enabled: boolean = true) => {
//   return useQuery({
//     queryKey: createReportKey('fraud', filters),
//     queryFn: () => reportsService.fetchFraudReport(filters),
//     staleTime: 2 * 60 * 1000,
//     enabled
//   });
// };

// export const useInventoryBatchReportQuery = () => {
//   return useQuery({
//     queryKey: [...REPORTS_QUERY_KEY, 'inventory-batch'],
//     queryFn: () => reportsService.fetchInventoryBatchReport(),
//     staleTime: 60 * 1000, // 1 minute
//     gcTime: 5 * 60 * 1000,
//   });
// };



import { useQuery } from '@tanstack/react-query';

import {
  reportsService,
  ReportFilters
} from '../../services/reportsService';



export const REPORTS_QUERY_KEY = [
  'reports'
] as const;



const normalizeFilters = (
filters?:ReportFilters
)=>{


return {

branchId:
filters?.branchId || null,


fromDate:
filters?.fromDate instanceof Date
?
filters.fromDate.toISOString()
:
filters?.fromDate || null,



toDate:
filters?.toDate instanceof Date
?
filters.toDate.toISOString()
:
filters?.toDate || null,



orderType:
filters?.orderType || null,



paymentMethod:
filters?.paymentMethod || null

};


};




const createReportKey=(

type:string,

filters?:ReportFilters

)=>{


return [

...REPORTS_QUERY_KEY,

type,

normalizeFilters(filters)

];


};







export const useSalesReportQuery=(

filters?:ReportFilters

)=>{


return useQuery({


queryKey:
createReportKey(
'sales',
filters
),



queryFn:()=>


reportsService.fetchSalesReport(
filters
),



enabled:Boolean(
filters?.branchId
),



staleTime:0,


gcTime:5*60*1000



});


};









export const useProductReportQuery=(

filters?:ReportFilters

)=>{


return useQuery({


queryKey:
createReportKey(
'products',
filters
),



queryFn:()=>


reportsService.fetchProductReport(
filters
),



enabled:Boolean(
filters?.branchId
),



staleTime:0


});


};








export const usePaymentReportQuery=(

filters?:ReportFilters

)=>{


return useQuery({


queryKey:
createReportKey(
'payments',
filters
),



queryFn:()=>


reportsService.fetchPaymentReport(
filters
),



enabled:Boolean(
filters?.branchId
),



staleTime:0


});


};








export const useKitchenReportQuery=(

filters?:ReportFilters

)=>{


return useQuery({


queryKey:
createReportKey(
'kitchen',
filters
),



queryFn:()=>


reportsService.fetchKitchenReport(
filters
),



enabled:Boolean(
filters?.branchId
),



staleTime:0


});


};








export const useFraudReportQuery=(

filters?:ReportFilters,

enabled=true

)=>{


return useQuery({


queryKey:
createReportKey(
'fraud',
filters
),



queryFn:()=>


reportsService.fetchFraudReport(
filters
),



enabled:
enabled &&
Boolean(filters?.branchId),



staleTime:0


});


};









export const useInventoryBatchReportQuery=(

branchId?:string

)=>{


return useQuery({


queryKey:[

...REPORTS_QUERY_KEY,

'inventory-batch',

branchId

],



queryFn:()=>


reportsService.fetchInventoryBatchReport(
branchId
),



enabled:Boolean(
branchId
),



staleTime:0



});


};