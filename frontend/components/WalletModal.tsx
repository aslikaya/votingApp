'use client';

import { useConnect } from 'wagmi';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WalletModal({ isOpen, onClose }: WalletModalProps) {
  const { connectors, connect } = useConnect();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const getConnectorIcon = (name: string) => {
    if (name.toLowerCase().includes('metamask')) return '🦊';
    if (name.toLowerCase().includes('coinbase')) return '🔵';
    return '🔗';
  };

  const getConnectorDescription = (name: string) => {
    if (name.toLowerCase().includes('metamask')) return 'Connect with MetaMask wallet';
    if (name.toLowerCase().includes('coinbase')) return 'Connect with Coinbase Wallet or Smart Wallet';
    return 'Connect with this wallet';
  };

  const handleConnect = (connector: any) => {
    connect({ connector });
    onClose();
  };

  const modalContent = (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
    >
      <div className="min-h-full flex items-center justify-center p-4 py-8">
        <div
          className="bg-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 id="wallet-modal-title" className="text-2xl font-bold text-white mb-2">
              Connect Wallet
            </h2>
            <p className="text-slate-400 text-sm">
              Choose how you want to connect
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

        {/* Wallet Options */}
        <div className="space-y-3">
          {connectors.map((connector) => (
            <button
              key={connector.id}
              onClick={() => handleConnect(connector)}
              className="w-full bg-slate-900 hover:bg-slate-700 border-2 border-slate-700 hover:border-blue-500 rounded-lg p-4 transition-all duration-200 group"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">{getConnectorIcon(connector.name)}</div>
                <div className="flex-1 text-left">
                  <div className="text-white font-medium text-lg group-hover:text-blue-400 transition-colors">
                    {connector.name}
                  </div>
                  <div className="text-slate-400 text-sm mt-1">
                    {getConnectorDescription(connector.name)}
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-slate-600 group-hover:text-blue-400 transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          ))}
        </div>

        {/* Info */}
        <div className="mt-6 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
          <p className="text-blue-400 text-xs text-center">
            By connecting a wallet, you agree to the Terms of Service
          </p>
        </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
