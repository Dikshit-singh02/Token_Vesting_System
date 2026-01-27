// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title VestingToken
 * @dev ERC20 token contract for the vesting system.
 */
contract VestingToken is ERC20, Ownable {

    /**
     * @dev Constructor to initialize the token with name and symbol.
     * Mints an initial supply to the owner.
     */
    constructor(uint256 initialSupply)
        ERC20("VestingToken", "VTK")
        Ownable(msg.sender)
    {
        _mint(msg.sender, initialSupply);
    }

    /**
     * @dev Function to mint additional tokens, only callable by the owner.
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
