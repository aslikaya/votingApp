import { useEffect, useState } from 'react';
import { useWatchContractEvent } from 'wagmi';
import { VOTING_CONTRACT_ABI } from '../contracts/votingContractABI';
import { ContractEvent } from '@/types';
import { Address } from 'viem';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS as Address;

export function useContractEvents() {
  const [events, setEvents] = useState<ContractEvent[]>([]);

  // Watch ProposalCreated events
  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    eventName: 'ProposalCreated',
    onLogs(logs) {
      logs.forEach((log) => {
        const event: ContractEvent = {
          type: 'ProposalCreated',
          data: {
            proposalId: log.args.proposalId,
            description: log.args.description,
            endTime: log.args.endTime,
          },
          timestamp: Date.now(),
          txHash: log.transactionHash || '',
        };
        setEvents((prev) => [event, ...prev].slice(0, 50)); // Keep last 50 events
      });
    },
  });

  // Watch VoteCast events
  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    eventName: 'VoteCast',
    onLogs(logs) {
      logs.forEach((log) => {
        const event: ContractEvent = {
          type: 'VoteCast',
          data: {
            proposalId: log.args.proposalId,
            voter: log.args.voter,
          },
          timestamp: Date.now(),
          txHash: log.transactionHash || '',
        };
        setEvents((prev) => [event, ...prev].slice(0, 50));
      });
    },
  });

  // Watch ProposalClosed events
  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    eventName: 'ProposalClosed',
    onLogs(logs) {
      logs.forEach((log) => {
        const event: ContractEvent = {
          type: 'ProposalClosed',
          data: {
            proposalId: log.args.proposalId,
            approved: log.args.approved,
          },
          timestamp: Date.now(),
          txHash: log.transactionHash || '',
        };
        setEvents((prev) => [event, ...prev].slice(0, 50));
      });
    },
  });

  // Watch ProposerApproved events
  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    eventName: 'ProposerApproved',
    onLogs(logs) {
      logs.forEach((log) => {
        const event: ContractEvent = {
          type: 'ProposerApproved',
          data: {
            proposer: log.args.proposer,
          },
          timestamp: Date.now(),
          txHash: log.transactionHash || '',
        };
        setEvents((prev) => [event, ...prev].slice(0, 50));
      });
    },
  });

  // Watch ProposerRemoved events
  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    eventName: 'ProposerRemoved',
    onLogs(logs) {
      logs.forEach((log) => {
        const event: ContractEvent = {
          type: 'ProposerRemoved',
          data: {
            proposer: log.args.proposer,
          },
          timestamp: Date.now(),
          txHash: log.transactionHash || '',
        };
        setEvents((prev) => [event, ...prev].slice(0, 50));
      });
    },
  });

  return {
    events,
    clearEvents: () => setEvents([]),
  };
}
