import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { createSessionGuard, type RefreshedSession, type SessionRequest } from '../../../shared/browserSession';

export const baseURL = import.meta.env.VITE_API_URL || import.meta.env.VITE_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

function leavePanel(accessDenied: boolean) {
  for (const key of ['accessToken', 'refreshToken', 'currentUser', 'restaurantId', 'selectedBranchId', 'lastSelectedBranchId'])
    localStorage.removeItem(key);
  window.location.replace(accessDenied ? '/unauthorized' : '/login');
}
const session = createSessionGuard(
  () => JSON.stringify([localStorage.getItem('restaurantId'), localStorage.getItem('selectedBranchId')]),
  async account => {
    const { data } = await axios.post<{data: RefreshedSession}>(baseURL + '/auth/refresh-token',
      {expectedUserId: account, accessTokenTransport: 'bearer', portal: 'staff'}, {withCredentials: true});
    return data.data;
  },
  error => {
    if (axios.isAxiosError(error) && (error.response?.status === 401 || error.response?.data?.code === 'STAFF_ACCESS_DENIED')) {
      leavePanel(error.response?.data?.code === 'STAFF_ACCESS_DENIED');
    }
  },
);

export function attachSession(client: AxiosInstance) {
  client.interceptors.request.use((config: InternalAxiosRequestConfig & SessionRequest) => {
    const token = session.prepare(config);
    if (token) config.headers.set('Authorization', 'Bearer ' + token);
    return config;
  }, (error: unknown) => { throw error; }, {synchronous: true});
  client.interceptors.response.use(response => {
    const request: SessionRequest = response.config as InternalAxiosRequestConfig & SessionRequest;
    if (request.browserSession) session.check(request.browserSession);
    return response;
  }, (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) throw error;
    const config = error.config;
    const previous = (config as SessionRequest).browserSession;
    if (previous?.token && error.response?.data?.code === 'STAFF_ACCESS_DENIED' &&
        !/\/auth\/(?:login|google|staff\/verify-email|staff\/resend-verification)$/.test(config.url ?? '')) {
      session.check(previous);
      leavePanel(true);
      throw error;
    }
    return session.retry(config, error.response?.status, error, () => client(config));
  });
}

const api = axios.create({baseURL, withCredentials: true});
attachSession(api);
// Request interceptor: Inject auth token + branch context for TRL
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {

    // TRL: Inject x-branch-id and x-restaurant-id so tenant middleware can isolate data.
    const currentUserRaw = localStorage.getItem('currentUser');
    if (currentUserRaw) {
      try {
        const user = JSON.parse(currentUserRaw);
        
        const directory = config.url?.split('?')[0] === '/branches' && config.method === 'get';
        const branchId = config.params?.branchId ?? localStorage.getItem('selectedBranchId') ?? user.branchId;
        if (!directory && branchId) config.headers['x-branch-id'] = String(branchId);

        // Add restaurant ID header if available in user metadata
        const restaurantId = config.params?.restaurantId || localStorage.getItem('restaurantId') || user?.restaurantId;
        if (restaurantId) {
          config.headers['x-restaurant-id'] = restaurantId;
        }
      } catch (e) {
        // Silent fallback
      }
    }

    return config;
  },
  (error: unknown) => { throw error; }, {synchronous: true},
);


export default api;
