import { apiSlice } from '@/store/apiSlice';

export const usersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUserById: builder.query<any, string>({
      query: (id) => `/users/${id}`,
      providesTags: ['User'],
    }),
  }),
});

export const { useGetUserByIdQuery } = usersApi;
