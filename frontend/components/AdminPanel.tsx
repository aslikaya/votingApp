'use client';

import { useState } from 'react';
import { useVotingContract, useUserRole } from '@/lib/hooks';
import { isAddress } from 'viem';

export function AdminPanel() {
  const { isOwner } = useUserRole();
  const { approveProposer, removeProposer, isPending, isConfirming } = useVotingContract();

  const [proposerAddress, setProposerAddress] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isAddress(proposerAddress)) {
      setError('Invalid Ethereum address');
      return;
    }

    try {
      await approveProposer(proposerAddress as `0x${string}`);
      setSuccess(`Proposer ${proposerAddress.slice(0, 6)}...${proposerAddress.slice(-4)} approved!`);
      setProposerAddress('');
    } catch (err: any) {
      setError(err.message || 'Failed to approve proposer');
    }
  };

  const handleRemove = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isAddress(proposerAddress)) {
      setError('Invalid Ethereum address');
      return;
    }

    try {
      await removeProposer(proposerAddress as `0x${string}`);
      setSuccess(`Proposer ${proposerAddress.slice(0, 6)}...${proposerAddress.slice(-4)} removed!`);
      setProposerAddress('');
    } catch (err: any) {
      setError(err.message || 'Failed to remove proposer');
    }
  };

  if (!isOwner) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 text-center">
        <div className="text-red-400 text-6xl mb-4">🔒</div>
        <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-slate-400">Only the contract owner can access this panel</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
      <div className="flex items-center gap-2 mb-6">
        <span className="text-2xl">⚙️</span>
        <h2 className="text-2xl font-bold text-white">Admin Panel</h2>
        <span className="px-3 py-1 text-xs bg-blue-500/20 text-blue-400 rounded-full border border-blue-500/30">
          Owner Only
        </span>
      </div>

      <div className="space-y-6">
        {/* Address Input */}
        <div>
          <label htmlFor="proposer-address" className="block text-sm font-medium text-slate-300 mb-2">
            Proposer Address
          </label>
          <input
            id="proposer-address"
            type="text"
            value={proposerAddress}
            onChange={(e) => setProposerAddress(e.target.value)}
            placeholder="0x..."
            className="w-full bg-slate-900 text-white rounded-lg px-4 py-3 border border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition-all outline-none font-mono text-sm"
          />
          <p className="text-slate-500 text-xs mt-1">
            Enter the Ethereum address to manage proposer permissions
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={handleApprove}
            disabled={!proposerAddress || isPending || isConfirming}
            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-glow font-medium flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Approve Proposer
          </button>

          <button
            onClick={handleRemove}
            disabled={!proposerAddress || isPending || isConfirming}
            className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-glow font-medium flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Remove Proposer
          </button>
        </div>

        {/* Loading State */}
        {(isPending || isConfirming) && (
          <div className="flex items-center justify-center gap-2 text-blue-400">
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-blue-500"></div>
            <span className="text-sm">
              {isPending && 'Waiting for wallet confirmation...'}
              {isConfirming && 'Transaction confirming...'}
            </span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 animate-fade-in" role="alert">
            <div className="flex items-start gap-2">
              <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-4 animate-fade-in" role="status">
            <div className="flex items-start gap-2">
              <svg className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <p className="text-green-400 text-sm">{success}</p>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-blue-400 text-sm">
              <p className="font-medium mb-1">About Proposer Permissions:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-300/80">
                <li>Approved proposers can create new voting proposals</li>
                <li>You can approve multiple proposers at any time</li>
                <li>Removing a proposer revokes their creation privileges</li>
                <li>The owner (you) is always an approved proposer</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
