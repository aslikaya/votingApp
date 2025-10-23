# Voting DApp Frontend - Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your values:

```env
NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS=0xYourContractAddressHere
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_CDP_API_KEY=your_cdp_api_key
```

**Get API Keys:**
- **WalletConnect ID**: https://cloud.walletconnect.com/ (Create project → Copy Project ID)
- **CDP API Key**: https://portal.cdp.coinbase.com/ (Create API key)

### 3. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## 📁 Project Structure

```
frontend/
├── app/
│   ├── layout.tsx              ✅ Root layout with providers
│   ├── page.tsx                ✅ Main page (proposals)
│   ├── providers.tsx           ✅ Wagmi + OnchainKit providers
│   ├── globals.css             ✅ Global styles
│   └── admin/
│       └── page.tsx            ✅ Admin panel
├── components/
│   ├── Header.tsx              ✅ Navigation + wallet
│   ├── ProposalCard.tsx        ✅ Individual proposal
│   ├── ProposalList.tsx        ✅ All proposals with filtering
│   ├── CreateProposal.tsx      ✅ Create form
│   ├── VoteModal.tsx           ✅ Voting interface
│   ├── EventFeed.tsx           ✅ Real-time events
│   ├── AdminPanel.tsx          ✅ Proposer management
│   └── index.ts                ✅ Component exports
├── lib/
│   ├── wagmi.ts                ✅ Wagmi configuration
│   ├── contracts/
│   │   └── votingContractABI.ts ✅ Contract ABI
│   └── hooks/
│       ├── useVotingContract.ts ✅ Contract interactions
│       ├── useProposals.ts      ✅ Proposal management
│       ├── useUserRole.ts       ✅ Role detection
│       ├── useContractEvents.ts ✅ Event subscriptions
│       └── index.ts             ✅ Hook exports
├── types/
│   └── index.ts                ✅ TypeScript types
└── package.json                ✅ Dependencies
```

## ✨ Features

### Wallet Connection
- ✅ Coinbase Smart Wallet
- ✅ MetaMask support
- ✅ Auto-detection
- ✅ Connect/disconnect UI

### Proposal System
- ✅ Create proposals (proposers only)
- ✅ View all proposals
- ✅ Filter by status (active/closed)
- ✅ Real-time countdown timers
- ✅ Vote progress bars

### Voting
- ✅ One vote per address
- ✅ Yes/No options
- ✅ Modal interface
- ✅ Transaction feedback
- ✅ Vote confirmation

### Admin Panel
- ✅ Approve proposers (owner only)
- ✅ Remove proposers (owner only)
- ✅ Access control
- ✅ Transaction states

### Real-Time Events
- ✅ Live event feed
- ✅ Proposal created
- ✅ Vote cast
- ✅ Proposal closed
- ✅ Proposer approved/removed
- ✅ Transaction links

### UI/UX
- ✅ Responsive design (mobile/tablet/desktop)
- ✅ Smooth animations
- ✅ Loading states
- ✅ Error handling
- ✅ Accessibility (ARIA)
- ✅ Modern futuristic design

## 🎨 Design System

### Colors
- **Primary**: Blue gradient (`from-blue-600 to-blue-700`)
- **Success**: Green (`green-500`)
- **Danger**: Red (`red-500`)
- **Background**: Dark slate (`slate-950`, `slate-900`, `slate-800`)

### Components
- **Cards**: `bg-slate-800 rounded-xl shadow-lg`
- **Buttons**: Gradient with hover glow
- **Inputs**: Dark with blue focus ring
- **Badges**: Colored with transparency

## 🧪 Testing

```bash
# Build for production
npm run build

# Start production server
npm run start

# Lint code
npm run lint
```

## 🚀 Deployment

### Deploy to Vercel

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Environment Variables (Production)

Add these in Vercel Dashboard:

```
NEXT_PUBLIC_CHAIN_ID=84532
NEXT_PUBLIC_RPC_URL=https://sepolia.base.org
NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS=your_contract_address
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_CDP_API_KEY=your_cdp_api_key
NEXT_PUBLIC_ONCHAINKIT_APP_NAME=Voting DApp
```

## 🐛 Troubleshooting

### "Module not found"
```bash
rm -rf node_modules package-lock.json
npm install
```

### "Hydration Error"
- Ensure all client components have `'use client'` directive
- Check for mismatched server/client rendering

### "Contract read failed"
- Verify `NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS` is correct
- Check contract is deployed on Base Sepolia
- Ensure RPC URL is working

### "Transaction failed"
- User needs ETH for gas fees
- Check user has correct permissions (proposer/owner)
- Verify proposal is still active

## 📚 Resources

- [Next.js Docs](https://nextjs.org/docs)
- [OnchainKit Docs](https://docs.base.org/onchainkit/)
- [Wagmi Docs](https://wagmi.sh/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Base Sepolia Explorer](https://sepolia.basescan.org/)

## 🎯 Next Steps

1. Get your contract address from deployment
2. Create WalletConnect & CDP API keys
3. Update `.env.local`
4. Run `npm install`
5. Run `npm run dev`
6. Connect wallet and test!

---

**Need help?** Check the main [README.md](./README.md) or [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)
