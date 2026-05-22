# Roommate Tracker

A React + Tailwind CSS app for managing shared expenses among roommates. Each member has a personal balance within a shared pool — they can credit money in and debit money out, subject to captain approval and a hard debit-blocking rule that prevents any balance from reaching zero or going negative.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
# Open http://localhost:5173

# 3. Build for production
npm run build
```

---

## Default Credentials

| Profile | PIN  |
|---------|------|
| Arjun   | 1111 |
| Priya   | 2222 |
| Rahul   | 3333 |
| Sneha   | 4444 |
| Captain | 0000 |

> PINs and member data can be changed by the Captain from the **Members** tab.

---

## How It Works

### The core problem this solves
All roommates share a single common bank account. Each member credits money into the pool from their personal account and then debits from the pool for daily expenses. The risk: someone can debit more than they've contributed, either accidentally or intentionally, until the pool hits zero.

### The solution
- Every debit request is **blocked at submission** if it would bring the member's personal balance to zero or below.
- The same check runs again when the Captain tries to **approve** a debit — protecting against edge cases where other transactions changed the balance between submission and approval.
- Only **approved** transactions count toward a member's balance. Pending and rejected ones are visible in history but have no financial effect.

### Roles

**Member**
- Views their own dashboard: total credited, total debited, current balance.
- Submits credit or debit requests — these go to **pending** status and await captain approval.
- Can search their transaction history by note or amount.

**Captain**
- Has no personal balance — admin only.
- Approves or rejects pending member transactions.
- Can directly credit or debit any member's account — these are **auto-approved** and appear in the member's history tagged "by Captain". Used for manual corrections when disputes arise.
- Can add new members (name, PIN, avatar color) and remove existing ones. Removed members' transaction history is preserved.
- Sees a full overview of all member balances and the total pool balance.
- Can search all transactions across all members.

---

## Project Structure

```
roommate-tracker/
├── index.html                  # HTML entry point (loads Google Fonts)
├── vite.config.js              # Vite build config
├── tailwind.config.js          # Tailwind CSS config (custom fonts)
├── postcss.config.js           # PostCSS config (required by Tailwind)
├── package.json
└── src/
    ├── main.jsx                # React DOM root — mounts <App />
    ├── App.jsx                 # Router setup, wraps everything in AppProvider + AuthProvider
    ├── index.css               # Global styles, Tailwind directives, component classes
    ├── context/
    │   ├── AppContext.jsx      # Global state: useReducer + localStorage persistence
    │   └── AuthContext.jsx     # In-memory session state (clears on page refresh)
    ├── utils/
    │   └── index.js            # fmt(), initials(), nowDate(), generateId() helpers
    ├── pages/
    │   ├── ProfileSelect.jsx   # "/" — profile grid + captain entry button
    │   ├── PinEntry.jsx        # "/pin/:memberId" — 4-digit PIN keypad
    │   ├── MemberDashboard.jsx # "/member/:memberId" — member's full dashboard
    │   └── CaptainDashboard.jsx# "/captain" — admin dashboard with 4 tabs
    └── components/
        └── Shared/
            ├── Avatar.jsx             # Colored initials avatar
            ├── TopBar.jsx             # Page header with sign-out button
            ├── SearchBar.jsx          # Reusable text search input
            ├── TransactionBadges.jsx  # TypeBadge (credit/debit) + StatusBadge
            └── ProtectedRoute.jsx     # MemberRoute + CaptainRoute guards
```

---

## File-by-file Reference

### `src/context/AuthContext.jsx`

Manages the in-memory login session using `useState`. Intentionally **not** persisted — refreshing the page always takes you back to profile select.

**Session shape:**
```js
// Member session
{ role: 'member', memberId: string }

// Captain session
{ role: 'captain' }

// Logged out
null
```

**Exported hook — `useAuth()`** returns:

| Function | Description |
|---|---|
| `loginMember(memberId)` | Called by PinEntry on correct member PIN |
| `loginCaptain()` | Called by PinEntry on correct captain PIN |
| `logout()` | Clears the session, called on sign-out |
| `isAuthorisedMember(memberId)` | Returns true if session matches the given member |
| `isAuthorisedCaptain()` | Returns true if session is a captain session |

---

### `src/components/Shared/ProtectedRoute.jsx`

Two guard components wrapping protected pages:

- **`<MemberRoute memberId>`** — renders children only if `isAuthorisedMember(memberId)` is true. Any other attempt to reach `/member/:memberId` (direct URL, back button after logout, wrong member) redirects to `/`.
- **`<CaptainRoute>`** — renders children only if `isAuthorisedCaptain()` is true. Direct navigation to `/captain` without PIN redirects to `/`.

`App.jsx` uses a `<ProtectedMember>` wrapper component to read the `:memberId` param and pass it into `<MemberRoute>`, since hooks can only be called inside components.

---

### `src/context/AppContext.jsx`

The single source of truth for the entire app. Uses React's `useReducer` for state transitions and persists to `localStorage` under the key `roommate_tracker_v1`.

**State shape:**
```js
{
  members: [
    { id: string, name: string, pin: string, colorIdx: number }
  ],
  captainPin: string,       // default "0000"
  transactions: [
    {
      id: string,
      memberId: string,
      memberName: string,
      type: 'credit' | 'debit',
      amount: number,
      note: string,
      status: 'pending' | 'approved' | 'rejected',
      date: string,         // formatted as "DD Mon YYYY"
      initiatedBy: 'self' | 'captain'
    }
  ],
  nextId: number            // auto-incrementing ID counter
}
```

**Exported reducer actions:**

| Action type | Payload | Effect |
|---|---|---|
| `ADD_TRANSACTION` | transaction object (without id) | Appends transaction, increments nextId |
| `DECIDE_TRANSACTION` | `{ id, status }` | Updates a transaction's status |
| `ADD_MEMBER` | member object (without id) | Appends member, increments nextId |
| `REMOVE_MEMBER` | `{ id }` | Removes member; their transactions stay |

**Exported hooks:**
- `useApp()` — returns `{ state, dispatch }`
- `useMemberBalance(memberId, onlyApproved?)` — returns `{ credited, debited, balance }`. The `onlyApproved` flag (default `true`) means only approved transactions affect the balance.

**Exported constant:**
- `MEMBER_COLORS` — array of 6 `{ color, bg }` objects used for avatar styling.

---


### `src/utils/index.js`

| Function | Description |
|---|---|
| `fmt(n)` | Formats a number as Indian rupee string: `₹1,23,456` |
| `initials(name)` | Returns up to 2 initials: `"Arjun Sharma"` → `"AS"` |
| `nowDate()` | Returns today formatted as `"20 May 2026"` |
| `generateId()` | Returns a cryptographically random UUID v4 via `crypto.randomUUID()`. Used for all `member.id` and `transaction.id` values — never sequential counters. |

---

### `src/pages/ProfileSelect.jsx`

Route: `/`

Renders a 2-column grid of member profile cards. Tapping any card navigates to `/pin/:memberId`. A separate Captain button at the bottom navigates to `/pin/captain`.

---

### `src/pages/PinEntry.jsx`

Route: `/pin/:memberId` (also handles `memberId === "captain"`)

Renders a numeric keypad. On 4 digits entered, compares against the stored PIN:
- Correct → navigates to `/member/:memberId` or `/captain`
- Incorrect → clears input and shows error

No brute-force protection is implemented (this is a household trust app, not a bank).

---

### `src/pages/MemberDashboard.jsx`

Route: `/member/:memberId`

**Metrics row** — credited, debited, current balance (from `useMemberBalance`). Balance is color-coded: white if positive, red if zero or negative (shouldn't happen under normal use, but shown defensively).

**Add transaction tab**
- Type selector: Credit / Debit (toggle buttons)
- Amount input (number)
- Note input (text)
- On submit: debit check runs — if `amount >= balance`, submission is blocked with an inline error message. Otherwise, transaction is added with `status: 'pending'`.

**History tab**
- All transactions for this member, newest first.
- Text search filters by note or amount.
- Pending count badge shows on the tab label.
- Transactions initiated by the captain show a "· by Captain" label.

---

### `src/pages/CaptainDashboard.jsx`

Route: `/captain`

Contains four sub-components rendered via tab state (no separate routes — all within one page).

**Overview tab (`<Overview />`)**
Calculates total pool balance by summing all member balances. Shows a metric card for the total and a card per member showing credited, debited, and current balance.

**Pending tab (`<PendingApprovals />`)**
Lists all transactions with `status === 'pending'`. Each card shows member name, type+amount badge, date, note, and Approve/Reject buttons.

On approve of a debit: re-runs the balance check. If the member's current approved balance would go to zero or below, approval is blocked with an `alert()` and the transaction stays pending.

**All transactions tab (`<AllTransactions />`)**
Full transaction log, newest first, across all members. Searchable by name, note, or amount.

**Members tab (`<ManageMembers />`)**
- Add member form: name, 4-digit PIN (validated for uniqueness), color picker (6 presets).
- Member list with inline remove button — shows a confirm/cancel pair before deleting.
- Collapsible **Direct transaction** panel (`<CaptainTransaction />`):
  - Select member, choose credit/debit, enter amount and note.
  - On submit: same debit block logic applies.
  - On success: transaction is saved with `status: 'approved'` and `initiatedBy: 'captain'` — no approval step needed.

---

### `src/components/Shared/`

**`Avatar.jsx`**
Renders a circular div with the member's initials, sized via a `size` prop (`sm` / `md` / `lg`). Color comes from `MEMBER_COLORS[member.colorIdx]`.

**`TopBar.jsx`**
Page header with a title, optional subtitle, and a "Sign out" button that navigates to `/` by default (or calls `onSignOut` prop if provided).

**`SearchBar.jsx`**
A controlled text input with a search icon. Accepts `value`, `onChange`, and `placeholder` props.

**`TransactionBadges.jsx`**
- `<TypeBadge type amount />` — green "+₹X" for credit, red "−₹X" for debit, using `font-mono`.
- `<StatusBadge status />` — amber for pending, green for approved, red for rejected.

---

### `src/index.css`

Defines all reusable CSS component classes using Tailwind's `@layer components`. Key classes:

| Class | Used for |
|---|---|
| `.screen-container` | Max-width centered page wrapper |
| `.card` | Dark rounded panel |
| `.metric-card` | Centered stat display |
| `.btn-primary` | Amber fill CTA button |
| `.btn-ghost` | Outlined secondary button |
| `.btn-success` / `.btn-danger` | Approve/reject action buttons |
| `.input-field` | Styled text/number/select input |
| `.tab-item` | Navigation tab, `.active` modifier adds amber underline |
| `.badge-credit/debit/pending/approved/rejected` | Inline status chips |
| `.tx-row` | Flex row for transaction list items |
| `.key-btn` | PIN keypad key |
| `.avatar` | Base style for Avatar component |

---

## Data Flow

```
User action (e.g. submit transaction)
        │
        ▼
   Page component calls dispatch({ type, payload })
        │
        ▼
   reducer() in AppContext.jsx computes next state
        │
        ├──▶ saveState() writes to localStorage
        │
        └──▶ React re-renders components reading from useApp() / useMemberBalance()
```

---

## Extending the App

**Change the captain PIN**
Edit `captainPin` in `DEFAULT_STATE` in `AppContext.jsx`. Existing localStorage state won't be affected — to reset, clear `roommate_tracker_v1` from localStorage.

**Add more avatar colors**
Append `{ color: string, bg: string }` entries to the `MEMBER_COLORS` array in `AppContext.jsx`.

**Add more transaction filters**
In `MemberDashboard.jsx` and `AllTransactions`, extend the `filtered` array logic. The search currently matches `note` and `amount`; you can add `type` or `status` comparisons.

**Persist to a backend**
Replace the `saveState()` / `loadState()` calls in `AppContext.jsx` with API calls. The reducer logic and all UI components stay unchanged.

---

## Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| React | 18 | UI framework |
| React Router | 6 | Client-side routing |
| Tailwind CSS | 3 | Utility-first styling |
| Vite | 5 | Dev server and build tool |
| DM Sans / DM Mono | — | Typography (Google Fonts) |

---

## State Management — Redux RTK Query

The app uses **Redux Toolkit** with **RTK Query** for all server state. There is no more `localStorage` or `useReducer` for data — everything is fetched from, and written to, the backend API.

### Store structure

```
src/store/
  index.js              # configureStore — combines authSlice + baseApi
  authSlice.js          # In-memory session state, populated via extraReducers
  api/
    baseApi.js          # createApi — single instance, baseUrl, tagTypes
    authApi.js          # login, logout, getMe — injected endpoints
    membersApi.js       # getMembers, addMember, removeMember
    transactionsApi.js  # getTransactions, getMemberTransactions,
                        # addTransaction, decideTransaction
```

### How data flows

```
Component mounts
      │
      ▼
RTK Query hook (e.g. useGetMembersQuery)
      │
      ├─ Cache hit?  → return cached data immediately, no network call
      │
      └─ Cache miss? → fetch from backend → store in Redux cache → re-render
                                │
                          Mutation succeeds
                                │
                          invalidatesTags → re-fetches affected queries automatically
```

### Tag invalidation map

| Mutation | Tags invalidated | Effect |
|---|---|---|
| `login` | `Session` | `getMe` re-fetches |
| `logout` | `Session`, `Members`, `Transactions`, `MemberTransactions` | All caches cleared |
| `addMember` | `Members LIST` | Member list re-fetches |
| `removeMember` | `Members [id]`, `Members LIST` | Member list re-fetches |
| `addTransaction` | `MemberTransactions [memberId]`, `Transactions LIST`, `Members LIST` | Member tx list, all tx list, and balances re-fetch |
| `decideTransaction` | `Transactions LIST`, `MemberTransactions [memberId]`, `Members LIST` | All views showing that tx re-fetch |

### Session restoration on page refresh

`AppInit` (rendered once at root) fires `GET /api/auth/me` on mount. If the server session cookie is still alive, the server returns the session object, the `authSlice` extraReducer stores it, and `AppInit` calls `loginMember`/`loginCaptain` on `AuthContext` — restoring protected route access without re-entering a PIN.

If the cookie is expired or absent, `getMe` returns 401, `authSlice` sets `session: null`, and the user sees the profile select screen.

### `authSlice.js`

Manages the session object in Redux state. Does not fetch data itself — it listens to `authApi` endpoint outcomes via `extraReducers`:

| Matcher | Action |
|---|---|
| `getMe.matchFulfilled` | Sets session from cookie restore |
| `getMe.matchRejected` | Clears session (no active cookie) |
| `login.matchFulfilled` | Sets session from login response |
| `logout.matchFulfilled` | Clears session |

### RTK hooks used per page

| Page | Hooks |
|---|---|
| `ProfileSelect` | `useGetMembersQuery` |
| `PinEntry` | `useGetMembersQuery` (avatar), `useLoginMutation` |
| `MemberDashboard` | `useGetMembersQuery`, `useGetMemberTransactionsQuery`, `useAddTransactionMutation`, `useLogoutMutation` |
| `CaptainDashboard / Overview` | `useGetMembersQuery` |
| `CaptainDashboard / Pending` | `useGetTransactionsQuery`, `useGetMembersQuery`, `useDecideTransactionMutation` |
| `CaptainDashboard / All transactions` | `useGetTransactionsQuery`, `useGetMembersQuery` |
| `CaptainDashboard / Members` | `useGetMembersQuery`, `useAddMemberMutation`, `useRemoveMemberMutation`, `useAddTransactionMutation` |
