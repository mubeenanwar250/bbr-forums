import { apiSlice } from '@/store/apiSlice';

export const repliesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRepliesByThread: builder.query<any[], string>({
      query: (threadId) => `/replies/${threadId}/replies`,
      providesTags: ['Reply'],
    }),
    createReply: builder.mutation<any, { threadId: string; content: string }>({
      query: ({ threadId, ...body }) => ({
        url: `/replies/${threadId}/replies`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Reply'],
    }),
  }),
});

export const { useGetRepliesByThreadQuery, useCreateReplyMutation } = repliesApi;
