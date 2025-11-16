// import axios from 'axios';

// const API_BASE_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:3000';

// export const apiClient = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// // User API calls
// export const userApi = {
//   getUsers: () => apiClient.get('/api/users'),
//   getUser: (id: string) => apiClient.get(`/api/users/${id}`),
//   createUser: (userData: { name: string; email: string; age: number }) => 
//     apiClient.post('/api/users', userData),
//   updateUser: (id: string, userData: { name?: string; email?: string; age?: number }) => 
//     apiClient.put(`/api/users/${id}`, userData),
//   deleteUser: (id: string) => apiClient.delete(`/api/users/${id}`),
// };

import axios from 'axios';


const API_BASE_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:3000';
// const API_BASE_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:3001';


export const apiClient = axios.create({
baseURL: API_BASE_URL,
headers: {
'Content-Type': 'application/json',
},
});


// Attach JWT token (if any) to every request
apiClient.interceptors.request.use((config) => {
if (typeof window !== 'undefined') {
const token = localStorage.getItem('token');
if (token) {
if (!config.headers) config.headers = {} as any;
config.headers['Authorization'] = `Bearer ${token}`;
}
}
return config;
});


// User API calls
export const userApi = {
getUsers: () => apiClient.get('/api/users'),
getUser: (id: string) => apiClient.get(`/api/users/${id}`),
createUser: (userData: { name: string; email: string; age: number }) =>
apiClient.post('/api/users', userData),
updateUser: (id: string, userData: { name?: string; email?: string; age?: number }) =>
apiClient.put(`/api/users/${id}`, userData),
deleteUser: (id: string) => apiClient.delete(`/api/users/${id}`),
};


// Auth helpers
export const authApi = {
login: (credentials: { email: string; password: string }) =>
apiClient.post('/api/auth/login', credentials),
me: () => apiClient.get('/api/auth/me'),
logout: () => {
if (typeof window !== 'undefined') {
localStorage.removeItem('token');
}
return Promise.resolve();
},
};