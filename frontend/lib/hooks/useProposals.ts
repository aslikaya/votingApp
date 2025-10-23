import { useReadContract } from 'wagmi';
import { VOTING_CONTRACT_ABI } from '../contracts/votingContractABI';
import { Proposal } from '@/types';
import { Address } from 'viem';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS as Address;

export function useProposal(proposalId: bigint) {
  const { data, isLoading, error, refetch } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: 'getProposal',
    args: [proposalId],
  });

  const proposal: Proposal | undefined = data
    ? {
        id: Number(proposalId),
        description: data[0],
        yesVotes: data[1],
        noVotes: data[2],
        active: data[3],
        endTime: data[4],
        approved: data[5],
      }
    : undefined;

  return {
    proposal,
    isLoading,
    error,
    refetch,
  };
}

export function useProposals() {
  const { data: count } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: 'getProposalCount',
  });

  const proposalCount = count ? Number(count) : 0;

  // Fetch all proposals
  const proposals: (Proposal | undefined)[] = [];

  for (let i = 0; i < proposalCount; i++) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { proposal } = useProposal(BigInt(i));
    proposals.push(proposal);
  }

  return {
    proposals: proposals.filter((p): p is Proposal => p !== undefined),
    proposalCount,
    isLoading: proposals.some((p) => p === undefined),
  };
}

export function useHasVoted(proposalId: bigint, voterAddress?: Address) {
  const { data: hasVoted } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: 'hasVoted',
    args: voterAddress ? [proposalId, voterAddress] : undefined,
    query: {
      enabled: !!voterAddress,
    },
  });

  return hasVoted ?? false;
}
