import { createRoot } from 'react-dom/client';
import { AuthProvider } from '../src/context/AuthContext';
import api from '../src/config/api';
import authApi from '../src/services/authApi';
import { RefundsView } from '../src/pages/RefundsView';

const user = {_id:'owner',role:'admin',restaurantId:'restaurant',status:'Active',verify_email:true};
authApi.defaults.adapter = async config => ({data:{data:user},status:200,statusText:'OK',headers:{},config});
localStorage.setItem('currentUser',JSON.stringify(user));
localStorage.setItem('accessToken','offline');
const claim = {_id:'bank',orderId:{_id:'order',orderCode:'FIXTURE'}, amount:25,currency:'EUR',reason:'other',
  description:'Fixture',status:'approved',paymentMethod:'BANK',requestedAt:'2026-11-27',approvedBy:'manager',hasManualEvidence:false};
let submitted = 0;
api.defaults.adapter = async config => {
  let data: unknown;
  if (config.url?.startsWith('/refunds?')) data = [claim];
  else if (config.url === '/refunds/bank/settle' && config.method === 'patch') {
    const body = JSON.parse(config.data);
    if (body.reference !== 'BANK-FIXTURE' || body.kind !== 'bank_reference') throw Error('Incorrect proof');
    submitted++;
    Object.assign(claim,{status:'processed',hasManualEvidence:true});
    data = claim;
  } else if (config.url === '/refunds/bank/evidence') data = {bankReference:'BANK-FIXTURE'};
  else throw Error('Unexpected refund operation');
  return {data:{data},status:200,statusText:'OK',headers:{},config};
};
async function until(find: () => boolean) {
  for (let i=0;i<150;i++) { if (find()) return; await new Promise(r=>setTimeout(r,20)); }
  throw Error('Refund screen timed out');
}
async function verify() {
  createRoot(document.getElementById('root')!).render(<AuthProvider><RefundsView/></AuthProvider>);
  const byText = (selector:string,text:string) => Array.from(document.querySelectorAll<HTMLElement>(selector)).find(e=>e.textContent?.trim() === text);
  await until(()=>Boolean(byText('span','#FIXTURE')));
  byText('span','#FIXTURE')!.click();
  await until(()=>Boolean(document.querySelector('input[maxlength="120"]')));
  const amounts = Array.from(document.querySelectorAll('p')).filter(p => p.textContent?.trim() === 'EUR 25');
  if (amounts.length !== 2) throw Error('Refund list and detail must display the recorded currency');
  const input = document.querySelector<HTMLInputElement>('input[maxlength="120"]')!;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,'BANK-FIXTURE');
  input.dispatchEvent(new Event('input',{bubbles:true}));
  input.form!.requestSubmit();
  await until(()=>Boolean(byText('button','View bank reference')));
  byText('button','View bank reference')!.click();
  await until(()=>Boolean(byText('p','BANK-FIXTURE')));
  if (submitted !== 1) throw Error('Unexpected settlement count');
}
verify().then(()=>document.getElementById('evidence')!.textContent='PASS').catch(err=>document.getElementById('evidence')!.textContent=String(err));
