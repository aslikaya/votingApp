import { http, createConfig } from 'wagmi';
import { baseSepolia } from 'wagmi/chains';
import { coinbaseWallet, metaMask } from 'wagmi/connectors';

export const config = createConfig({
    chains: [baseSepolia],
    connectors: [
        coinbaseWallet({
            appName: process.env.NEXT_PUBLIC_ONCHAINKIT_APP_NAME,
            preference: 'smartWalletOnly',
        }),
        metaMask({
            dappMetadata: {
                name: process.env.NEXT_PUBLIC_ONCHAINKIT_APP_NAME,
            }
        }),
    ],
    ssr: true,
    transports: {
        [baseSepolia.id]: http(process.env.NEXT_PUBLIC_RPC_URL),
    },
});