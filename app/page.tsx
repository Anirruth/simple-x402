"use client";

import { Button } from "@/components/ui/button";
import { createThirdwebClient } from "thirdweb";
import { useActiveWallet } from "thirdweb/react";
import { Wallet } from "thirdweb/wallets";
import { wrapFetchWithPayment } from "thirdweb/x402";
import dynamic from "next/dynamic";
import { useState } from "react";

const ConnectButtonNoSSR = dynamic(
	() => import("thirdweb/react").then((m) => m.ConnectButton),
	{ ssr: false }
);

const client = createThirdwebClient({ 
  clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
 });

async function accessPremiumContent(wallet: Wallet) {
	const fetchWithPay = wrapFetchWithPayment(fetch, client, wallet);

  // Make a request that may require payment
  const response = await fetchWithPay("/api");
  const data = await response.json();

  console.log(data);
  return data;
}

export default function Home() {
  const wallet = useActiveWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  if (!wallet) {
    return <ConnectButtonNoSSR client={client}/>
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4 min-h-screen bg-gradient-to-br from-slate-900 via-[#0b1220] to-black text-slate-100">
      <div className="rounded-lg border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
        <div className="mb-2 text-sm font-semibold opacity-70">Premium Content Access</div>
        <div className="flex items-center gap-3">
          <Button onClick={async () => {
            setIsLoading(true);
            setError(null);
            setResult(null);
            try {
              const data = await accessPremiumContent(wallet);
              setResult(data);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Something went wrong");
            } finally {
              setIsLoading(false);
            }
          }} disabled={isLoading}>
            {isLoading ? (
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                <span>Processing payment…</span>
              </span>
            ) : (
              "Access premium content"
            )}
          </Button>
          {result && !error ? (
            <span className="text-sm text-green-400">Payment successful</span>
          ) : null}
          {error ? <span className="text-sm text-red-400">{error}</span> : null}
        </div>
      </div>

      {result ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <div className="mb-2 text-sm font-semibold opacity-70">Content</div>
            <div className="space-y-3">
              <a
                href="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Watch the video
              </a>
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <div className="mb-2 text-sm font-semibold opacity-70">Receipt summary</div>
            <ReceiptSummary receipt={result?.receipt} />
            <div className="mt-3">
              <label className="flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={showRaw}
                  onChange={(e) => setShowRaw(e.target.checked)}
                />
                Show raw receipt JSON
              </label>
              {showRaw ? (
                <pre className="mt-2 max-h-64 overflow-auto rounded-md bg-black/30 p-3 text-[11px] text-slate-200">
                  {JSON.stringify(result?.receipt ?? {}, null, 2)}
                </pre>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ReceiptSummary({ receipt }: { receipt: any }) {
  if (!receipt) return <div className="text-sm opacity-70">No receipt found.</div>;
  const txHash =
    receipt?.transactions?.[0]?.transactionHash ||
    receipt?.transactions?.[0]?.hash ||
    receipt?.transactionHash ||
    receipt?.txHash;
  const payer = receipt?.sender || receipt?.payer;
  const receiver = receipt?.receiver || receipt?.payee;
  const originAmount = String(receipt?.originAmount ?? "");
  const destinationAmount = String(receipt?.destinationAmount ?? "");
  const originTokenAddress =
    receipt?.originToken?.address || receipt?.asset?.address;
  const destinationTokenAddress = receipt?.destinationToken?.address;
  const explorerUrl = txHash ? `https://sepolia.etherscan.io/tx/${txHash}` : undefined;

  return (
    <div className="space-y-2 text-sm">
      <LabelValue label="Status" value={<span className="rounded bg-green-100 px-2 py-0.5 text-green-800">Success</span>} />
      <LabelValue label="Payer" value={payer} />
      <LabelValue label="Receiver" value={receiver} />
      <LabelValue label="Origin amount" value={originAmount} />
      <LabelValue label="Destination amount" value={destinationAmount} />
      <LabelValue label="Origin token" value={originTokenAddress} />
      <LabelValue label="Destination token" value={destinationTokenAddress} />
      {explorerUrl ? (
        <LabelValue
          label="Transaction"
          value={
            <a className="text-blue-600 underline" href={explorerUrl} target="_blank" rel="noreferrer">
              View on Sepolia Etherscan
            </a>
          }
        />
      ) : null}
    </div>
  );
}

function LabelValue({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-28 shrink-0 font-medium opacity-70">{label}</div>
      <div className="break-all">{value}</div>
    </div>
  );
}