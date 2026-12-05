import React from 'react';
import { createRoot } from 'react-dom/client';
import { orderService } from '../src/services/order.service';
import api from '../src/config/api';
import { customerApiBase } from '../src/config/storefront';
import { quotedUnitPrice, toCartAvailabilityItem } from '../src/utils/cartAvailability';
import { BranchProvider } from '../src/context/BranchProvider';
import { useBranchContext } from '../src/context/BranchContext';
import { availabilityService, bookingService } from '../src/services/booking.service';
const evidence=document.getElementById('evidence')!;
const paths:string[]=[];
api.defaults.adapter=async config=>{
  const uri=api.getUri(config);
  const parsed=new URL(uri,location.origin);
  if(config.url?.startsWith('/public/') && parsed.searchParams.get('restaurantSlug')!=='alpha')throw Error('Missing storefront '+uri);
  paths.push(parsed.pathname);
  if(config.url==='/public/orders/quote')return {data:{data:{tax:8,totalAmount:108,currency:'PKR',unitPrices:{'product:000000000000000000000001':100}}},status:200,statusText:'OK',headers:{},config};
  if(config.url==='/public/orders'){
    const key=String(config.headers.get('idempotency-key')), token=String(config.headers.get('x-guest-token'));
    if(key !== 'legacy-attempt' || JSON.parse(config.data).expectedCurrency !== 'PKR')throw Error('Pending PKR attempt was replaced');
    if(!/^[0-9a-f]{64}$/.test(token) || token===key)throw Error('Guest credential contract');
    sessionStorage.setItem('fixture-token',token);
    return {data:{success:true,data:{orderCode:'FIXTURE'}},status:201,statusText:'OK',headers:{},config};
  }
  if(config.url==='/orders/FIXTURE/status' && config.headers.get('x-guest-token')!==sessionStorage.getItem('fixture-token'))throw Error('Missing guest receipt credential');
  const data=config.url==='/public/branches'?[{_id:'A1',name:'Alpha branch'}]:{};
  return {data:{data},status:200,statusText:'OK',headers:{},config};
};
export function Booking(){
  const {branches,isBranchHydrated,selectBranch,selectedBranch}=useBranchContext();
  React.useEffect(()=>{ if(isBranchHydrated && branches[0] && !selectedBranch)selectBranch(branches[0]); },[branches,isBranchHydrated,selectedBranch,selectBranch]);
  React.useEffect(()=>{if(!selectedBranch)return;
    void (async()=>{
      await availabilityService.checkAvailability({branchId:selectedBranch._id,date:'2027-01-10',guests:2});
      await bookingService.createBooking({branchId:selectedBranch._id,date:'2027-01-10',time:'18:00',guests:2,
        name:'Fixture guest',email:'guest@example.test',phone:'5555555555'});
      if(paths.join(',')!=='/api/v1/public/branches,/api/v1/public/bookings/available,/api/v1/public/bookings')throw Error(paths.join(','));
      for(const base of ['https://example.test','https://example.test/api/','https://example.test/api/v1/']){
        if(customerApiBase(base)!==(base.includes('/api')?base.slice(0,-1):base+'/api'))throw Error('Base '+base);
      }
      const lines=[{menuItemId:'000000000000000000000001',quantity:1}];
      const legacyDeal={id:'local-cart-id',productId:lines[0].menuItemId,isDeal:true,name:'Deal',price:100,quantity:2};
      const dealLine=toCartAvailabilityItem(legacyDeal);
      if (!dealLine.isDeal || dealLine.dealId !== legacyDeal.productId ||
          quotedUnitPrice(legacyDeal,{['deal:'+legacyDeal.productId]:0.50}) !== 0.50) throw Error('Deal quote identity');
      const payload={items:lines,branchId:selectedBranch._id,orderType:'takeaway' as const};
      const quote=await orderService.quote(payload);
      if(quote.tax!==8 || quote.totalAmount!==108)throw Error('Quote contract');
      const legacy = {...payload,expectedTotal:quote.totalAmount,paymentMethod:'COD' as const};
      const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(['guest',legacy])));
      const key = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2,'0')).join('');
      sessionStorage.setItem('checkout-attempt:'+key,'legacy-attempt');
      await orderService.placeOrder({...legacy,expectedCurrency:quote.currency},'guest');
      await orderService.getOrderStatus('FIXTURE');
      evidence.textContent='PASS';
    })().catch(e=>evidence.textContent=String(e));
  },[selectedBranch]); return <span>{selectedBranch?.name}</span>;
}
createRoot(document.getElementById('root')!).render(<BranchProvider><Booking/></BranchProvider>);
