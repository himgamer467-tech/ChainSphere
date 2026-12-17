# ChainSphere
One Chain. Endless Possibilities. A Polygon Amoy (testnet) app: payments, reputation and GameFi.

## Features
- Sign-in: Google, email + password, Ethereum wallet (Supabase Auth)
- Wallet linking by signed one-time message; MetaMask/browser wallet and WalletConnect
- POL send with receipt check, server-verified history, payment links + QR
- Reputation 0-1000 (formula in `src/lib/reputation.ts`), badges, public profiles, leaderboards
- Memory game with server-side deck, XP, daily/weekly missions
- NFT character contract (`contracts/`)

## Setup
1. **Supabase:** create a free project. In SQL Editor run `supabase/migrations/0001_init.sql`.
2. **Auth:** under Authentication > Providers enable Email, Google (needs a Google OAuth client) and Web3 Wallet (Ethereum). Under URL Configuration set the Site URL and add `<site>/dashboard` as a redirect URL.
3. **WalletConnect (optional):** get a free project ID at https://cloud.reown.com
4. Copy `.env.example` to `.env.local` and fill it in.

## Environment checklist
| Variable | Required | Secret |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | yes | no |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | yes | no |
| SUPABASE_SERVICE_ROLE_KEY | yes | **yes** |
| NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID | optional | no |
| NEXT_PUBLIC_AMOY_RPC_URL | optional | no |
| NEXT_PUBLIC_CHARACTER_ADDRESS | after contract deploy | no |

## Run and test
    npm ci
    npm run dev
    npm run typecheck && npm test && npm run build

## Deploy (Vercel)
Import this repo, add the variables above, deploy. Then update the Supabase Site and redirect URLs.

## Limits to know
- Testnet only. ERC-20/stablecoins are not implemented.
- Only payments sent through the app by a linked wallet are recorded. If saving fails after confirmation, the Send page offers a re-check on the same device.
- Testnet activity and the game can be automated by bots; scores and XP have no monetary value.
- Public profiles show the linked wallet address.
- Sessions live in the browser; pages gate on sign-in and data is protected by Row Level Security.
- `npm audit` reports advisories (zod, semver) inside the WalletConnect dependency chain. Recheck before any production use.
- Not security audited.

## Manual test list (needs a real project and wallet)
Email, Google and wallet sign-in; link wallet; switch to Amoy; send 0.001 POL; history and reputation update; reject a transaction; play a game; claim a mission; leaderboard; phone layout.
