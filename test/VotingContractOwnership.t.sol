// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Test} from "forge-std/Test.sol";
import {VotingContract} from "../src/VotingContract.sol";

/// @title Tests for VotingContract ownership and constructor
contract VotingContractOwnershipTest is Test {
    VotingContract public votingContract;

    address public owner;
    address public user1;
    address public user2;
    address public user3;

    event ProposerApproved(address proposer);
    event ProposerRemoved(address proposer);

    function setUp() public {
        owner = address(this);
        user1 = makeAddr("user1");
        user2 = makeAddr("user2");
        user3 = makeAddr("user3");
        votingContract = new VotingContract();
    }

    /// @dev Test that constructor sets the deployer as owner
    function test_ConstructorSetsOwner() public view {
        assertEq(votingContract.owner(), owner);
    }

    /// @dev Test that constructor approves owner as proposer
    function test_ConstructorApprovesOwnerAsProposer() public view {
        assertTrue(votingContract.isApprovedProposer(owner));
    }

    /// @dev Test that owner can approve a new proposer
    function test_OwnerCanApproveProposer() public {
        vm.expectEmit(true, false, false, false);
        emit ProposerApproved(user1);

        votingContract.approveProposer(user1);
        assertTrue(votingContract.isApprovedProposer(user1));
    }

    /// @dev Test that non-owner cannot approve proposer
    function test_RevertWhen_NonOwnerTriesToApproveProposer() public {
        vm.prank(user1);
        vm.expectRevert("Not authorized");
        votingContract.approveProposer(user1);
    }

    /// @dev Test that owner can remove a proposer
    function test_OwnerCanRemoveProposer() public {
        votingContract.approveProposer(user1);
        assertTrue(votingContract.isApprovedProposer(user1));

        vm.expectEmit(true, false, false, false);
        emit ProposerRemoved(user1);

        votingContract.removeProposer(user1);
        assertFalse(votingContract.isApprovedProposer(user1));
    }

    /// @dev Test that non-owner cannot remove proposer
    function test_RevertWhen_NonOwnerTriesToRemoveProposer() public {
        votingContract.approveProposer(user1);

        vm.prank(user1);
        vm.expectRevert("Not authorized");
        votingContract.removeProposer(user1);
    }

    /// @dev Test that owner can remove themselves as proposer
    function test_OwnerCanRemoveSelfAsProposer() public {
        votingContract.removeProposer(owner);
        assertFalse(votingContract.isApprovedProposer(owner));
    }

    /// @dev Test multiple proposers can be approved
    function test_MultipleProposersCanBeApproved() public {
        votingContract.approveProposer(user1);
        votingContract.approveProposer(user2);
        votingContract.approveProposer(user3);

        assertTrue(votingContract.isApprovedProposer(user1));
        assertTrue(votingContract.isApprovedProposer(user2));
        assertTrue(votingContract.isApprovedProposer(user3));
    }

    /// @dev Test that removing proposer doesn't affect other proposers
    function test_RemovingProposerDoesNotAffectOthers() public {
        votingContract.approveProposer(user1);
        votingContract.approveProposer(user2);

        votingContract.removeProposer(user1);

        assertFalse(votingContract.isApprovedProposer(user1));
        assertTrue(votingContract.isApprovedProposer(user2));
    }

    /// @dev Test that proposer can be re-approved after removal
    function test_ProposerCanBeReapprovedAfterRemoval() public {
        votingContract.approveProposer(user1);
        votingContract.removeProposer(user1);
        votingContract.approveProposer(user1);

        assertTrue(votingContract.isApprovedProposer(user1));
    }

    /// @dev Test approving already approved proposer
    function test_ApprovingAlreadyApprovedProposer() public {
        votingContract.approveProposer(user1);
        assertTrue(votingContract.isApprovedProposer(user1));

        votingContract.approveProposer(user1);
        assertTrue(votingContract.isApprovedProposer(user1));
    }

    /// @dev Test removing already removed proposer
    function test_RemovingAlreadyRemovedProposer() public {
        votingContract.approveProposer(user1);
        votingContract.removeProposer(user1);
        assertFalse(votingContract.isApprovedProposer(user1));

        votingContract.removeProposer(user1);
        assertFalse(votingContract.isApprovedProposer(user1));
    }

    /// @dev Test owner address is immutable
    function test_OwnerAddressIsImmutable() public view {
        address initialOwner = votingContract.owner();
        assertEq(initialOwner, owner);
        // Owner should remain the same (no function to change it)
        assertEq(votingContract.owner(), initialOwner);
    }
}
