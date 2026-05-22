import { baseApi } from './baseApi'

export const authApi = baseApi.injectEndpoints({
  endpoints: builder => ({

    // GET /api/auth/me — called on app load to restore session from cookie
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['Session'],
    }),

    // POST /api/auth/login
    login: builder.mutation({
      query: body => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      // After login succeeds, invalidate the Session tag so getMe re-fetches
      // invalidatesTags: ['Session'],
    }),

    // POST /api/auth/logout
    logout: builder.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      // Nuke everything cached — member list, transactions, session
      invalidatesTags: ['Session', 'Members', 'Transactions', 'MemberTransactions'],
    }),

  }),
  overrideExisting: false,
})

export const {
  useGetMeQuery,
  useLoginMutation,
  useLogoutMutation,
} = authApi
