import { createRoot } from 'react-dom/client';
import CheckoutSettings from '../src/pages/CheckoutSettings';
import api from '../src/config/api';

const stored = {currency:'PKR', checkoutRates:[] as {currency:string; pkrPerUnit:number; deliveryFee:number; rounding:string}[]};
api.defaults.adapter = async config => {
  if (config.url !== '/settings') throw Error('Unexpected API path');
  if (config.method === 'patch') {
    const {currency, checkoutRate} = JSON.parse(config.data);
    if (currency !== 'USD' || checkoutRate.currency !== currency || checkoutRate.pkrPerUnit !== 125 ||
        checkoutRate.deliveryFee !== 2.75 || checkoutRate.rounding !== 'down') throw Error('Wrong currency terms');
    stored.currency = currency;
    stored.checkoutRates = [checkoutRate];
  }
  return {data:{data:stored},status:200,statusText:'OK',headers:{},config};
};
async function until(read:()=>boolean) {
  for (let i=0;i<150;i++) { if (read()) return; await new Promise(resolve=>setTimeout(resolve,20)); }
  throw Error('Currency settings timed out');
}
async function verify() {
  const root = createRoot(document.getElementById('root')!);
  root.render(<CheckoutSettings/>);
  await until(()=>document.querySelector('fieldset')?.disabled === false);
  const [currency,rounding] = document.querySelectorAll('select');
  currency.value = 'USD';
  currency.dispatchEvent(new Event('change',{bubbles:true}));
  const [rate,fee] = document.querySelectorAll('input');
  await until(()=>rate.value === '' && fee.value === '');
  for (const [input,value] of [[rate,'125'],[fee,'2.75']] as const) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,value);
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  rounding.value = 'down';
  rounding.dispatchEvent(new Event('change',{bubbles:true}));
  document.querySelector('form')!.requestSubmit();
  await until(()=>document.querySelector('strong')?.textContent === 'USD');
  root.render(<CheckoutSettings key="reload"/>);
  await until(()=>document.querySelector('select')?.value === 'USD' && document.querySelector('input')?.value === '125');
}
verify().then(()=>document.getElementById('evidence')!.textContent='PASS').catch(error=>document.getElementById('evidence')!.textContent=String(error));
