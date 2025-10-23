// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Test} from "forge-std/Test.sol";
import {VotingContract} from "../src/VotingContract.sol";

/// @title Tests for VotingContract voting functionality
contract VotingContractVotingTest is Test {
    VotingContract public votingContract;

    address public owner;
    address public proposer1;
    address public voter1;
    address public voter2;
    address public voter3;

    event VoteCast(uint256 proposalId, address voter);

    function setUp() public {
        owner = address(this);
        proposer1 = makeAddr("proposer1");
        voter1 = makeAddr("voter1");
        voter2 = makeAddr("voter2");
        voter3 = makeAddr("voter3");

        votingContract = new VotingContract();
        votingContract.approveProposer(proposer1);
    }

    /// @dev Helper function to create a test proposal
    function createProposal(string memory description, uint256 duration) internal returns (uint256) {
        vm.prank(proposer1);
        return votingContract.createProposal(description, duration);
    }

    /// @dev Test that anyone can vote on active proposal
    function test_AnyoneCanVoteOnActiveProposal() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        assertTrue(votingContract.hasVoted(0, voter1));
    }

    /// @dev Test that yes vote increments yesVotes
    function test_YesVoteIncrementsYesVotes() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        (, uint256 yesVotes, , , , ) = votingContract.getProposal(0);
        assertEq(yesVotes, 1);
    }

    /// @dev Test that no vote increments noVotes
    function test_NoVoteIncrementsNoVotes() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, false);

        (, , uint256 noVotes, , , ) = votingContract.getProposal(0);
        assertEq(noVotes, 1);
    }

    /// @dev Test that voting emits VoteCast event
    function test_VotingEmitsVoteCastEvent() public {
        createProposal("Test Proposal", 1 days);

        vm.expectEmit(true, true, false, false);
        emit VoteCast(0, voter1);

        vm.prank(voter1);
        votingContract.vote(0, true);
    }

    /// @dev Test that multiple users can vote
    function test_MultipleUsersCanVote() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.prank(voter2);
        votingContract.vote(0, true);

        vm.prank(voter3);
        votingContract.vote(0, false);

        (, uint256 yesVotes, uint256 noVotes, , , ) = votingContract.getProposal(0);
        assertEq(yesVotes, 2);
        assertEq(noVotes, 1);
    }

    /// @dev Test that user cannot vote twice
    function test_RevertWhen_UserTriesToVoteTwice() public {
        createProposal("Test Proposal", 1 days);

        vm.startPrank(voter1);
        votingContract.vote(0, true);

        vm.expectRevert("Already voted");
        votingContract.vote(0, false);
        vm.stopPrank();
    }

    /// @dev Test that voting fails on non-existent proposal
    function test_RevertWhen_VotingOnNonExistentProposal() public {
        vm.prank(voter1);
        vm.expectRevert("Proposal does not exist");
        votingContract.vote(0, true);
    }

    /// @dev Test that voting fails after proposal ends
    function test_RevertWhen_VotingAfterProposalEnds() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days + 1);

        vm.prank(voter1);
        vm.expectRevert("Voting ended");
        votingContract.vote(0, true);
    }

    /// @dev Test that voting fails on inactive proposal
    function test_RevertWhen_VotingOnInactiveProposal() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        vm.prank(voter1);
        vm.expectRevert("Proposal is not active");
        votingContract.vote(0, true);
    }

    /// @dev Test voting at the last moment before deadline
    function test_VotingAtLastMomentBeforeDeadline() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days - 1);

        vm.prank(voter1);
        votingContract.vote(0, true);

        assertTrue(votingContract.hasVoted(0, voter1));
    }

    /// @dev Test that proposer can vote on their own proposal
    function test_ProposerCanVoteOnOwnProposal() public {
        vm.startPrank(proposer1);
        votingContract.createProposal("Test Proposal", 1 days);
        votingContract.vote(0, true);
        vm.stopPrank();

        assertTrue(votingContract.hasVoted(0, proposer1));
    }

    /// @dev Test that owner can vote
    function test_OwnerCanVote() public {
        createProposal("Test Proposal", 1 days);

        votingContract.vote(0, true);

        assertTrue(votingContract.hasVoted(0, owner));
    }

    /// @dev Test voting exactly at end time fails
    function test_RevertWhen_VotingExactlyAtEndTime() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days);

        vm.prank(voter1);
        vm.expectRevert("Voting ended");
        votingContract.vote(0, true);
    }

    /// @dev Test voting one second before deadline succeeds
    function test_VotingOneSecondBeforeDeadlineSucceeds() public {
        createProposal("Test Proposal", 1 days);

        vm.warp(block.timestamp + 1 days - 1);

        vm.prank(voter1);
        votingContract.vote(0, true);

        assertTrue(votingContract.hasVoted(0, voter1));
    }

    /// @dev Test that votes on different proposals are independent
    function test_VotesOnDifferentProposalsAreIndependent() public {
        createProposal("Proposal 0", 1 days);
        createProposal("Proposal 1", 1 days);

        vm.startPrank(voter1);
        votingContract.vote(0, true);
        votingContract.vote(1, false);
        vm.stopPrank();

        assertTrue(votingContract.hasVoted(0, voter1));
        assertTrue(votingContract.hasVoted(1, voter1));

        (, uint256 yesVotes0, uint256 noVotes0, , , ) = votingContract.getProposal(0);
        (, uint256 yesVotes1, uint256 noVotes1, , , ) = votingContract.getProposal(1);

        assertEq(yesVotes0, 1);
        assertEq(noVotes0, 0);
        assertEq(yesVotes1, 0);
        assertEq(noVotes1, 1);
    }

    /// @dev Test hasVoted is false before voting
    function test_HasVotedIsFalseBeforeVoting() public {
        createProposal("Test Proposal", 1 days);

        assertFalse(votingContract.hasVoted(0, voter1));
    }

    /// @dev Test hasVoted is true after voting
    function test_HasVotedIsTrueAfterVoting() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        assertTrue(votingContract.hasVoted(0, voter1));
    }

    /// @dev Test voting with maximum number of voters
    function test_VotingWithManyVoters() public {
        createProposal("Test Proposal", 1 days);

        uint256 voterCount = 50;
        for (uint256 i = 0; i < voterCount; i++) {
            // Safe: i + 1000 is always less than 2^160
            address voter = address(uint160(i + 1000));
            vm.prank(voter);
            votingContract.vote(0, i % 2 == 0); // Alternate yes/no votes
        }

        (, uint256 yesVotes, uint256 noVotes, , , ) = votingContract.getProposal(0);
        assertEq(yesVotes, 25);
        assertEq(noVotes, 25);
    }

    /// @dev Test cannot vote on proposal that hasn't been created yet
    function test_RevertWhen_VotingOnFutureProposalId() public {
        createProposal("Proposal 0", 1 days);

        vm.prank(voter1);
        vm.expectRevert("Proposal does not exist");
        votingContract.vote(1, true); // Proposal 1 doesn't exist
    }

    /// @dev Test voting immediately after proposal creation
    function test_VotingImmediatelyAfterCreation() public {
        vm.startPrank(proposer1);
        uint256 proposalId = votingContract.createProposal("Test Proposal", 1 days);
        votingContract.vote(proposalId, true);
        vm.stopPrank();

        (, uint256 yesVotes, , , , ) = votingContract.getProposal(proposalId);
        assertEq(yesVotes, 1);
    }

    /// @dev Test all yes votes scenario
    function test_AllYesVotesScenario() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.prank(voter2);
        votingContract.vote(0, true);

        vm.prank(voter3);
        votingContract.vote(0, true);

        (, uint256 yesVotes, uint256 noVotes, , , ) = votingContract.getProposal(0);
        assertEq(yesVotes, 3);
        assertEq(noVotes, 0);
    }

    /// @dev Test all no votes scenario
    function test_AllNoVotesScenario() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, false);

        vm.prank(voter2);
        votingContract.vote(0, false);

        vm.prank(voter3);
        votingContract.vote(0, false);

        (, uint256 yesVotes, uint256 noVotes, , , ) = votingContract.getProposal(0);
        assertEq(yesVotes, 0);
        assertEq(noVotes, 3);
    }

    /// @dev Test single vote on proposal
    function test_SingleVoteOnProposal() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        (, uint256 yesVotes, uint256 noVotes, , , ) = votingContract.getProposal(0);
        assertEq(yesVotes, 1);
        assertEq(noVotes, 0);
    }

    /// @dev Test voting on expired proposal with zero duration
    function test_RevertWhen_VotingOnZeroDurationProposal() public {
        createProposal("Instant Proposal", 0);

        vm.warp(block.timestamp + 1);

        vm.prank(voter1);
        vm.expectRevert("Voting ended");
        votingContract.vote(0, true);
    }
}
