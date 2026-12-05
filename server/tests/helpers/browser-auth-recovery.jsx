import React from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { AxiosError } from 'axios';
import LoginPage from './src/pages/LoginPage';
import ForgotPasswordPage from './src/pages/ForgotPasswordPage';

const email = 'guest@example.test';
const edited = 'edited@example.test';
const googleRequests = [];
let resetAddress;
api.defaults.adapter = async config => {
    const body = JSON.parse(config.data);
    const response = { config, status: 200, statusText: 'OK', headers: {}, data: {} };
    if (config.url.endsWith('/forgot-password')) {
        resetAddress = body.email;
        return response;
    }
    if (!config.url.endsWith('/google')) throw Error('Unexpected API route');
    googleRequests.push(body);
    if (googleRequests.length === 1) {
        throw new AxiosError('Link code required', undefined, config, undefined, {
            ...response, status: 409, data: { code: 'GOOGLE_LINK_CODE_REQUIRED', message: 'Enter the code' },
        });
    }
    return { ...response, data: { data: { accessToken: 'fixture-token',
        user: { _id: 'fixture', role: 'admin', status: 'Active', verify_email: true, email } } } };
};
const finished = <div id="signed-in" />;
const router = createMemoryRouter([
    { path: '/login', element: <LoginPage /> },
    { path: '/forgot-password', element: <ForgotPasswordPage /> },
    { path: '/reset-password', element: <div id="reset" /> },
    { path: '/admin/dashboard', element: finished }, { path: '/', element: finished },
], { initialEntries: ['/forgot-password'] });
async function until(check, description) {
    for (let i = 0; i < 350; i++) {
        if (check()) return;
        await new Promise(resolve => setTimeout(resolve, 12));
    }
    throw Error('Timed out at ' + description + ' on ' + router.state.location.pathname + ' (' +
        document.querySelector('h1')?.textContent + ')');
}
function type(input, value) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
}
const emailInput = () => document.querySelector('input[type=email]');
const googleButton = () => Array.from(document.querySelectorAll('button')).find(b => /Google/.test(b.textContent));
async function verify() {
    createRoot(document.getElementById('root')).render(<AuthProvider><RouterProvider router={router} /></AuthProvider>);
    await until(() => emailInput(), 'direct visit');
    if (emailInput().value !== '') throw Error('Direct visit should start blank');
    await router.navigate('/login');
    await until(() => document.querySelector('a[href="/forgot-password"]'), 'login');
    type(emailInput(), email);
    document.querySelector('a[href="/forgot-password"]').click();
    await until(() => router.state.location.pathname === '/forgot-password' &&
        !document.querySelector('a[href="/forgot-password"]') && emailInput()?.value === email, 'prefill');
    if (router.state.location.search || Object.keys(router.state.location.state).join() !== 'email') {
        throw Error('Unexpected navigation data');
    }
    type(emailInput(), edited);
    emailInput().form.requestSubmit();
    await until(() => document.getElementById('reset'), 'reset page');
    if (resetAddress !== edited || router.state.location.state.email !== edited) throw Error('Edited address lost');
    await router.navigate('/login');
    await until(() => googleButton(), 'Google login');
    googleButton().click();
    const codeInput = () => document.querySelector('input[autocomplete="one-time-code"]');
    await until(() => codeInput(), 'link code');
    if (localStorage.getItem('accessToken')) throw Error('Premature sign-in');
    type(codeInput(), '123456');
    codeInput().form.requestSubmit();
    await until(() => document.getElementById('signed-in'), 'signed-in route');
    if (googleRequests.length !== 2 || googleRequests.some(r => r.idToken !== 'fixture-id-token') ||
        googleRequests[0].otp !== undefined || googleRequests[1].otp !== '123456' ||
        localStorage.getItem('accessToken') !== 'fixture-token') throw Error('Google request contract');
}
verify().then(() => document.getElementById('evidence').textContent = 'PASS')
    .catch(error => document.getElementById('evidence').textContent = error.message);
