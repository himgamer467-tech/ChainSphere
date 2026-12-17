# ChainSphere
One Chain. Endless Possibilities.

## Status
**Phase 1 (frontend and navigation)** only.
- Works: all routes, mobile navigation, address/amount checks, payment link + QR, memory game, reputation formula.
- Not yet: auth, wallet connection, sending, database, XP, NFTs, smart contracts.

## Install
    npm ci
    npm run dev

## Check
    npm run typecheck && npm test && npm run build

## Deploy (Vercel)
Import the GitHub repo in Vercel; the Next.js preset needs no changes. No environment variables are needed for Phase 1. See `.env.example` for later phases.

## Smart contracts
None yet. Deployment docs will be added with the first contract (Amoy testnet only).

## Safety
Testnet only. Never commit keys, and never enter a seed phrase into any page.
