'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAccount, useDisconnect } from 'wagmi';
import { useUserRole } from '@/lib/hooks';
import { WalletModal } from './WalletModal';

export function Header() {
  const { isOwner, isProposer } = useUserRole();
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo and Navigation */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-glow group-hover:shadow-glow-lg transition-all duration-300">
                <span className="text-white font-bold text-xl">V</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
                Voting DApp
              </h1>
            </Link>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/"
                className="text-slate-300 hover:text-white transition-colors duration-200"
                aria-label="View all proposals"
              >
                Proposals
              </Link>
              {isOwner && (
                <Link
                  href="/admin"
                  className="text-slate-300 hover:text-white transition-colors duration-200 flex items-center gap-1"
                  aria-label="Admin panel"
                >
                  <span>Admin</span>
                  <span className="px-2 py-0.5 text-xs bg-blue-500/20 text-blue-400 rounded border border-blue-500/30">
                    Owner
                  </span>
                </Link>
              )}
              {isProposer && !isOwner && (
                <span className="px-3 py-1 text-xs bg-green-500/20 text-green-400 rounded-full border border-green-500/30">
                  Proposer
                </span>
              )}
            </nav>
          </div>

          {/* Wallet Connection */}
          <div className="flex items-center gap-3">
            {!isConnected ? (
              <button
                onClick={() => setIsWalletModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-md hover:shadow-glow text-white px-6 py-2 rounded-lg font-medium"
              >
                Connect Wallet
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <div className="bg-slate-800 rounded-lg px-4 py-2 border border-slate-700">
                  <span className="text-slate-400 text-sm font-mono">
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </span>
                </div>
                <button
                  onClick={() => disconnect()}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-lg font-medium text-sm transition-all border border-red-500/30"
                >
                  Disconnect
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="md:hidden flex items-center gap-4 mt-4 pt-4 border-t border-slate-800">
          <Link
            href="/"
            className="text-slate-300 hover:text-white transition-colors duration-200 text-sm"
          >
            Proposals
          </Link>
          {isOwner && (
            <Link
              href="/admin"
              className="text-slate-300 hover:text-white transition-colors duration-200 text-sm flex items-center gap-1"
            >
              <span>Admin</span>
              <span className="px-2 py-0.5 text-xs bg-blue-500/20 text-blue-400 rounded">
                Owner
              </span>
            </Link>
          )}
        </nav>
      </div>

      {/* Wallet Modal */}
      <WalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
      />
    </header>
  );
}
