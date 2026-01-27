const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VestingToken", function () {
  let VestingToken, vestingToken, owner, addr1, addr2;

  beforeEach(async function () {
    VestingToken = await ethers.getContractFactory("VestingToken");
    [owner, addr1, addr2] = await ethers.getSigners();
    const initialSupply = ethers.utils.parseEther("1000000");
    vestingToken = await VestingToken.deploy(initialSupply);
    await vestingToken.deployed();
  });

  it("Should assign the total supply to the owner", async function () {
    const ownerBalance = await vestingToken.balanceOf(owner.address);
    expect(await vestingToken.totalSupply()).to.equal(ownerBalance);
  });

  it("Should allow owner to mint additional tokens", async function () {
    const mintAmount = ethers.utils.parseEther("1000");
    await vestingToken.mint(addr1.address, mintAmount);
    expect(await vestingToken.balanceOf(addr1.address)).to.equal(mintAmount);
  });

  it("Should not allow non-owner to mint tokens", async function () {
    const mintAmount = ethers.utils.parseEther("1000");
    await expect(vestingToken.connect(addr1).mint(addr2.address, mintAmount)).to.be.revertedWith("Ownable: caller is not the owner");
  });
});
