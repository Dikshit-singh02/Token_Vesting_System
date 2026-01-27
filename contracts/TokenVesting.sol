// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TokenVesting
 * @dev A contract for managing token vesting schedules.
 */
contract TokenVesting is Ownable {

    struct VestingSchedule {
        uint256 totalAmount;
        uint256 startTime;
        uint256 cliff;
        uint256 duration;
        uint256 claimedAmount;
    }

    mapping(address => VestingSchedule) public beneficiaries;
    IERC20 public token;

    event BeneficiaryAdded(
        address indexed beneficiary,
        uint256 totalAmount,
        uint256 startTime,
        uint256 cliff,
        uint256 duration
    );

    event TokensClaimed(address indexed beneficiary, uint256 amount);

    /**
     * @dev Constructor to set token address and owner
     */
    constructor(address _token) Ownable(msg.sender) {
        require(_token != address(0), "Token address cannot be zero");
        token = IERC20(_token);
    }

    function addBeneficiary(
        address beneficiary,
        uint256 totalAmount,
        uint256 startTime,
        uint256 cliff,
        uint256 duration
    ) external onlyOwner {
        require(beneficiary != address(0), "Invalid beneficiary");
        require(totalAmount > 0, "Amount must be > 0");
        require(duration > 0, "Duration must be > 0");
        require(cliff <= duration, "Cliff > duration");
        require(beneficiaries[beneficiary].totalAmount == 0, "Already exists");

        beneficiaries[beneficiary] = VestingSchedule(
            totalAmount,
            startTime,
            cliff,
            duration,
            0
        );

        emit BeneficiaryAdded(beneficiary, totalAmount, startTime, cliff, duration);
    }

    function calculateVestedAmount(address beneficiary) public view returns (uint256) {
        VestingSchedule memory schedule = beneficiaries[beneficiary];
        require(schedule.totalAmount > 0, "Not beneficiary");

        if (block.timestamp < schedule.startTime + schedule.cliff) {
            return 0;
        }

        if (block.timestamp >= schedule.startTime + schedule.duration) {
            return schedule.totalAmount;
        }

        uint256 timeElapsed = block.timestamp - schedule.startTime;
        return (schedule.totalAmount * timeElapsed) / schedule.duration;
    }

    function claimTokens() external {
        VestingSchedule storage schedule = beneficiaries[msg.sender];
        require(schedule.totalAmount > 0, "Not beneficiary");

        uint256 vested = calculateVestedAmount(msg.sender);
        uint256 claimable = vested - schedule.claimedAmount;

        require(claimable > 0, "Nothing to claim");
        require(token.balanceOf(address(this)) >= claimable, "Insufficient balance");

        schedule.claimedAmount += claimable;
        token.transfer(msg.sender, claimable);

        emit TokensClaimed(msg.sender, claimable);
    }

    function getBeneficiaryInfo(address beneficiary)
        external
        view
        returns (
            uint256 totalAmount,
            uint256 startTime,
            uint256 cliff,
            uint256 duration,
            uint256 claimedAmount
        )
    {
        VestingSchedule memory s = beneficiaries[beneficiary];
        return (s.totalAmount, s.startTime, s.cliff, s.duration, s.claimedAmount);
    }
}
