import { apiSlice } from '@/store/apiSlice';
import { Forum, Reply, Comment, Like, User, UserRole } from '@/types';

export const forumsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get forums based on user role
    getForums: builder.query<Forum[], { userId?: string; userRole?: UserRole } | void>({
      query: (params) => {
        if (params?.userId && params?.userRole) {
          return `/forums?userId=${params.userId}&userRole=${params.userRole}`;
        }
        return '/forums';
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Forum' as const, id })),
              { type: 'Forum', id: 'LIST' },
            ]
          : [{ type: 'Forum', id: 'LIST' }],
    }),
    
    getForumById: builder.query<Forum, string>({
      query: (id) => `/forums/${id}`,
      providesTags: (result, error, id) => [{ type: 'Forum', id }],
    }),
    
    createForum: builder.mutation<Forum, Partial<Forum> & Pick<Forum, 'title' | 'description' | 'slug'>>({
      query: (forum) => ({
        url: '/forums',
        method: 'POST',
        body: forum,
      }),
      invalidatesTags: [{ type: 'Forum', id: 'LIST' }],
    }),
    
    updateForum: builder.mutation<Forum, { id: string; body: Partial<Forum> }>({
      query: ({ id, body }) => ({
        url: `/forums/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Forum', id }, { type: 'Forum', id: 'LIST' }],
    }),
    
    deleteForum: builder.mutation<void, { id: string; userId: string; userRole: UserRole }>({
      query: ({ id }) => ({
        url: `/forums/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Forum', id }, { type: 'Forum', id: 'LIST' }],
    }),
    
    // Likes endpoints
    likeForum: builder.mutation<{ isLiked: boolean; likesCount: number }, { forumId: string }>({
      query: ({ forumId }) => ({
        url: `/forums/${forumId}/like`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, { forumId }) => [{ type: 'Forum', id: forumId }],
    }),
    
    // Comments endpoints
    getComments: builder.query<Comment[], string>({
      query: (forumId) => `/forums/${forumId}/comments`,
      providesTags: (result, forumId) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Comment' as const, id })),
              { type: 'Comment', id: forumId },
            ]
          : [{ type: 'Comment', id: forumId }],
    }),
    
    createComment: builder.mutation<Comment, Partial<Comment> & Pick<Comment, 'forumId' | 'content'>>({
      query: (comment) => ({
        url: `/forums/${comment.forumId}/comments`,
        method: 'POST',
        body: comment,
      }),
      invalidatesTags: (result, error, { forumId }) => [{ type: 'Comment', id: forumId }, { type: 'Forum', id: forumId }],
      onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
        // Optimistic update - add comment immediately
        const tempId = `temp-${Date.now()}`;
        const patchResult = dispatch(
          apiSlice.util.updateQueryData('getComments', arg.forumId, (draft) => {
            const optimisticComment = {
              id: tempId,
              forumId: arg.forumId,
              content: arg.content,
              userId: 'current-user',
              authorName: 'You',
              authorRole: 'user',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              likesCount: 0,
              repliesCount: 0,
              isLiked: false,
              replies: []
            } as Comment;
            draft.unshift(optimisticComment);
          })
        );

        try {
          const result = await queryFulfilled;
          // Replace optimistic comment with real comment from backend
          dispatch(
            apiSlice.util.updateQueryData('getComments', arg.forumId, (draft) => {
              const index = draft.findIndex(comment => comment.id === tempId);
              if (index !== -1 && result.data) {
                draft[index] = result.data;
              }
            })
          );
        } catch {
          // Revert optimistic update on error
          patchResult.undo();
        }
      },
    }),
    
    deleteComment: builder.mutation<void, { commentId: string; userId: string; userRole: UserRole }>({
      query: ({ commentId }) => ({
        url: `/forums/comments/${commentId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { commentId }) => [{ type: 'Comment', id: commentId }],
      onQueryStarted: async (arg, { dispatch, queryFulfilled, getState }) => {
        // Get the forumId from the current state or cache
        const state = getState() as any;
        
        // Find the forumId by looking through all getComments queries
        const allQueries = Object.entries(state.api.queries || {});
        let forumId = null;
        
        for (const [queryKey, queryData] of allQueries) {
          if (queryKey.startsWith('getComments(')) {
            const comments = (queryData as any)?.data;
            if (comments && Array.isArray(comments)) {
              const comment = comments.find(c => c.id === arg.commentId);
              if (comment) {
                forumId = comment.forumId;
                break;
              }
            }
          }
        }
        
        if (forumId) {
          const patchResult = dispatch(
            apiSlice.util.updateQueryData('getComments', forumId, (draft) => {
              const index = draft.findIndex(comment => comment.id === arg.commentId);
              if (index !== -1) {
                draft.splice(index, 1);
              }
            })
          );

          try {
            await queryFulfilled;
          } catch {
            patchResult.undo();
          }
        }
      },
    }),
    
    // Replies endpoints
    getReplies: builder.query<Reply[], { forumId: string; commentId: string }>({
      query: ({ forumId, commentId }) => `/forums/${forumId}/comments/${commentId}/replies`,
      providesTags: (result, error, { forumId, commentId }) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Reply' as const, id })),
              { type: 'Comment', id: commentId },
              { type: 'Forum', id: forumId },
            ]
          : [{ type: 'Reply', id: `${forumId}-${commentId}` }],
    }),
    
    createReply: builder.mutation<Reply, { forumId: string; commentId: string; content: string }>({
      query: ({ forumId, commentId, content }) => ({
        url: `/forums/${forumId}/comments/${commentId}/replies`,
        method: 'POST',
        body: { content },
      }),
      invalidatesTags: (result, error, { forumId, commentId }) => [
        { type: 'Reply', id: `${forumId}-${commentId}` },
        { type: 'Comment', id: commentId },
        { type: 'Forum', id: forumId },
      ],
      onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
        // Optimistic update - add reply immediately
        const patchResult = dispatch(
          apiSlice.util.updateQueryData('getComments', arg.forumId, (draft) => {
            const comment = draft.find(c => c.id === arg.commentId);
            if (comment) {
              const optimisticReply = {
                id: `temp-reply-${Date.now()}`,
                forumId: arg.forumId,
                commentId: arg.commentId,
                content: arg.content,
                authorId: 'current-user',
                authorName: 'You',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                likes: 0,
                isLiked: false
              } as Reply;
              
              if (!comment.replies) {
                comment.replies = [];
              }
              comment.replies.unshift(optimisticReply);
            }
          })
        );

        try {
          await queryFulfilled;
        } catch {
          // Revert optimistic update on error
          patchResult.undo();
        }
      },
    }),
    
    deleteReply: builder.mutation<void, { replyId: string; userId: string; userRole: UserRole }>({
      query: ({ replyId }) => ({
        url: `/replies/${replyId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { replyId }) => [{ type: 'Reply', id: replyId }],
    }),
    
    // User management (admin only)
    getUsers: builder.query<User[], void>({
      query: () => '/users',
      providesTags: ['User'],
    }),
    
    deleteUser: builder.mutation<void, string>({
      query: (userId) => ({
        url: `/users/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const { 
  useGetForumsQuery,
  useGetForumByIdQuery,
  useCreateForumMutation,
  useUpdateForumMutation,
  useDeleteForumMutation,
  useLikeForumMutation,
  useGetCommentsQuery,
  useCreateCommentMutation,
  useDeleteCommentMutation,
  useGetRepliesQuery,
  useCreateReplyMutation,
  useDeleteReplyMutation,
  useGetUsersQuery,
  useDeleteUserMutation
} = forumsApi;

