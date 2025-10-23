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