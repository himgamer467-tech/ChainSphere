# Contracts (Polygon Amoy only)

    npm ci && npm test

## Deploy
1. Create a **new throwaway wallet** used only for testing. Never use a wallet holding real funds.
2. Get test POL from https://faucet.polygon.technology
3. In your own terminal (do not save the key in a file or share it):

       DEPLOYER_PRIVATE_KEY=0x... npm run deploy:amoy

4. Put the printed `NEXT_PUBLIC_CHARACTER_ADDRESS` in Vercel and redeploy.
