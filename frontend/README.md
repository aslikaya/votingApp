# Voting DApp Frontend

A modern, responsive frontend for the VotingContract deployed on Base Sepolia testnet, built with Next.js and OnchainKit.

## Features

✨ **Wallet Integration**
- Coinbase Smart Wallet via OnchainKit
- MetaMask support
- Automatic wallet detection

🗳️ **Voting System**
- Create proposals (approved proposers only)
- Vote on active proposals
- Real-time vote tracking
- Close expired proposals

👤 **Role-Based Access**
- Owner dashboard for proposer management
- Proposer interface for creating proposals
- Public voting interface

📊 **Real-Time Updates**
- Live event feed
- Automatic proposal refresh
- Contract event subscriptions

🎨 **Modern UI/UX**
- Futuristic design with gradient effects
- Fully responsive (mobile/tablet/desktop)
- Smooth animations and transitions
- Dark mode optimized

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add:
```env
NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS=0xYourContractAddress
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_CDP_API_KEY=your_cdp_api_key
```

**Get API Keys:**
- WalletConnect: https://cloud.walletconnect.com/
- CDP API: https://portal.cdp.coinbase.com/

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Main page
│   ├── admin/
│   │   └── page.tsx             # Admin panel
│   └── globals.css
├── components/
│   ├── Header.tsx               # Navigation + wallet
│   ├── ProposalCard.tsx         # Individual proposal
│   ├── ProposalList.tsx         # All proposals
│   ├── CreateProposal.tsx       # Creation form
│   ├── VoteModal.tsx            # Voting interface
│   ├── EventFeed.tsx            # Real-time events
│   └── AdminPanel.tsx           # Proposer management
├── lib/
│   ├── wagmi.ts                 # Wagmi configuration
│   ├── contracts/
│   │   └── votingContractABI.ts # Contract ABI
│   └── hooks/
│       ├── useVotingContract.ts # Contract interactions
│       ├── useProposals.ts      # Proposal management
│       └── useContractEvents.ts # Event subscriptions
└── types/
    └── index.ts                 # TypeScript types
```

## Implementation Roadmap

### Phase 1: Core Setup ✅
- [x] Project configuration
- [x] Package dependencies
- [x] Contract ABI
- [x] Environment setup

### Phase 2: Wallet & Providers
- [ ] Create `lib/wagmi.ts`
- [ ] Set up OnchainKit providers
- [ ] Configure wallet connectors
- [ ] Create root layout with providers

### Phase 3: Contract Interactions
- [ ] Create `types/index.ts`
- [ ] Implement `useVotingContract` hook
- [ ] Implement `useProposals` hook
- [ ] Implement `useContractEvents` hook
- [ ] Add error handling utilities

### Phase 4: Core Components
- [ ] Header with wallet connection
- [ ] ProposalCard component
- [ ] ProposalList component
- [ ] CreateProposal form
- [ ] VoteModal component
- [ ] EventFeed component

### Phase 5: Pages & Layout
- [ ] Main page (proposal listing + voting)
- [ ] Admin page (proposer management)
- [ ] Global styles
- [ ] Responsive design

### Phase 6: Polish & Deploy
- [ ] Add loading states
- [ ] Error boundaries
- [ ] Toast notifications
- [ ] Deploy to Vercel

## Key Components to Implement

### 1. Wagmi Configuration (`lib/wagmi.ts`)

```typescript
import { http, createConfig } from 'wagmi';
import { baseSepolia } from 'wagmi/chains';
import { coinbaseWallet, metaMask } from 'wagmi/connectors';

export const config = createConfig({
  chains: [baseSepolia],
  connectors: [
    coinbaseWallet({
      appName: 'Voting DApp',
      preference: 'smartWalletOnly',
    }),
    metaMask(),
  ],
  ssr: true,
  transports: {
    [baseSepolia.id]: http(),
  },
});
```

### 2. Root Layout (`app/layout.tsx`)

```typescript
'use client';

import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OnchainKitProvider } from '@coinbase/onchainkit';
import { baseSepolia } from 'wagmi/chains';
import { config } from '@/lib/wagmi';

const queryClient = new QueryClient();

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <OnchainKitProvider
              apiKey={process.env.NEXT_PUBLIC_CDP_API_KEY}
              chain={baseSepolia}
            >
              {children}
            </OnchainKitProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
```

### 3. Header Component (`components/Header.tsx`)

```typescript
import {
  ConnectWallet,
  Wallet,
  WalletDropdown,
  WalletDropdownDisconnect,
} from '@coinbase/onchainkit/wallet';
import { Address, Avatar, Name, Identity } from '@coinbase/onchainkit/identity';

export function Header() {
  return (
    <header className="bg-slate-900 border-b border-slate-800">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
          Voting DApp
        </h1>

        <Wallet>
          <ConnectWallet>
            <Avatar className="h-6 w-6" />
            <Name />
          </ConnectWallet>
          <WalletDropdown>
            <Identity hasCopyAddressOnClick>
              <Avatar />
              <Name />
              <Address />
            </Identity>
            <WalletDropdownDisconnect />
          </WalletDropdown>
        </Wallet>
      </div>
    </header>
  );
}
```

## Styling Guidelines

### Design Tokens

```css
/* Colors */
--primary: #3b82f6;
--primary-dark: #2563eb;
--success: #10b981;
--danger: #ef4444;
--bg-dark: #0f172a;
--bg-card: #1e293b;

/* Effects */
box-shadow: 0 0 20px rgba(59, 130, 246, 0.5); /* glow */
transition: all 0.3s ease;
border-radius: 12px;
```

### Component Patterns

```tsx
// Card
<div className="bg-slate-800 rounded-xl p-6 shadow-lg hover:shadow-glow transition-all">

// Button Primary
<button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-glow">

// Badge
<span className="px-3 py-1 rounded-full text-sm font-medium bg-green-500/20 text-green-400 border border-green-500/30">
```

## Testing Checklist

- [ ] Connect Coinbase Wallet
- [ ] Connect MetaMask
- [ ] Switch networks to Base Sepolia
- [ ] View all proposals
- [ ] Create new proposal (as proposer)
- [ ] Vote on proposal
- [ ] Close expired proposal
- [ ] View real-time events
- [ ] Admin panel access (owner only)
- [ ] Approve/remove proposers
- [ ] Responsive on mobile
- [ ] Responsive on tablet
- [ ] Error handling
- [ ] Loading states

## Deployment

### Deploy to Vercel

1. Push to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-repo-url
git push -u origin main
```

2. Import to Vercel:
- Go to https://vercel.com
- Click "New Project"
- Import your GitHub repository
- Add environment variables
- Deploy

### Environment Variables in Vercel

Add these in Project Settings → Environment Variables:
```
NEXT_PUBLIC_CHAIN_ID=84532
NEXT_PUBLIC_RPC_URL=https://sepolia.base.org
NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS=your_contract_address
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_CDP_API_KEY=your_cdp_api_key
NEXT_PUBLIC_ONCHAINKIT_APP_NAME=Voting DApp
```

## Troubleshooting

### Common Issues

**"Hydration Error"**
- Ensure `'use client'` directive in components using hooks
- Check server/client component boundaries

**"Provider not found"**
- Verify wagmi providers in layout
- Check WalletConnect project ID

**"Contract read failed"**
- Verify contract address
- Check RPC URL
- Ensure ABI matches deployed contract

**"Transaction failed"**
- Check user has ETH for gas
- Verify permissions (owner/proposer)
- Check proposal is active

## Resources

- [OnchainKit Documentation](https://docs.base.org/onchainkit/)
- [Wagmi Documentation](https://wagmi.sh/)
- [Viem Documentation](https://viem.sh/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/)
- [Base Sepolia Explorer](https://sepolia.basescan.org/)

## Support

Need help?
- Check the [Implementation Guide](./IMPLEMENTATION_GUIDE.md)
- Review [OnchainKit examples](https://github.com/coinbase/onchain-app-template)
- Join Base Discord community

## License

MIT
