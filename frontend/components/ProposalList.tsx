'use client';

import { useState } from 'react';
import { ProposalCard } from './ProposalCard';
import { VoteModal } from './VoteModal';
import { useProposals, useVotingContract } from '@/lib/hooks';

export function ProposalList() {
  const { proposals, isLoading } = useProposals();
  const { closeProposal } = useVotingContract();
  const [selectedProposalId, setSelectedProposalId] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'closed'>('all');

  const filteredProposals = proposals.filter((p) => {
    if (filter === 'active') return p.active;
    if (filter === 'closed') return !p.active;
    return true;
  });

  const handleVote = (proposalId: number) => {
    setSelectedProposalId(proposalId);
  };

  const handleClose = async (proposalId: number) => {
    try {
      await closeProposal(BigInt(proposalId));
    } catch (error) {
      console.error('Failed to close proposal:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20" role="status" aria-live="polite">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <span className="sr-only">Loading proposals...</span>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Filter Tabs */}
        <div className="flex gap-2 border-b border-slate-800 pb-2" role="tablist" aria-label="Proposal filters">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-all duration-200 font-medium ${
              filter === 'all'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            role="tab"
            aria-selected={filter === 'all'}
            aria-controls="proposals-panel"
          >
            All ({proposals.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg transition-all duration-200 font-medium ${
              filter === 'active'
                ? 'bg-green-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            role="tab"
            aria-selected={filter === 'active'}
            aria-controls="proposals-panel"
          >
            Active ({proposals.filter((p) => p.active).length})
          </button>
          <button
            onClick={() => setFilter('closed')}
            className={`px-4 py-2 rounded-lg transition-all duration-200 font-medium ${
              filter === 'closed'
                ? 'bg-slate-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            role="tab"
            aria-selected={filter === 'closed'}
            aria-controls="proposals-panel"
          >
            Closed ({proposals.filter((p) => !p.active).length})
          </button>
        </div>

        {/* Proposals Grid */}
        <div
          id="proposals-panel"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          role="tabpanel"
        >
          {filteredProposals.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="text-slate-400 text-lg">
                {filter === 'all' && 'No proposals yet'}
                {filter === 'active' && 'No active proposals'}
                {filter === 'closed' && 'No closed proposals'}
              </div>
              <p className="text-slate-500 text-sm mt-2">
                {filter === 'all' && 'Create the first proposal to get started'}
                {filter === 'active' && 'All proposals have been closed'}
                {filter === 'closed' && 'No proposals have been closed yet'}
              </p>
            </div>
          ) : (
            filteredProposals.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                onVote={handleVote}
                onClose={handleClose}
              />
            ))
          )}
        </div>
      </div>

      {/* Vote Modal */}
      {selectedProposalId !== null && (
        <VoteModal
          proposalId={selectedProposalId}
          onClose={() => setSelectedProposalId(null)}
        />
      )}
    </>
  );
}
