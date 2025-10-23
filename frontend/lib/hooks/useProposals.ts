import { useReadContract, useReadContracts } from 'wagmi';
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
  // First get the count
  const { data: count, isLoading: isCountLoading } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: 'getProposalCount',
  });

  const proposalCount = count ? Number(count) : 0;

  // Build contracts array for batch read
  const contracts = Array.from({ length: proposalCount }, (_, i) => ({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: 'getProposal' as const,
    args: [BigInt(i)],
  }));

  // Batch read all proposals at once
  const { data: proposalsData, isLoading: isProposalsLoading } = useReadContracts({
    contracts,
  });

  // Transform data to Proposal objects
  const proposals: Proposal[] = proposalsData
    ? proposalsData
        .map((result, index) => {
          if (result.status === 'success' && result.result) {
            const data = result.result as [string, bigint, bigint, boolean, bigint, boolean];
            return {
              id: index,
              description: data[0],
              yesVotes: data[1],
              noVotes: data[2],
              active: data[3],
              endTime: data[4],
              approved: data[5],
            };
          }
          return null;
        })
        .filter((p): p is Proposal => p !== null)
    : [];

  return {
    proposals,
    proposalCount,
    isLoading: isCountLoading || isProposalsLoading,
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
