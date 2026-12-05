import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { AxiosError } from 'axios';
import { AuthProvider } from '../src/context/AuthContext';
import { ProtectedRoute } from '../src/routes/ProtectedRoute';
import LoginPage from '../src/pages/LoginPage';
import VerifyEmailPage from '../src/pages/VerifyEmailPage';
import authApi from '../src/services/authApi';

const email = 'manager@example.test';
const manager = { _id:'manager', email, role:'manager', status:'Active', verify_email:true };
localStorage.setItem('accessToken', 'stale');
localStorage.setItem('currentUser', JSON.stringify(manager));
let renders = 0;
let attempts = 0;
let profileRead = false;
function Panel() { renders++; return <div id="panel" />; }
const guarded = <ProtectedRoute><Panel /></ProtectedRoute>;
const router = createMemoryRouter([
    { path:'/login', element:<LoginPage /> }, { path:'/verify-email', element:<VerifyEmailPage /> },
    { path:'/', element:guarded }, { path:'/admin/manager-portal', element:guarded },
], { initialEntries:['/admin/manager-portal'] });
authApi.defaults.adapter = async config => {
    const response = { config, status:200, statusText:'OK', headers:{}, data:{} };
    const input = config.data && JSON.parse(config.data);
    if (config.url === '/auth/staff/me') {
        profileRead = true;
        return { ...response, data:{data:{...manager, role:'user'}} };
    }
    if (config.url === '/auth/login' && input.portal === 'staff') {
        const denied = attempts++ === 0;
        const data = denied ? {code:'STAFF_ACCESS_DENIED',message:'Contact your branch manager or administrator.'} :
            {code:'STAFF_EMAIL_VERIFICATION_REQUIRED',data:{challenge:'first'}};
        throw new AxiosError('Fixture', undefined, config, undefined, {...response, status:denied ? 403 : 401, data});
    }
    if (config.url === '/auth/staff/resend-verification' && input.email === email && input.challenge === 'first')
        return {...response, data:{data:{challenge:'new'}}};
    if (config.url === '/auth/staff/verify-email' && input.email === email && input.challenge === 'new' && input.otp === '123456')
        return {...response, data:{data:{user:manager, accessToken:'verified'}}};
    throw Error('Unexpected staff API request');
};
async function until(check: () => unknown, description: string) {
    for (let i=0; i<150; i++) { if (check()) return; await new Promise(resolve => setTimeout(resolve, 15)); }
    throw Error('Timed out at ' + description);
}
const input = (selector: string) => document.querySelector<HTMLInputElement>(selector)!;
function type(field: HTMLInputElement, value: string) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, value);
    field.dispatchEvent(new Event('input', {bubbles:true}));
}
async function verify() {
    createRoot(document.getElementById('root')!).render(<AuthProvider><RouterProvider router={router}/></AuthProvider>);
    await until(() => input('input[type=password]'), 'login after stale session');
    if (!profileRead || renders || localStorage.getItem('currentUser')) throw Error('Trusted stale access');
    type(input('input[type=email]'), email);
    type(input('input[type=password]'), 'TestPassword123');
    input('input[type=password]').form!.requestSubmit();
    await until(() => attempts === 1 && document.querySelector('[role=alert]')?.textContent?.includes('branch manager'), 'contact alert');
    input('input[type=password]').form!.requestSubmit();
    await until(() => input('input[autocomplete=one-time-code]'), 'verification route');
    if (input('input[type=email]').value !== email || localStorage.getItem('accessToken') ||
        'password' in router.state.location.state) throw Error('Invalid pending session');
    const resend = Array.from(document.querySelectorAll('button')).find(b => b.textContent === 'Resend')!;
    resend.click();
    await until(() => router.state.location.state?.challenge === 'new', 'resend');
    const otp = input('input[autocomplete=one-time-code]');
    type(otp, '123456');
    otp.form!.requestSubmit();
    await until(() => document.getElementById('panel'), 'verified panel');
    if (localStorage.getItem('accessToken') !== 'verified') throw Error('Missing verified session');
}
verify().then(() => document.getElementById('evidence')!.textContent='PASS')
    .catch(error => document.getElementById('evidence')!.textContent=error.message);
