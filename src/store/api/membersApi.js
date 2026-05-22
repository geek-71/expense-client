import { baseApi } from './baseApi'

export const membersApi = baseApi.injectEndpoints({
  endpoints: builder => ({

    // GET /api/members — captain only, returns members with balance
    getMembers: builder.query({
      query: () => '/members',
      providesTags: result =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Members', id })),
              { type: 'Members', id: 'LIST' },
            ]
          : [{ type: 'Members', id: 'LIST' }],
    }),

    // POST /api/members
    addMember: builder.mutation({
      query: body => ({
        url: '/members',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Members', id: 'LIST' }],
    }),

    // DELETE /api/members/:id
    removeMember: builder.mutation({
      query: id => ({
        url: `/members/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Members', id },
        { type: 'Members', id: 'LIST' },
      ],
    }),

  }),
  overrideExisting: false,
})

export const {
  useGetMembersQuery,
  useAddMemberMutation,
  useRemoveMemberMutation,
} = membersApi
