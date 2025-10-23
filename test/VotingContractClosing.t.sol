// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Test} from "forge-std/Test.sol";
import {VotingContract} from "../src/VotingContract.sol";

/// @title Tests for VotingContract proposal closing functionality
contract VotingContractClosingTest is Test {
    VotingContract public votingContract;

    address public owner;
    address public proposer1;
    address public voter1;
    address public voter2;
    address public voter3;
    address public unauthorized;

    event ProposalClosed(uint256 proposalId, bool approved);

    function setUp() public {
        owner = address(this);
        proposer1 = makeAddr("proposer1");
        voter1 = makeAddr("voter1");
        voter2 = makeAddr("voter2");
        voter3 = makeAddr("voter3");
        unauthorized = makeAddr("unauthorized");

        votingContract = new VotingContract();
        votingContract.approveProposer(proposer1);
    }

    /// @dev Helper function to create a test proposal
    function createProposal(string memory description, uint256 duration) internal returns (uint256) {
        vm.prank(proposer1);
        return votingContract.createProposal(description, duration);
    }

    /// @dev Test that proposal can be closed after voting ends
    function test_ProposalCanBeClosedAfterVotingEnds() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, , , bool active, , ) = votingContract.getProposal(0);
        assertFalse(active);
    }

    /// @dev Test that proposal is approved when yesVotes > noVotes
    function test_ProposalIsApprovedWhenYesVotesGreater() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.prank(voter2);
        votingContract.vote(0, true);

        vm.prank(voter3);
        votingContract.vote(0, false);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, , , , , bool approved) = votingContract.getProposal(0);
        assertTrue(approved);
    }

    /// @dev Test that proposal is not approved when noVotes > yesVotes
    function test_ProposalNotApprovedWhenNoVotesGreater() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, false);

        vm.prank(voter2);
        votingContract.vote(0, false);

        vm.prank(voter3);
        votingContract.vote(0, true);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, , , , , bool approved) = votingContract.getProposal(0);
        assertFalse(approved);
    }

    /// @dev Test that proposal is not approved on tie
    function test_ProposalNotApprovedOnTie() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.prank(voter2);
        votingContract.vote(0, false);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, , , , , bool approved) = votingContract.getProposal(0);
        assertFalse(approved);
    }

    /// @dev Test that closing proposal emits event
    function test_ClosingProposalEmitsEvent() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days + 1);

        vm.expectEmit(true, false, false, true);
        emit ProposalClosed(0, false);

        votingContract.closeProposal(0);
    }

    /// @dev Test that closing approved proposal emits event with true
    function test_ClosingApprovedProposalEmitsEventWithTrue() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.warp(block.timestamp + 1 days + 1);

        vm.expectEmit(true, false, false, true);
        emit ProposalClosed(0, true);

        votingContract.closeProposal(0);
    }

    /// @dev Test that cannot close non-existent proposal
    function test_RevertWhen_ClosingNonExistentProposal() public {
        vm.expectRevert("Proposal does not exist");
        votingContract.closeProposal(0);
    }

    /// @dev Test that cannot close proposal while voting is ongoing
    function test_RevertWhen_ClosingProposalWhileVotingOngoing() public {
        createProposal("Test Proposal", 1 days);

        vm.expectRevert("Voting ongoing");
        votingContract.closeProposal(0);
    }

    /// @dev Test that cannot close already closed proposal
    function test_RevertWhen_ClosingAlreadyClosedProposal() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        vm.expectRevert("Proposal is not active");
        votingContract.closeProposal(0);
    }

    /// @dev Test closing proposal with no votes
    function test_ClosingProposalWithNoVotes() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, uint256 yesVotes, uint256 noVotes, , , bool approved) = votingContract.getProposal(0);
        assertEq(yesVotes, 0);
        assertEq(noVotes, 0);
        assertFalse(approved);
    }

    /// @dev Test that anyone can close an expired proposal
    function test_AnyoneCanCloseExpiredProposal() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days + 1);

        vm.prank(unauthorized);
        votingContract.closeProposal(0);

        (, , , bool active, , ) = votingContract.getProposal(0);
        assertFalse(active);
    }

    /// @dev Test closing proposal exactly at end time
    function test_ClosingProposalExactlyAtEndTime() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days);

        votingContract.closeProposal(0);

        (, , , bool active, , ) = votingContract.getProposal(0);
        assertFalse(active);
    }

    /// @dev Test closing proposal with single yes vote
    function test_ClosingProposalWithSingleYesVote() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, , , , , bool approved) = votingContract.getProposal(0);
        assertTrue(approved);
    }

    /// @dev Test closing proposal with single no vote
    function test_ClosingProposalWithSingleNoVote() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, false);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, , , , , bool approved) = votingContract.getProposal(0);
        assertFalse(approved);
    }

    /// @dev Test multiple proposals can be closed independently
    function test_MultipleProposalsCanBeClosedIndependently() public {
        createProposal("Proposal 0", 1 days);
        createProposal("Proposal 1", 2 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.prank(voter1);
        votingContract.vote(1, false);

        // Close first proposal
        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, , , bool active0, , bool approved0) = votingContract.getProposal(0);
        (, , , bool active1, , ) = votingContract.getProposal(1);

        assertFalse(active0);
        assertTrue(approved0);
        assertTrue(active1); // Second proposal still active

        // Close second proposal
        vm.warp(block.timestamp + 1 days);
        votingContract.closeProposal(1);

        (, , , bool active1After, , bool approved1) = votingContract.getProposal(1);
        assertFalse(active1After);
        assertFalse(approved1);
    }

    /// @dev Test closing proposal long after expiration
    function test_ClosingProposalLongAfterExpiration() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 365 days);

        votingContract.closeProposal(0);

        (, , , bool active, , ) = votingContract.getProposal(0);
        assertFalse(active);
    }

    /// @dev Test proposer can close their own proposal
    function test_ProposerCanCloseOwnProposal() public {
        vm.prank(proposer1);
        votingContract.createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days + 1);

        vm.prank(proposer1);
        votingContract.closeProposal(0);

        (, , , bool active, , ) = votingContract.getProposal(0);
        assertFalse(active);
    }

    /// @dev Test owner can close any proposal
    function test_OwnerCanCloseAnyProposal() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days + 1);

        votingContract.closeProposal(0);

        (, , , bool active, , ) = votingContract.getProposal(0);
        assertFalse(active);
    }

    /// @dev Test closing zero duration proposal
    function test_ClosingZeroDurationProposal() public {
        createProposal("Instant Proposal", 0);

        votingContract.closeProposal(0);

        (, , , bool active, , ) = votingContract.getProposal(0);
        assertFalse(active);
    }

    /// @dev Test approval calculation with many yes votes
    function test_ApprovalWithManyYesVotes() public {
        createProposal("Test Proposal", 1 days);

        for (uint256 i = 0; i < 10; i++) {
            // Safe: i + 1000 is always less than 2^160
            address voter = address(uint160(i + 1000));
            vm.prank(voter);
            votingContract.vote(0, true);
        }

        vm.prank(voter1);
        votingContract.vote(0, false);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, uint256 yesVotes, uint256 noVotes, , , bool approved) = votingContract.getProposal(0);
        assertEq(yesVotes, 10);
        assertEq(noVotes, 1);
        assertTrue(approved);
    }

    /// @dev Test that proposal state is immutable after closing
    function test_ProposalStateImmutableAfterClosing() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        // Get state after closing
        (
            string memory desc1,
            uint256 yes1,
            uint256 no1,
            bool active1,
            uint256 end1,
            bool approved1
        ) = votingContract.getProposal(0);

        // Get state again
        (
            string memory desc2,
            uint256 yes2,
            uint256 no2,
            bool active2,
            uint256 end2,
            bool approved2
        ) = votingContract.getProposal(0);

        // Verify state hasn't changed
        assertEq(desc1, desc2);
        assertEq(yes1, yes2);
        assertEq(no1, no2);
        assertEq(active1, active2);
        assertEq(end1, end2);
        assertEq(approved1, approved2);
    }
}
