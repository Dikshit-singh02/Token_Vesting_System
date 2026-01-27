// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title VestingToken
 * @dev ERC20 token contract for the vesting system.
 * The owner can mint tokens initially.
 */
contract VestingToken is ERC20, Ownable {
    /**
     * @dev Constructor to initialize the token with name and symbol.
     * Mints an initial supply to the owner.
     */
    constructor(uint256 initialSupply) ERC20("VestingToken", "VTK") {
        _mint(msg.sender, initialSupply);
    }

    /**
     * @dev Function to mint additional tokens, only callable by the owner.
     * @param to The address to mint tokens to.
     * @param amount The amount of tokens to mint.
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
