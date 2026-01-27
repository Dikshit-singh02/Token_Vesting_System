import React, { useState, useEffect } from 'react';
import { ethers, BrowserProvider, formatEther, parseEther } from 'ethers';
import './App.css';

// Contract ABIs (simplified for this example)
const VestingTokenABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)"
];

const TokenVestingABI = [
  "function addBeneficiary(address beneficiary, uint256 totalAmount, uint256 startTime, uint256 cliff, uint256 duration)",
  "function vestedAmount(address beneficiary) view returns (uint256)",
  "function claimedAmount(address beneficiary) view returns (uint256)",
  "function claimableAmount(address beneficiary) view returns (uint256)",
  "function claim()",
  "function getBeneficiaryInfo(address beneficiary) view returns (uint256 totalAmount, uint256 startTime, uint256 cliff, uint256 duration, uint256 claimed)"
];

// Contract addresses (update these after deployment)
const VESTING_TOKEN_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // Replace with actual deployed address
const TOKEN_VESTING_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; // Replace with actual deployed address

function App() {
  const [account, setAccount] = useState('');
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [vestingToken, setVestingToken] = useState(null);
  const [tokenVesting, setTokenVesting] = useState(null);
  const [totalTokens, setTotalTokens] = useState(0);
  const [vestedTokens, setVestedTokens] = useState(0);
  const [claimedTokens, setClaimedTokens] = useState(0);
  const [claimableTokens, setClaimableTokens] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Connect to MetaMask
  const connectWallet = async () => {
    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);

        const provider = new BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        setProvider(provider);
        setSigner(signer);

        // Initialize contracts
        const vestingTokenContract = new ethers.Contract(VESTING_TOKEN_ADDRESS, VestingTokenABI, signer);
        const tokenVestingContract = new ethers.Contract(TOKEN_VESTING_ADDRESS, TokenVestingABI, signer);
        setVestingToken(vestingTokenContract);
        setTokenVesting(tokenVestingContract);

        // Load vesting data
        await loadVestingData(accounts[0], tokenVestingContract, vestingTokenContract);
      } else {
        setError('MetaMask not detected. Please install MetaMask.');
      }
    } catch (err) {
      setError('Failed to connect wallet: ' + err.message);
    }
  };

  // Load vesting data for the connected account
  const loadVestingData = async (address, vestingContract, tokenContract) => {
    try {
      // Get beneficiary info
      const beneficiaryInfo = await vestingContract.getBeneficiaryInfo(address);
      const totalAmount = formatEther(beneficiaryInfo.totalAmount);
      const claimed = formatEther(beneficiaryInfo.claimed);

      // Calculate vested and claimable amounts
      const vested = await vestingContract.vestedAmount(address);
      const claimable = await vestingContract.claimableAmount(address);

      setTotalTokens(totalAmount);
      setClaimedTokens(claimed);
      setVestedTokens(formatEther(vested));
      setClaimableTokens(formatEther(claimable));
    } catch (err) {
      console.error('Error loading vesting data:', err);
      setError('Failed to load vesting data. You might not be a beneficiary.');
    }
  };

  // Claim tokens
  const claimTokens = async () => {
    if (!tokenVesting) return;

    setLoading(true);
    setError('');
    try {
      const tx = await tokenVesting.claim();
      await tx.wait();
      alert('Tokens claimed successfully!');
      // Reload data after claiming
      await loadVestingData(account, tokenVesting, vestingToken);
    } catch (err) {
      setError('Failed to claim tokens: ' + err.message);
    }
    setLoading(false);
  };

  // Listen for account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          if (tokenVesting && vestingToken) {
            loadVestingData(accounts[0], tokenVesting, vestingToken);
          }
        } else {
          setAccount('');
        }
      });
    }
  }, [tokenVesting, vestingToken]);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Token Vesting DApp</h1>
        {!account ? (
          <button onClick={connectWallet} className="connect-button">
            Connect MetaMask
          </button>
        ) : (
          <div className="dashboard">
            <div className="wallet-info">
              <h2>Wallet Address: {account}</h2>
            </div>

            <div className="vesting-info">
              <div className="info-card">
                <h3>Total Tokens</h3>
                <p>{totalTokens} VTK</p>
              </div>
              <div className="info-card">
                <h3>Vested Tokens</h3>
                <p>{vestedTokens} VTK</p>
              </div>
              <div className="info-card">
                <h3>Claimed Tokens</h3>
                <p>{claimedTokens} VTK</p>
              </div>
              <div className="info-card">
                <h3>Claimable Tokens</h3>
                <p>{claimableTokens} VTK</p>
              </div>
            </div>

            <button
              onClick={claimTokens}
              disabled={loading || parseFloat(claimableTokens) === 0}
              className="claim-button"
            >
              {loading ? 'Claiming...' : 'Claim Tokens'}
            </button>
          </div>
        )}

        {error && <p className="error">{error}</p>}
      </header>
    </div>
  );
}

export default App;
