# FHELottery

A privacy-preserving lottery system using Zama's Fully Homomorphic Encryption (FHE) concepts and Ethereum smart contracts.

- Contracts: Hardhat (Solidity 0.8.x)
- Frontend: React + Vite + TypeScript + Ant Design
- Wallet: MetaMask via ethers v6
- Storage: On-chain (no DB)

## Workspaces

- `contracts/` — Solidity contracts, deploy scripts
- `frontend/` — Web app

## Quick Start

1) Install deps (from project root)
```
npm install
```

2) Build frontend
```
cd frontend
npm run build
```

3) Run hardhat local node (optional)
```
cd ../contracts
npx hardhat compile
```

## Deployments
See `DEPLOYMENT.md` for detailed steps (contracts on Sepolia and GitHub Pages).

## License
MIT

