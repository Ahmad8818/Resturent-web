import { createRoot } from 'react-dom/client';
import { useOrderStatus } from '../src/hooks/useOrderStatus';
import api from '../src/config/api';
import { ReceiptModal, type ReceiptData } from '../src/components/common/ReceiptModal';

let releaseOld: (() => void) | undefined;
let reads = 0;
api.defaults.adapter = async config => {
  reads++;
  const code = config.url === '/orders/A/status' ? 'A' : 'B';
  if (code === 'A') await new Promise<void>(resolve => {releaseOld=resolve;});
  return {config,status:200,statusText:'OK',headers:{},data:{success:true,data:{
    orderId:code, orderStatus:code === 'A' ? 'CREATED':'READY', isPaid:code === 'B', paymentStatus:code === 'B' ? 'paid':'pending'
  }}};
};
export function ReceiptProbe({code}:{code:string}) {
  const state = useOrderStatus(code);
  return <span id="status">{code}/{state.status}/{String(state.isPaid)}/{String(state.isPolling)}</span>;
}
async function until(check:()=>boolean) {
  for(let i=0;i<150;i++) {if(check())return; await new Promise(r=>setTimeout(r,20));}
  throw Error('Receipt state timed out');
}
async function verify() {
  const root = createRoot(document.getElementById('root')!);
  root.render(<ReceiptProbe code="A"/>);
  await until(()=>Boolean(releaseOld));
  root.render(<ReceiptProbe code="B"/>);
  const paid = () => document.getElementById('status')?.textContent === 'B/READY/true/false';
  await until(paid);
  releaseOld!();
  await new Promise(r=>setTimeout(r,3300));
  if(!paid() || reads !== 2)throw Error('A stale or repeated poll changed the receipt');
  const receipt: ReceiptData = { id:'fixture', type:'takeaway', date:'fixture', customerName:'Guest', customerPhone:'',
    currency:'EUR', items:[{name:'Meal',quantity:1,price:6.25}], total:6.25 };
  root.render(<ReceiptModal isOpen onClose={()=>{}} data={receipt}/>);
  await until(()=>/EUR\s*6\.25/.test(document.body.textContent ?? ''));
  root.render(<ReceiptModal isOpen onClose={()=>{}} data={{...receipt,currency:undefined}}/>);
  await until(()=>(document.body.textContent ?? '').includes('6.25 (currency unrecorded)'));
}
verify().then(()=>document.getElementById('evidence')!.textContent='PASS').catch(err=>document.getElementById('evidence')!.textContent=String(err));
