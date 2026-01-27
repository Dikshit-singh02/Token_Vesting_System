// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TokenVesting
 * @dev A contract for managing token vesting schedules.
 * The owner can add beneficiaries with custom vesting parameters.
 * Beneficiaries can claim their vested tokens over time.
 */
contract TokenVesting is Ownable {
    // Struct to hold vesting information for each beneficiary
    struct VestingSchedule {
        uint256 totalAmount;    // Total tokens allocated to beneficiary
        uint256 startTime;      // When vesting starts (Unix timestamp)
        uint256 cliff;          // Cliff period in seconds (no vesting before this)
        uint256 duration;       // Total vesting duration in seconds
        uint256 claimedAmount;  // Amount already claimed by beneficiary
    }

    // Mapping from beneficiary address to their vesting schedule
    mapping(address => VestingSchedule) public beneficiaries;

    // The ERC20 token being vested
    IERC20 public token;

    // Events
    event BeneficiaryAdded(address indexed beneficiary, uint256 totalAmount, uint256 startTime, uint256 cliff, uint256 duration);
    event TokensClaimed(address indexed beneficiary, uint256 amount);

    /**
     * @dev Constructor to set the token address
     * @param _token The address of the ERC20 token to be vested
     */
    constructor(address _token) {
        require(_token != address(0), "Token address cannot be zero");
        token = IERC20(_token);
    }

    /**
     * @dev Add a beneficiary with vesting schedule
     * Only the owner can call this function
     * @param beneficiary The address of the beneficiary
     * @param totalAmount Total tokens to vest
     * @param startTime When vesting starts
     * @param cliff Cliff period in seconds
     * @param duration Total vesting duration in seconds
     */
    function addBeneficiary(
        address beneficiary,
        uint256 totalAmount,
        uint256 startTime,
        uint256 cliff,
        uint256 duration
    ) external onlyOwner {
        require(beneficiary != address(0), "Beneficiary address cannot be zero");
        require(totalAmount > 0, "Total amount must be greater than zero");
        require(duration > 0, "Duration must be greater than zero");
        require(cliff <= duration, "Cliff cannot be longer than duration");
        require(beneficiaries[beneficiary].totalAmount == 0, "Beneficiary already exists");

        beneficiaries[beneficiary] = VestingSchedule({
            totalAmount: totalAmount,
            startTime: startTime,
            cliff: cliff,
            duration: duration,
            claimedAmount: 0
        });

        emit BeneficiaryAdded(beneficiary, totalAmount, startTime, cliff, duration);
    }

    /**
     * @dev Calculate the amount of tokens that have vested for a beneficiary
     * @param beneficiary The address of the beneficiary
     * @return The amount of tokens that have vested
     */
    function calculateVestedAmount(address beneficiary) public view returns (uint256) {
        VestingSchedule memory schedule = beneficiaries[beneficiary];
        require(schedule.totalAmount > 0, "Beneficiary not found");

        uint256 currentTime = block.timestamp;

        // If current time is before start time, nothing is vested
        if (currentTime < schedule.startTime) {
            return 0;
        }

        // If current time is before cliff, nothing is vested
        if (currentTime < schedule.startTime + schedule.cliff) {
            return 0;
        }

        // If current time is after vesting end, all tokens are vested
        if (currentTime >= schedule.startTime + schedule.duration) {
            return schedule.totalAmount;
        }

        // Calculate linear vesting
        uint256 timeElapsed = currentTime - schedule.startTime;
        uint256 vestedAmount = (schedule.totalAmount * timeElapsed) / schedule.duration;

        return vestedAmount;
    }

    /**
     * @dev Claim vested tokens
     * Can be called by the beneficiary or anyone on their behalf
     */
    function claimTokens() external {
        address beneficiary = msg.sender;
        VestingSchedule storage schedule = beneficiaries[beneficiary];
        require(schedule.totalAmount > 0, "Beneficiary not found");

        uint256 vestedAmount = calculateVestedAmount(beneficiary);
        uint256 claimableAmount = vestedAmount - schedule.claimedAmount;

        require(claimableAmount > 0, "No tokens available to claim");
        require(token.balanceOf(address(this)) >= claimableAmount, "Insufficient contract balance");

        schedule.claimedAmount += claimableAmount;

        // Transfer tokens to beneficiary
        require(token.transfer(beneficiary, claimableAmount), "Token transfer failed");

        emit TokensClaimed(beneficiary, claimableAmount);
    }

    /**
     * @dev Get beneficiary information
     * @param beneficiary The address of the beneficiary
     * @return totalAmount, startTime, cliff, duration, claimedAmount
     */
    function getBeneficiaryInfo(address beneficiary) external view returns (
        uint256 totalAmount,
        uint256 startTime,
        uint256 cliff,
        uint256 duration,
        uint256 claimedAmount
    ) {
        VestingSchedule memory schedule = beneficiaries[beneficiary];
        return (
            schedule.totalAmount,
            schedule.startTime,
            schedule.cliff,
            schedule.duration,
            schedule.claimedAmount
        );
    }
}
