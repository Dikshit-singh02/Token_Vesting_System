import { ethers } from "hardhat";

async function main() {
  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Deploy VestingToken
  const initialSupply = ethers.utils.parseEther("1000000"); // 1 million tokens
  const VestingToken = await ethers.getContractFactory("VestingToken");
  const vestingToken = await VestingToken.deploy(initialSupply);
  await vestingToken.deployed();
  console.log("VestingToken deployed to:", vestingToken.address);

  // Deploy TokenVesting
  const TokenVesting = await ethers.getContractFactory("TokenVesting");
  const tokenVesting = await TokenVesting.deploy(vestingToken.address);
  await tokenVesting.deployed();
  console.log("TokenVesting deployed to:", tokenVesting.address);

  // Transfer some tokens to the vesting contract for vesting
  const vestingAmount = ethers.utils.parseEther("100000"); // 100k tokens for vesting
  await vestingToken.transfer(tokenVesting.address, vestingAmount);
  console.log("Transferred", ethers.utils.formatEther(vestingAmount), "tokens to TokenVesting contract");

  // Example: Add a beneficiary (in a real scenario, this would be done by the owner)
  const beneficiary = "0xYourBeneficiaryAddressHere"; // Replace with actual address
  const totalAmount = ethers.utils.parseEther("10000"); // 10k tokens
  const startTime = Math.floor(Date.now() / 1000); // Current time
  const cliff = 60 * 60 * 24 * 30; // 30 days
  const duration = 60 * 60 * 24 * 365; // 1 year

  await tokenVesting.addBeneficiary(beneficiary, totalAmount, startTime, cliff, duration);
  console.log("Added beneficiary:", beneficiary);

  console.log("Deployment completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
