// import { useQuery } from '@tanstack/react-query';
// import { analyticsService, AnalyticsOverviewData, AnalyticsFilters, TopProduct } from '../../services/analyticsService';

// export const ANALYTICS_QUERY_KEY = ['analytics'];

// export const useAnalyticsOverview = (filters?: AnalyticsFilters) => {
//   return useQuery<AnalyticsOverviewData>({
//     queryKey: [...ANALYTICS_QUERY_KEY, 'overview', filters],
//     queryFn: () => analyticsService.fetchAnalyticsOverview(filters),
//     staleTime: 5 * 60 * 1000, // 5 minutes
//   });
// };

// export const useTopSellingProducts = (filters?: AnalyticsFilters, limit: number = 10) => {
//   return useQuery<TopProduct[]>({
//     queryKey: [...ANALYTICS_QUERY_KEY, 'top-products', filters, limit],
//     queryFn: () => analyticsService.fetchTopSellingProducts(filters, limit),
//     staleTime: 5 * 60 * 1000, // 5 minutes
//   });
// };

// export const useOrderTypeBreakdown = (filters?: AnalyticsFilters) => {
//   return useQuery({
//     queryKey: [...ANALYTICS_QUERY_KEY, 'breakdown', filters],
//     queryFn: () => analyticsService.fetchOrderTypeBreakdown(filters),
//     staleTime: 5 * 60 * 1000, // 5 minutes
//   });
// };


import { useQuery } from '@tanstack/react-query';
import {
  analyticsService,
  AnalyticsOverviewData,
  AnalyticsFilters,
  TopProduct
} from '../../services/analyticsService';



export const ANALYTICS_QUERY_KEY = ['analytics'];



export const useAnalyticsOverview = (
  filters?: AnalyticsFilters
) => {


return useQuery<AnalyticsOverviewData>({

  queryKey:[
    ...ANALYTICS_QUERY_KEY,
    'overview',

    filters?.branchId,
    filters?.orderType,
    filters?.fromDate,
    filters?.toDate
  ],


  queryFn:()=>{

    return analyticsService.fetchAnalyticsOverview(
      filters
    );

  },


  enabled:Boolean(filters?.branchId),


  staleTime:0,


});

};





export const useTopSellingProducts = (

filters?:AnalyticsFilters,

limit:number=10

)=>{


return useQuery<TopProduct[]>({


queryKey:[

...ANALYTICS_QUERY_KEY,

'top-products',

filters?.branchId,

filters?.orderType,

filters?.fromDate,

filters?.toDate,

limit

],



queryFn:()=>{

return analyticsService.fetchTopSellingProducts(

filters,

limit

);

},



enabled:Boolean(filters?.branchId),



staleTime:0



});


};





export const useOrderTypeBreakdown = (

filters?:AnalyticsFilters

)=>{


return useQuery({


queryKey:[

...ANALYTICS_QUERY_KEY,

'breakdown',

filters?.branchId,

filters?.fromDate,

filters?.toDate

],



queryFn:()=>{


return analyticsService.fetchOrderTypeBreakdown(

filters

);


},



enabled:Boolean(filters?.branchId),



staleTime:0



});


};