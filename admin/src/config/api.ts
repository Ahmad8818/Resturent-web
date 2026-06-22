import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';

let baseURL = import.meta.env.VITE_API_URL || import.meta.env.VITE_BASE_URL || 'http://localhost:3000/api';

const api: AxiosInstance = axios.create({
  baseURL,
  withCredentials: true
});

// Request interceptor: Inject auth token + branch context for TRL
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // TRL: Inject x-branch-id and x-restaurant-id so tenant middleware can isolate data.
    const currentUserRaw = localStorage.getItem('currentUser');
    if (currentUserRaw) {
      try {
        const user = JSON.parse(currentUserRaw);
        
        // Resolve branchId: force non-admins to their assigned branch
        const role = String(user?.role || '').toLowerCase();
        let branchId: string | undefined = undefined;
        if (role !== 'admin' && user?.branchId) {
          branchId = String(user.branchId);
        } else if (config.params?.branchId) {
          branchId = String(config.params.branchId);
        } else {
          branchId = localStorage.getItem('lastSelectedBranchId') || (user?.branchId ? String(user.branchId) : undefined);
        }
        
        // Always send x-branch-id for create/update/delete operations (POST, PATCH, DELETE)
        // For GET operations, only send if not 'all'
        const method = config.method?.toUpperCase();
        const isWriteOperation = method === 'POST' || method === 'PATCH' || method === 'DELETE';
        
        if (branchId && branchId !== 'all' && (isWriteOperation || branchId !== 'all')) {
          config.headers['x-branch-id'] = branchId;
        }

        // Add restaurant ID header if available in user metadata
        const restaurantId = user?.restaurantId || localStorage.getItem('restaurantId');
        if (restaurantId) {
          config.headers['x-restaurant-id'] = restaurantId;
        }
      } catch (e) {
        // Silent fallback
      }
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// Response interceptor: Handle token refresh and 401 responses
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers && token) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('currentUser');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const response = await axios.post(
 `${baseURL}/auth/refresh-token`,
 {refreshToken},
 {
   withCredentials:true
 }
);

        const { accessToken, user } = response.data.data;
        localStorage.setItem('accessToken', accessToken);

        // Update user data if returned from refresh endpoint
        if (user) {
          localStorage.setItem('currentUser', JSON.stringify(user));
        }

        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('currentUser');
        // window.location.href = '/';
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;


// import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';

// const baseURL =
//   import.meta.env.VITE_API_URL ||
//   import.meta.env.VITE_BASE_URL ||
//   'http://localhost:3000/api';

// const api: AxiosInstance = axios.create({
//   baseURL,
//   withCredentials: true,
// });

// const resolveBranchId = (value: unknown): string => {
//   if (!value) return '';
//   if (typeof value === 'string') return value;

//   if (typeof value === 'object' && value !== null) {
//     const obj = value as { _id?: unknown; id?: unknown };
//     if (typeof obj._id === 'string') return obj._id;
//     if (typeof obj.id === 'string') return obj.id;
//   }

//   return '';
// };

// const shouldSkipBranchInjection = (url?: string) => {
//   if (!url) return false;
//   return (
//     url.includes('/auth') ||
//     url.includes('/branches') ||
//     url.includes('/restaurants')
//   );
// };

// api.interceptors.request.use(
//   (config: InternalAxiosRequestConfig) => {
//     const accessToken = localStorage.getItem('accessToken');
//     if (accessToken) {
//       config.headers.Authorization = `Bearer ${accessToken}`;
//     }

//     const currentUserRaw = localStorage.getItem('currentUser');
//     if (currentUserRaw && !shouldSkipBranchInjection(String(config.url || ''))) {
//       try {
//         const user = JSON.parse(currentUserRaw);

//         const method = String(config.method || 'GET').toUpperCase();
//         const isWriteOperation = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method);

//         const selectedBranchId = localStorage.getItem('lastSelectedBranchId') || 'all';
//         const userBranchId = resolveBranchId(user?.branchId);
//         const branchId =
//           user?.role === 'manager'
//             ? userBranchId
//             : selectedBranchId !== 'all'
//               ? selectedBranchId
//               : userBranchId;

//         const restaurantId =
//           resolveBranchId(user?.restaurantId) || localStorage.getItem('restaurantId') || '';

//         if (branchId && branchId !== 'all') {
//           config.params = {
//             ...(config.params || {}),
//             branchId: (config.params as any)?.branchId || branchId,
//           };

//           if (isWriteOperation) {
//             config.headers['x-branch-id'] = branchId;
//           }
//         }

//         if (restaurantId) {
//           config.headers['x-restaurant-id'] = restaurantId;
//         }
//       } catch {
//         // silent fallback
//       }
//     }

//     return config;
//   },
//   (error: AxiosError) => Promise.reject(error),
// );

// let isRefreshing = false;
// let failedQueue: Array<{ resolve: (value: any) => void; reject: (reason?: any) => void }> = [];

// const processQueue = (error: any, token: string | null = null) => {
//   failedQueue.forEach((prom) => {
//     if (error) {
//       prom.reject(error);
//     } else {
//       prom.resolve(token);
//     }
//   });
//   failedQueue = [];
// };

// api.interceptors.response.use(
//   (response: AxiosResponse) => response,
//   async (error: AxiosError) => {
//     const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

//     if (error.response?.status === 401 && !originalRequest._retry) {
//       if (isRefreshing) {
//         return new Promise((resolve, reject) => {
//           failedQueue.push({ resolve, reject });
//         }).then((token) => {
//           if (originalRequest.headers && token) {
//             originalRequest.headers.Authorization = `Bearer ${token}`;
//           }
//           return api(originalRequest);
//         });
//       }

//       originalRequest._retry = true;
//       isRefreshing = true;

//       try {
//         const refreshToken = localStorage.getItem('refreshToken');
//         if (!refreshToken) {
//           localStorage.removeItem('accessToken');
//           localStorage.removeItem('refreshToken');
//           localStorage.removeItem('currentUser');
//           window.location.href = '/login';
//           return Promise.reject(error);
//         }

//         const response = await axios.post(
//           `${baseURL}/auth/refresh-token`,
//           { refreshToken },
//           { withCredentials: true },
//         );

//         const { accessToken, user } = response.data.data;
//         localStorage.setItem('accessToken', accessToken);

//         if (user) {
//           localStorage.setItem('currentUser', JSON.stringify(user));
//         }

//         api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
//         originalRequest.headers.Authorization = `Bearer ${accessToken}`;

//         processQueue(null, accessToken);
//         return api(originalRequest);
//       } catch (err) {
//         processQueue(err, null);
//         localStorage.removeItem('accessToken');
//         localStorage.removeItem('refreshToken');
//         localStorage.removeItem('currentUser');
//         window.location.href = '/login';
//         return Promise.reject(err);
//       } finally {
//         isRefreshing = false;
//       }
//     }

//     return Promise.reject(error);
//   },
// );

// export default api;
