import { useReadContract, useAccount } from 'wagmi';
import { VOTING_CONTRACT_ABI } from '../contracts/votingContractABI';
import { Address } from 'viem';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS as Address;

export function useUserRole() {
  const { address } = useAccount();

  const { data: owner } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: 'owner',
  });

  const { data: isApprovedProposer } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: 'isApprovedProposer',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  const isOwner = address && owner ? address.toLowerCase() === owner.toLowerCase() : false;
  const isProposer = isApprovedProposer ?? false;

  return {
    address,
    isOwner,
    isProposer,
    isConnected: !!address,
    owner,
  };
}
