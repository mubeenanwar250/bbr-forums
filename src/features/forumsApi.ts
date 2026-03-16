import { apiSlice } from '@/store/apiSlice';

export const forumsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getForums: builder.query<any[], void>({
      query: () => '/forums',
      providesTags: ['Forum'],
    }),
    getForumById: builder.query<any, string>({
      query: (id) => `/forums/${id}`,
      providesTags: (result, error, id) => [{ type: 'Forum', id }],
    }),
  }),
});

export const { useGetForumsQuery, useGetForumByIdQuery } = forumsApi;
