'use client';

import { useState, useEffect } from 'react';
import { Proposal } from '@/types';
import { useAccount } from 'wagmi';
import { useHasVoted } from '@/lib/hooks';

interface ProposalCardProps {
  proposal: Proposal;
  onVote: (proposalId: number) => void;
  onClose: (proposalId: number) => void;
}

export function ProposalCard({ proposal, onVote, onClose }: ProposalCardProps) {
  const { address } = useAccount();
  const hasVoted = useHasVoted(BigInt(proposal.id), address);
  const [timeRemaining, setTimeRemaining] = useState('');

  const totalVotes = Number(proposal.yesVotes + proposal.noVotes);
  const yesPercentage = totalVotes > 0 ? (Number(proposal.yesVotes) / totalVotes) * 100 : 0;
  const noPercentage = totalVotes > 0 ? (Number(proposal.noVotes) / totalVotes) * 100 : 0;

  const isExpired = Date.now() / 1000 > Number(proposal.endTime);
  const canClose = isExpired && proposal.active;

  // Calculate time remaining
  useEffect(() => {
    const updateTime = () => {
      const now = Date.now() / 1000;
      const end = Number(proposal.endTime);
      const diff = end - now;

      if (diff <= 0) {
        setTimeRemaining('Ended');
        return;
      }

      const days = Math.floor(diff / 86400);
      const hours = Math.floor((diff % 86400) / 3600);
      const minutes = Math.floor((diff % 3600) / 60);

      if (days > 0) {
        setTimeRemaining(`${days}d ${hours}h remaining`);
      } else if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes}m remaining`);
      } else {
        setTimeRemaining(`${minutes}m remaining`);
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [proposal.endTime]);

  return (
    <div
      className="bg-slate-800 rounded-xl p-6 shadow-lg hover:shadow-glow transition-all duration-300 animate-fade-in"
      role="article"
      aria-label={`Proposal ${proposal.id}: ${proposal.description}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-slate-400 text-sm font-medium">
              Proposal #{proposal.id}
            </span>
            {proposal.active ? (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30 animate-pulse-glow">
                Active
              </span>
            ) : (
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  proposal.approved
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}
              >
                {proposal.approved ? 'Approved' : 'Rejected'}
              </span>
            )}
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            {proposal.description}
          </h3>
          <p className="text-slate-400 text-sm">
            {proposal.active ? timeRemaining : `Closed ${new Date(Number(proposal.endTime) * 1000).toLocaleDateString()}`}
          </p>
        </div>
      </div>

      {/* Vote Progress Bars */}
      <div className="space-y-3 mb-6">
        {/* Yes Votes */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-green-400 font-medium">Yes</span>
            <span className="text-slate-400">
              {proposal.yesVotes.toString()} ({yesPercentage.toFixed(1)}%)
            </span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-green-500 to-green-600 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${yesPercentage}%` }}
              role="progressbar"
              aria-valuenow={yesPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Yes votes: ${yesPercentage.toFixed(1)}%`}
            />
          </div>
        </div>

        {/* No Votes */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-red-400 font-medium">No</span>
            <span className="text-slate-400">
              {proposal.noVotes.toString()} ({noPercentage.toFixed(1)}%)
            </span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-red-500 to-red-600 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${noPercentage}%` }}
              role="progressbar"
              aria-valuenow={noPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`No votes: ${noPercentage.toFixed(1)}%`}
            />
          </div>
        </div>
      </div>

      {/* Total Votes */}
      <div className="text-center text-slate-400 text-sm mb-4">
        Total votes: <span className="text-white font-medium">{totalVotes}</span>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        {proposal.active && !hasVoted && address && (
          <button
            onClick={() => onVote(proposal.id)}
            className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-glow font-medium"
            aria-label={`Vote on proposal ${proposal.id}`}
          >
            Vote Now
          </button>
        )}

        {proposal.active && hasVoted && (
          <div className="flex-1 bg-slate-700 text-slate-400 px-6 py-3 rounded-lg text-center font-medium">
            Already Voted ✓
          </div>
        )}

        {canClose && (
          <button
            onClick={() => onClose(proposal.id)}
            className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-glow font-medium"
            aria-label={`Close proposal ${proposal.id}`}
          >
            Close Proposal
          </button>
        )}
      </div>

      {/* Voted Indicator */}
      {hasVoted && proposal.active && (
        <p className="text-center text-sm text-green-400 mt-3">
          You have already voted on this proposal
        </p>
      )}
    </div>
  );
}
