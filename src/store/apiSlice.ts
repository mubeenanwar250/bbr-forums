import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from './store';
import { clearUser } from './authSlice';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api',
    prepareHeaders: (headers, { getState }) => {
      // Get authentication token from localStorage
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('role');
      const userName = localStorage.getItem('name');
      const userEmail = localStorage.getItem('email');
      
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (userId) {
        headers.set('x-user-id', userId);
      }
      if (userRole) {
        headers.set('x-user-role', userRole);
      }
      if (userName) {
        headers.set('x-user-name', userName);
      }
      if (userEmail) {
        headers.set('x-user-email', userEmail);
      }
      
      return headers;
    },
  }),
  tagTypes: ['Forum', 'Comment', 'Reply', 'User', 'Like'],
  endpoints: (builder) => ({}),
});

// Create a custom baseQuery with error handling for auth
const baseQueryWithReauth = async (args: any, api: any, extraOptions: any) => {
  let result = await apiSlice.util.fetchBaseQuery(args, api, extraOptions);
  
  // If we get a 401 or 403 error, clear auth state
  if (result.error && (result.error.status === 401 || result.error.status === 403)) {
    api.dispatch(clearUser());
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
  }
  
  return result;
};
