import { useEffect, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import api from '../config/api';

type Currency = 'PKR' | 'USD' | 'EUR';
type Rounding = 'nearest' | 'up' | 'down';
interface SavedRate {
  currency: Currency;
  pkrPerUnit: number;
  deliveryFee: number;
  rounding: Rounding;
  effectiveAt: string;
}
interface Settings { currency: string; checkoutRates?: SavedRate[] }
const currencies = ['PKR', 'USD', 'EUR'] as const;
function failure(error: unknown) {
  return isAxiosError<{message?: string}>(error) && error.response?.data.message || 'Unable to access checkout settings.';
}

export default function CheckoutSettings() {
  const [settings, setSettings] = useState<Settings>();
  const [currency, setCurrency] = useState<Currency>('PKR');
  const [rate, setRate] = useState('');
  const [fee, setFee] = useState('');
  const [rounding, setRounding] = useState<Rounding>('nearest');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  function select(code: Currency, current: Settings) {
    const term = current.checkoutRates?.find(r => r.currency === code);
    setCurrency(code);
    setRate(code === 'PKR' ? '1' : String(term?.pkrPerUnit ?? ''));
    setFee(String(term?.deliveryFee ?? (code === 'PKR' ? 300 : '')));
    setRounding(term?.rounding ?? 'nearest');
  }
  useEffect(() => {
    const request = new AbortController();
    api.get<{data: Settings}>('/settings', {signal:request.signal}).then(({data}) => {
      if (request.signal.aborted) return;
      setSettings(data.data);
      select(currencies.find(c => c === data.data.currency) ?? 'PKR', data.data);
    }).catch((error: unknown) => { if (!request.signal.aborted) setMessage(failure(error)); });
    return () => request.abort();
  }, []);
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!settings || saving) return;
    setSaving(true);
    setMessage('');
    try {
      const { data } = await api.patch<{data: Settings}>('/settings', {currency,
        checkoutRate: {currency, pkrPerUnit:Number(rate), deliveryFee:Number(fee), rounding}});
      setSettings(data.data);
      select(currency, data.data);
      setMessage('New orders will use the saved pricing.');
    } catch (error) { setMessage(failure(error)); }
    finally { setSaving(false); }
  }
  const field = 'mt-1 block w-full rounded-lg border border-white/20 bg-slate-900 p-2 text-white';
  return <section className="max-w-xl space-y-5 text-slate-100">
    <h1 className="text-2xl font-bold">Checkout currency</h1>
    {settings && <p>Active restaurant currency: <strong>{settings.currency}</strong>. Menu prices are entered in PKR.</p>}
    <form onSubmit={save}>
      <fieldset disabled={!settings || saving} className="space-y-4">
        <label className="block">Currency
          <select className={field} value={currency} onChange={e => {
            const code = currencies.find(c => c === e.target.value);
            if (settings && code) { select(code,settings); setMessage(''); }
          }}>{currencies.map(c => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="block">PKR per 1 {currency}
          <input className={field} type="number" min="0.000001" max="1000000" step="0.000001" required readOnly={currency === 'PKR'} value={rate} onChange={e=>setRate(e.target.value)} />
        </label>
        <label className="block">Delivery fee ({currency})
          <input className={field} type="number" min="0" max="1000000" step="0.01" required value={fee} onChange={e=>setFee(e.target.value)} />
        </label>
        <label className="block">Rounding for unit prices and tax
          <select className={field} value={rounding} onChange={e=>setRounding(e.target.value as Rounding)}>
            <option value="nearest">Nearest cent (half up)</option><option value="up">Round up to a cent</option><option value="down">Round down to a cent</option>
          </select>
        </label>
        <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold disabled:opacity-50">{saving ? 'Saving…' : 'Save and activate'}</button>
      </fieldset>
    </form>
    <p role="status">{message || (!settings && 'Loading checkout settings…')}</p>
  </section>;
}
