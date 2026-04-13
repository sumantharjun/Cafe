import axios from 'axios';
import cookie from 'js-cookie';

const token = cookie.get('adminToken');
const axiosInstance = axios.create({
  baseURL: 'http://localhost:1235/api', // Local API base URL
  // You can also add other default headers, interceptors, etc.
});

// Add a request interceptor
// axiosInstance.interceptors.request.use(
//   (config) => {
//     if (token) {
//       config.headers['Authorization'] = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

export default axiosInstance;
