// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Test} from "forge-std/Test.sol";
import {VotingContract} from "../src/VotingContract.sol";

/// @title Tests for VotingContract proposal creation
contract VotingContractProposalTest is Test {
    VotingContract public votingContract;

    address public owner;
    address public proposer1;
    address public proposer2;
    address public unauthorized;

    event ProposalCreated(uint256 proposalId, string description, uint256 endTime);

    function setUp() public {
        owner = address(this);
        proposer1 = makeAddr("proposer1");
        proposer2 = makeAddr("proposer2");
        unauthorized = makeAddr("unauthorized");

        votingContract = new VotingContract();
    }

    /// @dev Test that approved proposer can create proposal
    function test_ApprovedProposerCanCreateProposal() public {
        votingContract.approveProposer(proposer1);

        vm.prank(proposer1);
        uint256 proposalId = votingContract.createProposal("Test Proposal", 1 days);

        assertEq(proposalId, 0);
        assertEq(votingContract.getProposalCount(), 1);
    }

    /// @dev Test that owner can create proposal
    function test_OwnerCanCreateProposal() public {
        uint256 proposalId = votingContract.createProposal("Owner Proposal", 1 days);

        assertEq(proposalId, 0);
        assertEq(votingContract.getProposalCount(), 1);
    }

    /// @dev Test that unauthorized user cannot create proposal
    function test_RevertWhen_UnauthorizedUserTriesToCreateProposal() public {
        vm.prank(unauthorized);
        vm.expectRevert("Not an approved Proposer");
        votingContract.createProposal("Test Proposal", 1 days);
    }

    /// @dev Test that removed proposer cannot create proposal
    function test_RevertWhen_RemovedProposerTriesToCreateProposal() public {
        votingContract.approveProposer(proposer1);
        votingContract.removeProposer(proposer1);

        vm.prank(proposer1);
        vm.expectRevert("Not an approved Proposer");
        votingContract.createProposal("Test Proposal", 1 days);
    }

    /// @dev Test that proposal creation emits correct event
    function test_ProposalCreationEmitsEvent() public {
        votingContract.approveProposer(proposer1);

        uint256 expectedEndTime = block.timestamp + 1 days;

        vm.expectEmit(true, false, false, true);
        emit ProposalCreated(0, "Test Proposal", expectedEndTime);

        vm.prank(proposer1);
        votingContract.createProposal("Test Proposal", 1 days);
    }

    /// @dev Test that multiple proposals can be created
    function test_MultipleProposalsCanBeCreated() public {
        votingContract.approveProposer(proposer1);

        vm.startPrank(proposer1);
        uint256 id1 = votingContract.createProposal("Proposal 1", 1 days);
        uint256 id2 = votingContract.createProposal("Proposal 2", 2 days);
        uint256 id3 = votingContract.createProposal("Proposal 3", 3 days);
        vm.stopPrank();

        assertEq(id1, 0);
        assertEq(id2, 1);
        assertEq(id3, 2);
        assertEq(votingContract.getProposalCount(), 3);
    }

    /// @dev Test proposal is created with correct initial state
    function test_ProposalHasCorrectInitialState() public {
        votingContract.approveProposer(proposer1);

        vm.prank(proposer1);
        votingContract.createProposal("Test Proposal", 1 days);

        (
            string memory description,
            uint256 yesVotes,
            uint256 noVotes,
            bool active,
            uint256 endTime,
            bool approved
        ) = votingContract.getProposal(0);

        assertEq(description, "Test Proposal");
        assertEq(yesVotes, 0);
        assertEq(noVotes, 0);
        assertTrue(active);
        assertEq(endTime, block.timestamp + 1 days);
        assertFalse(approved);
    }

    /// @dev Test proposal can be created with zero duration
    function test_ProposalCanBeCreatedWithZeroDuration() public {
        votingContract.approveProposer(proposer1);

        vm.prank(proposer1);
        uint256 proposalId = votingContract.createProposal("Instant Proposal", 0);

        (, , , , uint256 endTime, ) = votingContract.getProposal(proposalId);
        assertEq(endTime, block.timestamp);
    }

    /// @dev Test proposal can be created with very long duration
    function test_ProposalCanBeCreatedWithLongDuration() public {
        votingContract.approveProposer(proposer1);

        vm.prank(proposer1);
        uint256 proposalId = votingContract.createProposal("Long Proposal", 365 days);

        (, , , , uint256 endTime, ) = votingContract.getProposal(proposalId);
        assertEq(endTime, block.timestamp + 365 days);
    }

    /// @dev Test proposal with empty description
    function test_ProposalWithEmptyDescription() public {
        votingContract.approveProposer(proposer1);

        vm.prank(proposer1);
        uint256 proposalId = votingContract.createProposal("", 1 days);

        (string memory description, , , , , ) = votingContract.getProposal(proposalId);
        assertEq(description, "");
    }

    /// @dev Test proposal with very long description
    function test_ProposalWithLongDescription() public {
        votingContract.approveProposer(proposer1);

        string memory longDesc = "This is a very long description that contains many words and characters to test if the contract can handle long strings properly without any issues or errors occurring during the storage or retrieval of the proposal data from the blockchain";

        vm.prank(proposer1);
        uint256 proposalId = votingContract.createProposal(longDesc, 1 days);

        (string memory description, , , , , ) = votingContract.getProposal(proposalId);
        assertEq(description, longDesc);
    }

    /// @dev Test multiple proposers can create proposals
    function test_MultipleProposersCanCreateProposals() public {
        votingContract.approveProposer(proposer1);
        votingContract.approveProposer(proposer2);

        vm.prank(proposer1);
        uint256 id1 = votingContract.createProposal("Proposal by P1", 1 days);

        vm.prank(proposer2);
        uint256 id2 = votingContract.createProposal("Proposal by P2", 2 days);

        assertEq(id1, 0);
        assertEq(id2, 1);
        assertEq(votingContract.getProposalCount(), 2);
    }

    /// @dev Test proposal IDs increment correctly
    function test_ProposalIDsIncrementCorrectly() public {
        votingContract.approveProposer(proposer1);

        vm.startPrank(proposer1);
        for (uint256 i = 0; i < 10; i++) {
            uint256 id = votingContract.createProposal("Proposal", 1 days);
            assertEq(id, i);
        }
        vm.stopPrank();

        assertEq(votingContract.getProposalCount(), 10);
    }

    /// @dev Test creating proposal with exact timestamp arithmetic
    function test_ProposalEndTimeCalculation() public {
        votingContract.approveProposer(proposer1);

        uint256 duration = 7 days + 3 hours + 30 minutes;
        uint256 beforeTimestamp = block.timestamp;

        vm.prank(proposer1);
        votingContract.createProposal("Time Test", duration);

        (, , , , uint256 endTime, ) = votingContract.getProposal(0);
        assertEq(endTime, beforeTimestamp + duration);
    }

    /// @dev Test creating proposals at different block timestamps
    function test_CreatingProposalsAtDifferentTimestamps() public {
        votingContract.approveProposer(proposer1);

        vm.prank(proposer1);
        votingContract.createProposal("Proposal 1", 1 days);
        (, , , , uint256 endTime1, ) = votingContract.getProposal(0);

        vm.warp(block.timestamp + 100);

        vm.prank(proposer1);
        votingContract.createProposal("Proposal 2", 1 days);
        (, , , , uint256 endTime2, ) = votingContract.getProposal(1);

        assertEq(endTime2 - endTime1, 100);
    }
}
