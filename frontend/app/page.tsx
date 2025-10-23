'use client';

import { Header } from '@/components/Header';
import { CreateProposal } from '@/components/CreateProposal';
import { ProposalList } from '@/components/ProposalList';
import { EventFeed } from '@/components/EventFeed';

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - Proposals */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hero Section */}
            <div className="text-center py-12 animate-fade-in">
              <h1 className="text-5xl md:text-6xl font-bold mb-4">
                <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-blue-600 bg-clip-text text-transparent">
                  Decentralized Voting
                </span>
              </h1>
              <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto">
                Create proposals, cast votes, and participate in transparent on-chain governance
              </p>
            </div>

            {/* Create Proposal */}
            <CreateProposal />

            {/* Proposals List */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">All Proposals</h2>
              <ProposalList />
            </div>
          </div>

          {/* Sidebar - Events */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <EventFeed />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-slate-400 text-sm">
          <p>Built with Next.js, OnchainKit, and Foundry</p>
          <p className="mt-2">Powered by Base Sepolia Testnet</p>
        </div>
      </footer>
    </div>
  );
}
