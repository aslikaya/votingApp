'use client';

import { useState } from 'react';
import { useVotingContract, useUserRole } from '@/lib/hooks';

export function CreateProposal() {
  const { isProposer, isConnected } = useUserRole();
  const { createProposal, isPending, isConfirming, isConfirmed } = useVotingContract();

  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('7');
  const [durationType, setDurationType] = useState<'days' | 'hours'>('days');
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!description.trim()) {
      setError('Please enter a proposal description');
      return;
    }

    if (!duration || Number(duration) <= 0) {
      setError('Please enter a valid duration');
      return;
    }

    try {
      setError('');
      const durationInSeconds = durationType === 'days'
        ? BigInt(Number(duration) * 24 * 60 * 60)
        : BigInt(Number(duration) * 60 * 60);

      await createProposal(description, durationInSeconds);

      // Reset form
      setDescription('');
      setDuration('7');
      setDurationType('days');
    } catch (err: any) {
      setError(err.message || 'Failed to create proposal');
    }
  };

  // Close form after successful creation
  if (isConfirmed) {
    setTimeout(() => {
      setIsOpen(false);
    }, 2000);
  }

  if (!isConnected) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 text-center">
        <p className="text-slate-400">Connect your wallet to create proposals</p>
      </div>
    );
  }

  if (!isProposer) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 text-center">
        <p className="text-slate-400">You need to be an approved proposer to create proposals</p>
        <p className="text-slate-500 text-sm mt-2">Contact the contract owner to request access</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-4 rounded-lg transition-all duration-300 shadow-md hover:shadow-glow font-medium flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create New Proposal
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Create New Proposal</h2>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Close form"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">
              Proposal Description *
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you're proposing..."
              className="w-full bg-slate-900 text-white rounded-lg px-4 py-3 border border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition-all outline-none resize-none"
              rows={4}
              required
              aria-required="true"
            />
            <p className="text-slate-500 text-xs mt-1">
              {description.length} characters
            </p>
          </div>

          {/* Duration */}
          <div>
            <label htmlFor="duration" className="block text-sm font-medium text-slate-300 mb-2">
              Voting Duration *
            </label>
            <div className="flex gap-2">
              <input
                id="duration"
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min="1"
                className="flex-1 bg-slate-900 text-white rounded-lg px-4 py-3 border border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition-all outline-none"
                required
                aria-required="true"
              />
              <select
                value={durationType}
                onChange={(e) => setDurationType(e.target.value as 'days' | 'hours')}
                className="bg-slate-900 text-white rounded-lg px-4 py-3 border border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition-all outline-none"
              >
                <option value="days">Days</option>
                <option value="hours">Hours</option>
              </select>
            </div>
            <p className="text-slate-500 text-xs mt-1">
              How long should voting be open?
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3" role="alert">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {isConfirmed && (
            <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-3 animate-fade-in" role="status">
              <p className="text-green-400 text-sm">✓ Proposal created successfully!</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-lg transition-all duration-200 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || isConfirming || isConfirmed}
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-glow font-medium"
              aria-busy={isPending || isConfirming}
            >
              {isPending && 'Waiting for wallet...'}
              {isConfirming && 'Confirming...'}
              {isConfirmed && 'Created! ✓'}
              {!isPending && !isConfirming && !isConfirmed && 'Create Proposal'}
            </button>
          </div>

          {/* Loading Indicator */}
          {(isPending || isConfirming) && (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500" role="status">
                <span className="sr-only">Processing transaction...</span>
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
