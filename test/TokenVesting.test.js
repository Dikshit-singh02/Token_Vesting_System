const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TokenVesting", function () {
  let VestingToken, TokenVesting;
  let vestingToken, tokenVesting;
  let owner, beneficiary;

  beforeEach(async function () {
    [owner, beneficiary] = await ethers.getSigners();

    // Deploy VestingToken
    VestingToken = await ethers.getContractFactory("VestingToken");
    vestingToken = await VestingToken.deploy(ethers.parseEther("1000000"));
    await vestingToken.waitForDeployment();

    // Deploy TokenVesting
    TokenVesting = await ethers.getContractFactory("TokenVesting");
    tokenVesting = await TokenVesting.deploy(await vestingToken.getAddress());
    await tokenVesting.waitForDeployment();

    // Transfer tokens to vesting contract
    await vestingToken.transfer(
      await tokenVesting.getAddress(),
      ethers.parseEther("100000")
    );
  });

  it("Should add a beneficiary correctly", async function () {
    const startTime = Math.floor(Date.now() / 1000);
    const cliff = 60; // 1 minute
    const duration = 600; // 10 minutes
    const totalAmount = ethers.parseEther("1000");

    await tokenVesting.addBeneficiary(
      beneficiary.address,
      totalAmount,
      startTime,
      cliff,
      duration
    );

    const info = await tokenVesting.getBeneficiaryInfo(beneficiary.address);

    expect(info.totalAmount).to.equal(totalAmount);
    expect(info.cliff).to.equal(cliff);
    expect(info.duration).to.equal(duration);
  });

  it("Should calculate vested amount after time passes", async function () {
    const startTime = Math.floor(Date.now() / 1000);
    const cliff = 0;
    const duration = 100; // seconds
    const totalAmount = ethers.parseEther("1000");

    await tokenVesting.addBeneficiary(
      beneficiary.address,
      totalAmount,
      startTime,
      cliff,
      duration
    );

    // increase blockchain time by 50 seconds
    await ethers.provider.send("evm_increaseTime", [50]);
    await ethers.provider.send("evm_mine");

    const vested = await tokenVesting.calculateVestedAmount(beneficiary.address);

    // should be about half
    expect(vested).to.be.closeTo(
      ethers.parseEther("500"),
      ethers.parseEther("10")
    );
  });

  it("Should allow beneficiary to claim tokens", async function () {
    const startTime = Math.floor(Date.now() / 1000);
    const cliff = 0;
    const duration = 100;
    const totalAmount = ethers.parseEther("1000");

    await tokenVesting.addBeneficiary(
      beneficiary.address,
      totalAmount,
      startTime,
      cliff,
      duration
    );

    // move time forward
    await ethers.provider.send("evm_increaseTime", [100]);
    await ethers.provider.send("evm_mine");

    await tokenVesting.connect(beneficiary).claimTokens();

    const balance = await vestingToken.balanceOf(beneficiary.address);
    expect(balance).to.be.gt(0);
  });

  it("Should NOT allow non-beneficiary to claim", async function () {
    await expect(
      tokenVesting.connect(beneficiary).claimTokens()
    ).to.be.revertedWith("Not beneficiary");
  });
});
