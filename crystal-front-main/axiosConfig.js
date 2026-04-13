import axios from 'axios';
import cookie from 'js-cookie';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:1235/api', // Local API base URL
});

export default axiosInstance;
