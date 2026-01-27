import React, { useState } from "react";
import { ethers, BrowserProvider, formatEther } from "ethers";
import "./App.css";

const TokenVestingABI = [
  "function calculateVestedAmount(address beneficiary) view returns (uint256)",
  "function claimTokens()",
  "function getBeneficiaryInfo(address beneficiary) view returns (uint256 totalAmount, uint256 startTime, uint256 cliff, uint256 duration, uint256 claimedAmount)"
];

const TOKEN_VESTING_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

function App() {
  const [account, setAccount] = useState("");
  const [tokenVesting, setTokenVesting] = useState(null);

  const [totalTokens, setTotalTokens] = useState("0");
  const [vestedTokens, setVestedTokens] = useState("0");
  const [claimedTokens, setClaimedTokens] = useState("0");
  const [claimableTokens, setClaimableTokens] = useState("0");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const vestingContract = new ethers.Contract(
        TOKEN_VESTING_ADDRESS,
        TokenVestingABI,
        signer
      );

      setAccount(accounts[0]);
      setTokenVesting(vestingContract);

      await loadVestingData(accounts[0], vestingContract);
    } catch (err) {
      setError("Wallet connection failed");
    }
  };

  const loadVestingData = async (address, contract) => {
    try {
      const info = await contract.getBeneficiaryInfo(address);
      const vested = await contract.calculateVestedAmount(address);

      const claimable = vested - info.claimedAmount;

      setTotalTokens(formatEther(info.totalAmount));
      setClaimedTokens(formatEther(info.claimedAmount));
      setVestedTokens(formatEther(vested));
      setClaimableTokens(formatEther(claimable));
    } catch (err) {
      setError("You are not a beneficiary");
    }
  };

  const claimTokens = async () => {
    setLoading(true);
    try {
      const tx = await tokenVesting.claimTokens();
      await tx.wait();
      await loadVestingData(account, tokenVesting);
    } catch (err) {
      setError("Claim failed");
    }
    setLoading(false);
  };

  return (
    <div className="App">
      <h1>Token Vesting DApp</h1>

      {!account ? (
        <button onClick={connectWallet}>Connect Wallet</button>
      ) : (
        <>
          <p>Wallet: {account}</p>
          <p>Total Tokens: {totalTokens} VTK</p>
          <p>Vested Tokens: {vestedTokens} VTK</p>
          <p>Claimed Tokens: {claimedTokens} VTK</p>
          <p>Claimable Tokens: {claimableTokens} VTK</p>

          <button
            onClick={claimTokens}
            disabled={loading || claimableTokens === "0"}
          >
            {loading ? "Claiming..." : "Claim Tokens"}
          </button>
        </>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default App;
