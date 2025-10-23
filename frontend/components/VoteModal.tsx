'use client';

import { useState } from 'react';
import { useProposal, useVotingContract } from '@/lib/hooks';

interface VoteModalProps {
  proposalId: number;
  onClose: () => void;
}

export function VoteModal({ proposalId, onClose }: VoteModalProps) {
  const { proposal } = useProposal(BigInt(proposalId));
  const { vote, isPending, isConfirming, isConfirmed } = useVotingContract();
  const [selectedVote, setSelectedVote] = useState<boolean | null>(null);
  const [error, setError] = useState('');

  const handleVote = async () => {
    if (selectedVote === null) {
      setError('Please select Yes or No');
      return;
    }

    try {
      setError('');
      await vote(BigInt(proposalId), selectedVote);
    } catch (err: any) {
      setError(err.message || 'Failed to submit vote');
    }
  };

  // Close modal after successful vote
  if (isConfirmed) {
    setTimeout(() => onClose(), 2000);
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vote-modal-title"
    >
      <div
        className="bg-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 id="vote-modal-title" className="text-2xl font-bold text-white mb-2">
              Cast Your Vote
            </h2>
            <p className="text-slate-400 text-sm">
              Proposal #{proposalId}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-2"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Proposal Description */}
        {proposal && (
          <div className="bg-slate-900 rounded-lg p-4 mb-6">
            <p className="text-white text-sm leading-relaxed">
              {proposal.description}
            </p>
          </div>
        )}

        {/* Vote Options */}
        <div className="space-y-3 mb-6">
          <button
            onClick={() => setSelectedVote(true)}
            className={`w-full p-4 rounded-lg border-2 transition-all duration-200 ${
              selectedVote === true
                ? 'border-green-500 bg-green-500/20 text-green-400 shadow-glow'
                : 'border-slate-700 hover:border-green-500/50 text-slate-300 hover:bg-slate-700'
            }`}
            aria-pressed={selectedVote === true}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">Vote Yes</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </button>

          <button
            onClick={() => setSelectedVote(false)}
            className={`w-full p-4 rounded-lg border-2 transition-all duration-200 ${
              selectedVote === false
                ? 'border-red-500 bg-red-500/20 text-red-400 shadow-glow'
                : 'border-slate-700 hover:border-red-500/50 text-slate-300 hover:bg-slate-700'
            }`}
            aria-pressed={selectedVote === false}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">Vote No</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 mb-4" role="alert">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {isConfirmed && (
          <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-3 mb-4 animate-fade-in" role="status">
            <p className="text-green-400 text-sm">✓ Vote submitted successfully!</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleVote}
          disabled={isPending || isConfirming || isConfirmed}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-glow font-medium"
          aria-busy={isPending || isConfirming}
        >
          {isPending && 'Waiting for wallet...'}
          {isConfirming && 'Confirming transaction...'}
          {isConfirmed && 'Vote Confirmed! ✓'}
          {!isPending && !isConfirming && !isConfirmed && 'Submit Vote'}
        </button>

        {/* Loading Indicator */}
        {(isPending || isConfirming) && (
          <div className="flex justify-center mt-4">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500" role="status">
              <span className="sr-only">Processing transaction...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
