import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { VOTING_CONTRACT_ABI } from '../contracts/votingContractABI';
import { Address } from 'viem';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS as Address;

export function useVotingContract() {
  const { writeContractAsync, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash });

  // Read functions
  const { data: owner } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: 'owner',
  });

  const { data: proposalCount } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: 'getProposalCount',
  });

  // Write functions
  const createProposal = async (description: string, duration: bigint) => {
    return writeContractAsync({
      address: CONTRACT_ADDRESS,
      abi: VOTING_CONTRACT_ABI,
      functionName: 'createProposal',
      args: [description, duration],
    });
  };

  const vote = async (proposalId: bigint, voteYes: boolean) => {
    return writeContractAsync({
      address: CONTRACT_ADDRESS,
      abi: VOTING_CONTRACT_ABI,
      functionName: 'vote',
      args: [proposalId, voteYes],
    });
  };

  const closeProposal = async (proposalId: bigint) => {
    return writeContractAsync({
      address: CONTRACT_ADDRESS,
      abi: VOTING_CONTRACT_ABI,
      functionName: 'closeProposal',
      args: [proposalId],
    });
  };

  const approveProposer = async (proposerAddress: Address) => {
    return writeContractAsync({
      address: CONTRACT_ADDRESS,
      abi: VOTING_CONTRACT_ABI,
      functionName: 'approveProposer',
      args: [proposerAddress],
    });
  };

  const removeProposer = async (proposerAddress: Address) => {
    return writeContractAsync({
      address: CONTRACT_ADDRESS,
      abi: VOTING_CONTRACT_ABI,
      functionName: 'removeProposer',
      args: [proposerAddress],
    });
  };

  return {
    // Read data
    owner,
    proposalCount,

    // Write functions
    createProposal,
    vote,
    closeProposal,
    approveProposer,
    removeProposer,

    // Transaction states
    isPending,
    isConfirming,
    isConfirmed,
    hash,
  };
}
