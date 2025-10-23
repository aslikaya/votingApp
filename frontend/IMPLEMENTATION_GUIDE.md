# Voting DApp Frontend - Complete Implementation Guide

## Project Overview

A full-featured, responsive frontend for the VotingContract deployed on Base Sepolia testnet using OnchainKit.

### Tech Stack
- **Framework**: Next.js 15 with App Router
- **Blockchain**: OnchainKit + Wagmi + Viem
- **Styling**: Tailwind CSS 3
- **TypeScript**: Full type safety

## Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment Variables

Create `.env.local` based on `.env.local.example`:

```bash
cp .env.local.example .env.local
```

Update the following variables:
- `NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS`: Your deployed contract address
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: Get from https://cloud.walletconnect.com/
- `NEXT_PUBLIC_CDP_API_KEY`: Get from https://portal.cdp.coinbase.com/

### 3. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx             # Main page
│   ├── admin/
│   │   └── page.tsx         # Admin panel for owner
│   └── globals.css          # Global styles
├── components/
│   ├── Header.tsx           # Navigation header with wallet
│   ├── ProposalCard.tsx     # Individual proposal display
│   ├── ProposalList.tsx     # List of all proposals
│   ├── CreateProposal.tsx   # Form to create proposals
│   ├── VoteModal.tsx        # Modal for voting
│   ├── EventFeed.tsx        # Real-time events display
│   └── AdminPanel.tsx       # Proposer management
├── lib/
│   ├── wagmi.ts             # Wagmi configuration
│   ├── contracts/
│   │   └── votingContractABI.ts
│   └── hooks/
│       ├── useVotingContract.ts
│       ├── useProposals.ts
│       └── useContractEvents.ts
└── types/
    └── index.ts             # TypeScript types
```

## Key Features

### 1. Wallet Connection
- **Coinbase Smart Wallet** via OnchainKit
- **MetaMask** support
- Automatic detection and context switching
- Display Basename and ETH balance

### 2. Role-Based Access
- **Owner**: Manage proposers, view all features
- **Approved Proposers**: Create proposals
- **All Users**: Vote on active proposals, close expired proposals

### 3. Proposal Management
- Create proposals with description and duration
- Real-time countdown timers
- Vote progress bars
- Status badges (Active, Closed, Approved, Rejected)

### 4. Voting System
- One vote per address per proposal
- Yes/No voting options
- Visual feedback on vote submission
- Prevent double voting

### 5. Real-Time Events
- Live event feed showing:
  - Proposal creations
  - Vote casts
  - Proposal closures
  - Proposer approvals/removals
- Auto-refresh on new events

### 6. Modern UI/UX
- **Design Style**: Futuristic/Modern
- **Features**:
  - Gradient buttons with hover effects
  - Card layouts with soft shadows
  - Smooth animations and transitions
  - Glow effects on interactive elements
  - Fully responsive (mobile, tablet, desktop)
  - Dark mode optimized

## File Contents to Create

### `/lib/wagmi.ts` - Wagmi Configuration

```typescript
import { http, createConfig } from 'wagmi';
import { baseSepolia } from 'wagmi/chains';
import { coinbaseWallet, metaMask } from 'wagmi/connectors';

export const config = createConfig({
  chains: [baseSepolia],
  connectors: [
    coinbaseWallet({
      appName: process.env.NEXT_PUBLIC_ONCHAINKIT_APP_NAME || 'Voting DApp',
      preference: 'smartWalletOnly',
    }),
    metaMask(),
  ],
  ssr: true,
  transports: {
    [baseSepolia.id]: http(process.env.NEXT_PUBLIC_RPC_URL),
  },
});
```

### `/types/index.ts` - TypeScript Types

```typescript
export interface Proposal {
  id: number;
  description: string;
  yesVotes: bigint;
  noVotes: bigint;
  active: boolean;
  endTime: bigint;
  approved: boolean;
}

export interface ContractEvent {
  type: 'ProposalCreated' | 'VoteCast' | 'ProposalClosed' | 'ProposerApproved' | 'ProposerRemoved';
  data: any;
  timestamp: number;
  txHash: string;
}
```

### Custom Hooks

Create hooks for:
1. **useVotingContract** - Contract read/write operations
2. **useProposals** - Fetch and manage proposals
3. **useContractEvents** - Subscribe to events
4. **useUserRole** - Detect if user is owner/proposer

### Component Files

Each component should follow this pattern:
- Responsive design
- Loading states
- Error handling
- Smooth animations
- Accessibility (ARIA labels)

## Styling Guidelines

### Colors
- **Primary**: Blue gradient (#3b82f6 to #2563eb)
- **Success**: Green (#10b981)
- **Danger**: Red (#ef4444)
- **Background**: Dark (#0f172a, #1e293b)
- **Text**: Light (#f1f5f9, #cbd5e1)

### Effects
- Box shadows: `shadow-lg`, `shadow-glow`
- Hover transitions: `transition-all duration-300`
- Gradients: `bg-gradient-to-r from-primary-600 to-primary-700`
- Rounded corners: `rounded-xl`

### Responsive Breakpoints
- Mobile: `< 640px`
- Tablet: `640px - 1024px`
- Desktop: `> 1024px`

## Testing Checklist

- [ ] Connect with Coinbase Wallet
- [ ] Connect with MetaMask
- [ ] Switch between wallets
- [ ] Create proposal (as proposer)
- [ ] Vote on proposal
- [ ] Close expired proposal
- [ ] View real-time events
- [ ] Admin panel (owner only)
- [ ] Approve/remove proposers
- [ ] Mobile responsiveness
- [ ] Error handling
- [ ] Loading states

## Deployment

### Vercel Deployment

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables in Vercel

Add all variables from `.env.local` in Vercel dashboard

## Troubleshooting

### Common Issues

1. **"Provider not found"**
   - Ensure wagmi providers are wrapped correctly
   - Check WalletConnect project ID

2. **Contract read errors**
   - Verify contract address
   - Check RPC URL is correct
   - Ensure ABI matches deployed contract

3. **Transaction failures**
   - Check user has sufficient ETH for gas
   - Verify user has correct permissions
   - Check proposal is still active

## Next Steps

After basic implementation:
1. Add proposal search/filter
2. Implement pagination
3. Add user voting history
4. Create analytics dashboard
5. Add proposal categories
6. Implement notification system

## Resources

- [OnchainKit Docs](https://docs.base.org/onchainkit/)
- [Wagmi Docs](https://wagmi.sh/)
- [Viem Docs](https://viem.sh/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Base Sepolia Explorer](https://sepolia.basescan.org/)

---

**Need help?** Check the OnchainKit documentation or reach out to the Base developer community!
