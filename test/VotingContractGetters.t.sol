// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Test} from "forge-std/Test.sol";
import {VotingContract} from "../src/VotingContract.sol";

/// @title Tests for VotingContract getter functions and integration scenarios
contract VotingContractGettersTest is Test {
    VotingContract public votingContract;

    address public owner;
    address public proposer1;
    address public voter1;
    address public voter2;

    function setUp() public {
        owner = address(this);
        proposer1 = makeAddr("proposer1");
        voter1 = makeAddr("voter1");
        voter2 = makeAddr("voter2");

        votingContract = new VotingContract();
        votingContract.approveProposer(proposer1);
    }

    /// @dev Helper function to create a test proposal
    function createProposal(string memory description, uint256 duration) internal returns (uint256) {
        vm.prank(proposer1);
        return votingContract.createProposal(description, duration);
    }

    // ============================================
    // getProposal Tests
    // ============================================

    /// @dev Test getProposal returns correct data for new proposal
    function test_GetProposalReturnsCorrectDataForNewProposal() public {
        createProposal("My Proposal", 7 days);

        (
            string memory description,
            uint256 yesVotes,
            uint256 noVotes,
            bool active,
            uint256 endTime,
            bool approved
        ) = votingContract.getProposal(0);

        assertEq(description, "My Proposal");
        assertEq(yesVotes, 0);
        assertEq(noVotes, 0);
        assertTrue(active);
        assertEq(endTime, block.timestamp + 7 days);
        assertFalse(approved);
    }

    /// @dev Test getProposal returns correct data after voting
    function test_GetProposalReturnsCorrectDataAfterVoting() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.prank(voter2);
        votingContract.vote(0, false);

        (, uint256 yesVotes, uint256 noVotes, , , ) = votingContract.getProposal(0);

        assertEq(yesVotes, 1);
        assertEq(noVotes, 1);
    }

    /// @dev Test getProposal returns correct data after closing
    function test_GetProposalReturnsCorrectDataAfterClosing() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        (, , , bool active, , bool approved) = votingContract.getProposal(0);

        assertFalse(active);
        assertTrue(approved);
    }

    /// @dev Test getProposal works for multiple proposals
    function test_GetProposalWorksForMultipleProposals() public {
        createProposal("Proposal 1", 1 days);
        createProposal("Proposal 2", 2 days);
        createProposal("Proposal 3", 3 days);

        (string memory desc0, , , , uint256 end0, ) = votingContract.getProposal(0);
        (string memory desc1, , , , uint256 end1, ) = votingContract.getProposal(1);
        (string memory desc2, , , , uint256 end2, ) = votingContract.getProposal(2);

        assertEq(desc0, "Proposal 1");
        assertEq(desc1, "Proposal 2");
        assertEq(desc2, "Proposal 3");
        assertEq(end0, block.timestamp + 1 days);
        assertEq(end1, block.timestamp + 2 days);
        assertEq(end2, block.timestamp + 3 days);
    }

    // ============================================
    // getProposalCount Tests
    // ============================================

    /// @dev Test getProposalCount returns 0 initially
    function test_GetProposalCountReturnsZeroInitially() public view {
        assertEq(votingContract.getProposalCount(), 0);
    }

    /// @dev Test getProposalCount increments correctly
    function test_GetProposalCountIncrementsCorrectly() public {
        assertEq(votingContract.getProposalCount(), 0);

        createProposal("Proposal 1", 1 days);
        assertEq(votingContract.getProposalCount(), 1);

        createProposal("Proposal 2", 1 days);
        assertEq(votingContract.getProposalCount(), 2);

        createProposal("Proposal 3", 1 days);
        assertEq(votingContract.getProposalCount(), 3);
    }

    /// @dev Test getProposalCount doesn't decrease when proposal is closed
    function test_GetProposalCountDoesNotDecreaseWhenClosed() public {
        createProposal("Test Proposal", 1 days);
        assertEq(votingContract.getProposalCount(), 1);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        assertEq(votingContract.getProposalCount(), 1);
    }

    /// @dev Test getProposalCount with many proposals
    function test_GetProposalCountWithManyProposals() public {
        uint256 count = 20;
        for (uint256 i = 0; i < count; i++) {
            createProposal("Proposal", 1 days);
        }

        assertEq(votingContract.getProposalCount(), count);
    }

    // ============================================
    // hasVoted Tests
    // ============================================

    /// @dev Test hasVoted is false before voting
    function test_HasVotedIsFalseBeforeVoting() public {
        createProposal("Test Proposal", 1 days);

        assertFalse(votingContract.hasVoted(0, voter1));
        assertFalse(votingContract.hasVoted(0, voter2));
    }

    /// @dev Test hasVoted is true after voting
    function test_HasVotedIsTrueAfterVoting() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        assertTrue(votingContract.hasVoted(0, voter1));
        assertFalse(votingContract.hasVoted(0, voter2));
    }

    /// @dev Test hasVoted is independent across proposals
    function test_HasVotedIsIndependentAcrossProposals() public {
        createProposal("Proposal 1", 1 days);
        createProposal("Proposal 2", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        assertTrue(votingContract.hasVoted(0, voter1));
        assertFalse(votingContract.hasVoted(1, voter1));
    }

    /// @dev Test hasVoted for multiple voters
    function test_HasVotedForMultipleVoters() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.prank(voter2);
        votingContract.vote(0, false);

        assertTrue(votingContract.hasVoted(0, voter1));
        assertTrue(votingContract.hasVoted(0, voter2));
    }

    /// @dev Test hasVoted persists after proposal is closed
    function test_HasVotedPersistsAfterProposalClosed() public {
        createProposal("Test Proposal", 1 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(0);

        assertTrue(votingContract.hasVoted(0, voter1));
    }

    // ============================================
    // isApprovedProposer Tests
    // ============================================

    /// @dev Test isApprovedProposer for owner
    function test_IsApprovedProposerForOwner() public view {
        assertTrue(votingContract.isApprovedProposer(owner));
    }

    /// @dev Test isApprovedProposer after approval
    function test_IsApprovedProposerAfterApproval() public {
        address newProposer = makeAddr("newProposer");
        assertFalse(votingContract.isApprovedProposer(newProposer));

        votingContract.approveProposer(newProposer);

        assertTrue(votingContract.isApprovedProposer(newProposer));
    }

    /// @dev Test isApprovedProposer after removal
    function test_IsApprovedProposerAfterRemoval() public {
        votingContract.approveProposer(proposer1);
        assertTrue(votingContract.isApprovedProposer(proposer1));

        votingContract.removeProposer(proposer1);

        assertFalse(votingContract.isApprovedProposer(proposer1));
    }

    /// @dev Test isApprovedProposer for unapproved address
    function test_IsApprovedProposerForUnapprovedAddress() public view {
        assertFalse(votingContract.isApprovedProposer(voter1));
    }

    // ============================================
    // owner Tests
    // ============================================

    /// @dev Test owner returns correct address
    function test_OwnerReturnsCorrectAddress() public view {
        assertEq(votingContract.owner(), owner);
    }

    /// @dev Test owner is set correctly at deployment
    function test_OwnerIsSetCorrectlyAtDeployment() public {
        VotingContract newContract = new VotingContract();
        assertEq(newContract.owner(), address(this));
    }

    // ============================================
    // Integration & Edge Case Tests
    // ============================================

    /// @dev Test complete workflow: create, vote, close, verify
    function test_CompleteWorkflow() public {
        // Create proposal
        uint256 proposalId = createProposal("Complete Test", 1 days);
        assertEq(votingContract.getProposalCount(), 1);

        // Vote
        vm.prank(voter1);
        votingContract.vote(proposalId, true);

        vm.prank(voter2);
        votingContract.vote(proposalId, false);

        // Verify voting state
        assertTrue(votingContract.hasVoted(proposalId, voter1));
        assertTrue(votingContract.hasVoted(proposalId, voter2));

        // Close proposal
        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(proposalId);

        // Verify final state
        (
            string memory description,
            uint256 yesVotes,
            uint256 noVotes,
            bool active,
            ,
            bool approved
        ) = votingContract.getProposal(proposalId);

        assertEq(description, "Complete Test");
        assertEq(yesVotes, 1);
        assertEq(noVotes, 1);
        assertFalse(active);
        assertFalse(approved); // Tie, so not approved
    }

    /// @dev Test multiple proposals with different states
    function test_MultipleProposalsWithDifferentStates() public {
        // Proposal 0: Active with votes
        createProposal("Active Proposal", 1 days);
        vm.prank(voter1);
        votingContract.vote(0, true);

        // Proposal 1: Closed and approved
        createProposal("Approved Proposal", 1 days);
        vm.prank(voter1);
        votingContract.vote(1, true);
        vm.warp(block.timestamp + 1 days + 1);
        votingContract.closeProposal(1);

        // Proposal 2: Active without votes
        vm.warp(block.timestamp - 1 days);
        createProposal("Empty Proposal", 2 days);

        // Verify states
        (, , , bool active0, , ) = votingContract.getProposal(0);
        (, , , bool active1, , bool approved1) = votingContract.getProposal(1);
        (, , , bool active2, , ) = votingContract.getProposal(2);

        assertTrue(active0);
        assertFalse(active1);
        assertTrue(approved1);
        assertTrue(active2);
    }

    /// @dev Test proposal with maximum votes
    function test_ProposalWithMaximumVotes() public {
        createProposal("Popular Proposal", 1 days);

        uint256 voterCount = 100;
        for (uint256 i = 0; i < voterCount; i++) {
            // Safe: i + 1000 is always less than 2^160
            address voter = address(uint160(i + 1000));
            vm.prank(voter);
            votingContract.vote(0, i % 3 != 0); // 2/3 yes votes
        }

        (, uint256 yesVotes, uint256 noVotes, , , ) = votingContract.getProposal(0);
        assertEq(yesVotes + noVotes, voterCount);
        assertEq(yesVotes, 66); // i % 3 != 0: indices 0,3,6... vote NO (34 votes), rest vote YES (66 votes)
        assertEq(noVotes, 34);
    }

    /// @dev Test accessing proposal data at different time points
    function test_AccessingProposalDataAtDifferentTimes() public {
        createProposal("Time Test", 1 days);
        uint256 creationTime = block.timestamp;

        (, , , , uint256 endTime1, ) = votingContract.getProposal(0);

        vm.warp(block.timestamp + 12 hours);
        (, , , , uint256 endTime2, ) = votingContract.getProposal(0);

        vm.warp(block.timestamp + 12 hours);
        (, , , , uint256 endTime3, ) = votingContract.getProposal(0);

        // End time should not change
        assertEq(endTime1, creationTime + 1 days);
        assertEq(endTime2, creationTime + 1 days);
        assertEq(endTime3, creationTime + 1 days);
    }

    /// @dev Test all public state variables are accessible
    function test_AllPublicStateVariablesAccessible() public view {
        // owner
        address ownerAddr = votingContract.owner();
        assertEq(ownerAddr, owner);

        // isApprovedProposer
        bool isApproved = votingContract.isApprovedProposer(owner);
        assertTrue(isApproved);

        // These would fail if getters weren't properly exposed
        votingContract.getProposalCount();
    }

    /// @dev Test proposal data structure integrity
    function test_ProposalDataStructureIntegrity() public {
        createProposal("Structure Test", 5 days);

        vm.prank(voter1);
        votingContract.vote(0, true);

        vm.prank(voter2);
        votingContract.vote(0, false);

        (
            string memory description,
            uint256 yesVotes,
            uint256 noVotes,
            bool active,
            uint256 endTime,
            bool approved
        ) = votingContract.getProposal(0);

        // Verify all fields are consistent
        assertEq(description, "Structure Test");
        assertEq(yesVotes, 1);
        assertEq(noVotes, 1);
        assertTrue(active);
        assertEq(endTime, block.timestamp + 5 days);
        assertFalse(approved);

        // Verify fields don't interfere with each other
        assertTrue(bytes(description).length > 0);
        assertTrue(yesVotes > 0);
        assertTrue(noVotes > 0);
    }

    /// @dev Test edge case: proposal with exactly one second duration
    function test_ProposalWithOneSecondDuration() public {
        createProposal("Quick Proposal", 1);

        (, , , , uint256 endTime, ) = votingContract.getProposal(0);
        assertEq(endTime, block.timestamp + 1);

        vm.warp(block.timestamp + 1);
        votingContract.closeProposal(0);

        (, , , bool active, , ) = votingContract.getProposal(0);
        assertFalse(active);
    }

    /// @dev Test creating and querying many proposals
    function test_CreatingAndQueryingManyProposals() public {
        uint256 proposalCount = 15;

        for (uint256 i = 0; i < proposalCount; i++) {
            createProposal(
                string(abi.encodePacked("Proposal ", vm.toString(i))),
                (i + 1) * 1 days
            );
        }

        assertEq(votingContract.getProposalCount(), proposalCount);

        // Verify each proposal is unique and correct
        for (uint256 i = 0; i < proposalCount; i++) {
            (string memory description, , , , uint256 endTime, ) = votingContract.getProposal(i);
            assertEq(description, string(abi.encodePacked("Proposal ", vm.toString(i))));
            assertEq(endTime, block.timestamp + (i + 1) * 1 days);
        }
    }
}
