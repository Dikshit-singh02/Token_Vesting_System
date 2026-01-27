// import { ethers } from "hardhat";
import pkg from "hardhat";
const { ethers } = pkg;

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with:", deployer.address);

  // Deploy VestingToken
  const initialSupply = ethers.parseEther("1000000"); // 1,000,000 VTK
  const VestingToken = await ethers.getContractFactory("VestingToken");
  const vestingToken = await VestingToken.deploy(initialSupply);
  await vestingToken.waitForDeployment();

  const vestingTokenAddress = await vestingToken.getAddress();
  console.log("VestingToken deployed to:", vestingTokenAddress);

  // Deploy TokenVesting
  const TokenVesting = await ethers.getContractFactory("TokenVesting");
  const tokenVesting = await TokenVesting.deploy(vestingTokenAddress);
  await tokenVesting.waitForDeployment();

  const tokenVestingAddress = await tokenVesting.getAddress();
  console.log("TokenVesting deployed to:", tokenVestingAddress);

  // Transfer tokens to vesting contract
  const vestingAmount = ethers.parseEther("100000"); // 100k VTK
  const tx1 = await vestingToken.transfer(tokenVestingAddress, vestingAmount);
  await tx1.wait();

  console.log("Transferred 100000 VTK to vesting contract");

  // Add beneficiary (your MetaMask address)
  const beneficiary = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";

  const totalAmount = ethers.parseEther("10000"); // 10k VTK
  const startTime = Math.floor(Date.now() / 1000);
  const cliff = 60 * 60 * 24 * 30; // 30 days
  const duration = 60 * 60 * 24 * 365; // 1 year

  const tx2 = await tokenVesting.addBeneficiary(
    beneficiary,
    totalAmount,
    startTime,
    cliff,
    duration
  );
  await tx2.wait();

  console.log("Beneficiary added:", beneficiary);
  console.log("Deployment completed ✅");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
