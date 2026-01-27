# Token Vesting DApp

A fully functional Token Vesting Decentralized Application (DApp) built with Solidity, Hardhat, React, and ethers.js. This DApp allows users to vest tokens over time and claim them as they become available.

## Features

- **ERC20 Token Contract**: Custom token (VTK) for vesting.
- **Vesting Contract**: Manages token vesting schedules with cliff periods.
- **React Frontend**: Dashboard to view vesting details and claim tokens.
- **MetaMask Integration**: Connect wallet and interact with the blockchain.
- **Hardhat Deployment**: Scripts to deploy contracts to local or test networks.

## Smart Contracts

### VestingToken.sol
- ERC20 token contract.
- Owner can mint additional tokens.
- Initial supply minted to the owner.

### TokenVesting.sol
- Manages vesting schedules for beneficiaries.
- Owner can add beneficiaries with custom start time, cliff, duration, and total tokens.
- Functions to calculate vested amounts and claim tokens.

## Frontend

- Connect to MetaMask wallet.
- Display wallet address, total tokens, vested tokens, claimed tokens, and claimable tokens.
- Claim tokens button.

## Prerequisites

- Node.js (version 16 or higher recommended, though Hardhat warns about 25+)
- MetaMask browser extension
- Hardhat (installed via npm)

## Installation

1. Clone the repository:
   ```
   git clone https://github.com/Dikshit-singh02/Token_Vesting_System.git
   cd Token_Vesting_System
   ```

2. Install dependencies for the project:
   ```
   npm install
   ```

3. Install dependencies for the frontend:
   ```
   cd frontend
   npm install
   cd ..
   ```

## Deployment

1. Start a local Hardhat network:
   ```
   npx hardhat node
   ```

2. In a new terminal, deploy the contracts:
   ```
   npx hardhat run scripts/deploy.js --network localhost
   ```

   Note the deployed contract addresses from the console output.

3. Update the contract addresses in `frontend/src/App.js`:
   - Replace `VESTING_TOKEN_ADDRESS` with the VestingToken address.
   - Replace `TOKEN_VESTING_ADDRESS` with the TokenVesting address.

## Running the DApp

1. Start the React development server:
   ```
   cd frontend
   npm start
   ```

2. Open your browser and go to `http://localhost:3000`.

3. Connect your MetaMask wallet and interact with the DApp.

## Usage

1. **Connect Wallet**: Click "Connect MetaMask" to connect your wallet.
2. **View Dashboard**: See your vesting details.
3. **Claim Tokens**: Click "Claim Tokens" to claim available tokens.

## Testing

Run the Hardhat tests:
```
npx hardhat test
```

## Project Structure

```
Token_Vesting_System/
├── contracts/
│   ├── VestingToken.sol
│   └── TokenVesting.sol
├── scripts/
│   └── deploy.js
├── test/
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   └── App.css
│   └── ...
├── hardhat.config.js
├── package.json
└── README.md
```

## Detailed Comments

All Solidity functions and major code blocks have detailed comments for beginners to understand the logic and flow.

## License

This project is licensed under the MIT License.

