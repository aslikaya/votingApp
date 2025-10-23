'use client';

import { useContractEvents } from '@/lib/hooks';

export function EventFeed() {
  const { events, clearEvents } = useContractEvents();

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'ProposalCreated':
        return '📝';
      case 'VoteCast':
        return '🗳️';
      case 'ProposalClosed':
        return '🔒';
      case 'ProposerApproved':
        return '✅';
      case 'ProposerRemoved':
        return '❌';
      default:
        return '📢';
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'ProposalCreated':
        return 'border-blue-500/50 bg-blue-500/10 text-blue-400';
      case 'VoteCast':
        return 'border-green-500/50 bg-green-500/10 text-green-400';
      case 'ProposalClosed':
        return 'border-purple-500/50 bg-purple-500/10 text-purple-400';
      case 'ProposerApproved':
        return 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';
      case 'ProposerRemoved':
        return 'border-red-500/50 bg-red-500/10 text-red-400';
      default:
        return 'border-slate-500/50 bg-slate-500/10 text-slate-400';
    }
  };

  const formatEventMessage = (event: any) => {
    switch (event.type) {
      case 'ProposalCreated':
        return `Proposal #${event.data.proposalId} created: "${event.data.description}"`;
      case 'VoteCast':
        return `Vote cast on Proposal #${event.data.proposalId}`;
      case 'ProposalClosed':
        return `Proposal #${event.data.proposalId} closed - ${event.data.approved ? 'Approved' : 'Rejected'}`;
      case 'ProposerApproved':
        return `New proposer approved: ${event.data.proposer.slice(0, 6)}...${event.data.proposer.slice(-4)}`;
      case 'ProposerRemoved':
        return `Proposer removed: ${event.data.proposer.slice(0, 6)}...${event.data.proposer.slice(-4)}`;
      default:
        return 'Unknown event';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span className="animate-pulse">🔴</span>
          Live Events
        </h2>
        {events.length > 0 && (
          <button
            onClick={clearEvents}
            className="text-slate-400 hover:text-white text-sm transition-colors"
            aria-label="Clear all events"
          >
            Clear
          </button>
        )}
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar" role="log" aria-live="polite">
        {events.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-400">No events yet</p>
            <p className="text-slate-500 text-sm mt-1">Events will appear here in real-time</p>
          </div>
        ) : (
          events.map((event, index) => (
            <div
              key={`${event.txHash}-${index}`}
              className={`border rounded-lg p-3 transition-all duration-300 animate-slide-up ${getEventColor(event.type)}`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl" role="img" aria-label={event.type}>
                  {getEventIcon(event.type)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium leading-relaxed">
                    {formatEventMessage(event)}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-xs opacity-75">
                    <span>{formatTimestamp(event.timestamp)}</span>
                    {event.txHash && (
                      <>
                        <span>•</span>
                        <a
                          href={`https://sepolia.basescan.org/tx/${event.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline flex items-center gap-1"
                        >
                          View tx
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1e293b;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #475569;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
      `}</style>
    </div>
  );
}
