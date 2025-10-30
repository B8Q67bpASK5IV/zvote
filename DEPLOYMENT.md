# FHELottery Deployment Guide

This guide covers contract deployment (Sepolia) and frontend deployment (GitHub Pages).

## Prerequisites
- Node.js 18+
- MetaMask
- Sepolia RPC (e.g., Infura) and test ETH
- GitHub repository

## Environment
Create `.env` at project root based on `env.example`:
```
SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=your_private_key_here
VITE_CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000
```

## Deploy contracts (Sepolia)
```
cd contracts
npm install
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```
Copy the deployed address and set `VITE_CONTRACT_ADDRESS` in `.env`.

## Run frontend (dev)
```
cd ../frontend
npm install
npm run dev
```

## Build frontend
```
npm run build
```
Artifacts in `frontend/dist`.

## Deploy to GitHub Pages
1) Ensure `frontend/vite.config.ts` has:
```
base: '/FHELottery/'
```
2) Ensure `HashRouter` is used in `frontend/src/App.tsx`.
3) Push code to GitHub main:
```
cd ..
git init
git add .
git commit -m "init fhelottery"
git branch -M main
git remote add origin https://github.com/<your-account>/FHELottery.git
git push -u origin main
```
4) Publish GH Pages:
```
cd frontend
npm run deploy
```
5) In GitHub → Settings → Pages:
- Source: `gh-pages` branch, folder `/root`.

Visit: `https://<your-account>.github.io/FHELottery/`

## Troubleshooting
- Blank page/404: check `base` path and `HashRouter`.
- Contract calls fail: verify `VITE_CONTRACT_ADDRESS` and network in MetaMask.
- Insufficient funds: get Sepolia test ETH.

