import { apiSlice } from '@/store/apiSlice';

export const threadsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getThreadsByCategory: builder.query<any[], string>({
      query: (categoryId) => `/threads?categoryId=${categoryId}`,
      providesTags: ['Thread'],
    }),
    getThreadById: builder.query<any, string>({
      query: (id) => `/threads/${id}`,
      providesTags: (result, error, id) => [{ type: 'Thread', id }],
    }),
    createThread: builder.mutation<any, any>({
      query: (body) => ({
        url: '/threads',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Thread'],
    }),
  }),
});

export const { useGetThreadsByCategoryQuery, useGetThreadByIdQuery, useCreateThreadMutation } = threadsApi;
