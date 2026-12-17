import { apiSlice } from '@/store/apiSlice';

export const categoriesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategoriesByForum: builder.query<any[], string>({
      query: (forumId) => `/categories?forumId=${forumId}`,
      providesTags: ['Category'],
    }),
  }),
});

export const { useGetCategoriesByForumQuery } = categoriesApi;
