import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

// export const baseApi = createApi({
//   reducerPath: 'api',
//   baseQuery: fetchBaseQuery({
//     baseUrl: 'http://localhost:3001/api',
//     // Send the session cookie on every request
//     credentials: 'include',
//   }),
//   // Tag types used across all injected endpoints
//   tagTypes: ['Members', 'Transactions', 'MemberTransactions', 'Session'],
//   // Empty endpoints — all real endpoints are injected from their own files
//   endpoints: () => ({}),
// })
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL,  // set this in Vercel dashboard
    credentials: 'include',
  }),
  tagTypes: ['Members', 'Transactions', 'MemberTransactions', 'Session'],
  endpoints: () => ({}),
})