export const network = {
  name: "Elysium",
  ecosystem: "Hyperliquid",
  website: "https://elysium.kinetiq.xyz",
  explorer: "https://elysium.kinetiq.xyz/explorer",
  // Confirm deployment settings before enabling wallet payments.
  chainId: process.env.NEXT_PUBLIC_CHAIN_ID
    ? Number(process.env.NEXT_PUBLIC_CHAIN_ID)
    : undefined,
  rpcUrl: process.env.NEXT_PUBLIC_RPC_URL || "",
  schedulerUrl: process.env.NEXT_PUBLIC_SCHEDULER_URL || "",
  paymentToken: process.env.NEXT_PUBLIC_PAYMENT_TOKEN || "",
};
