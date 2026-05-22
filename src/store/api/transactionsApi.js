import { baseApi } from './baseApi'

export const transactionsApi = baseApi.injectEndpoints({
  endpoints: builder => ({

    // GET /api/transactions?search= — captain only, all transactions
    getTransactions: builder.query({
      query: (search = '') => `/transactions${search ? `?search=${encodeURIComponent(search)}` : ''}`,
      providesTags: result =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Transactions', id })),
              { type: 'Transactions', id: 'LIST' },
            ]
          : [{ type: 'Transactions', id: 'LIST' }],
    }),

    // GET /api/transactions/:memberId?search= — member or captain
    getMemberTransactions: builder.query({
      query: ({ memberId, search = '' }) =>
        `/transactions/${memberId}${search ? `?search=${encodeURIComponent(search)}` : ''}`,
      providesTags: (result, error, { memberId }) => [
        { type: 'MemberTransactions', id: memberId },
      ],
    }),

    // POST /api/transactions — member submits pending, captain submits auto-approved
    addTransaction: builder.mutation({
      query: body => ({
        url: '/transactions',
        method: 'POST',
        body,
      }),
      // Invalidate both the member's own list and the captain's full list
      invalidatesTags: (result, error, { memberId }) => [
        { type: 'MemberTransactions', id: memberId },
        { type: 'Transactions', id: 'LIST' },
        // Also refresh member balances shown in captain overview
        { type: 'Members', id: 'LIST' },
      ],
    }),

    // PATCH /api/transactions/:id/decide — captain approve/reject
    decideTransaction: builder.mutation({
      query: ({ id, status }) => ({
        url: `/transactions/${id}/decide`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (result) => [
        { type: 'Transactions', id: 'LIST' },
        // Invalidate the specific member's transaction list too
        ...(result ? [{ type: 'MemberTransactions', id: result.memberId }] : []),
        // Refresh member balances
        { type: 'Members', id: 'LIST' },
      ],
    }),

  }),
  overrideExisting: false,
})

export const {
  useGetTransactionsQuery,
  useGetMemberTransactionsQuery,
  useAddTransactionMutation,
  useDecideTransactionMutation,
} = transactionsApi
