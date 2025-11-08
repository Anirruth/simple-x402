import { settlePayment, facilitator } from "thirdweb/x402";
import { createThirdwebClient } from "thirdweb";
import { sepolia, } from "thirdweb/chains";

const client = createThirdwebClient({
  secretKey: process.env.THIRDWEB_SECRET_KEY!,
});

const thirdwebFacilitator = facilitator({
  client,
	serverWalletAddress: process.env.SERVER_WALLET_ADDRESS!,
});

export async function GET(request: Request) {
  const paymentData = request.headers.get("x-payment");

  // Verify and process the payment
  const result = await settlePayment({
    resourceUrl: request.url,
    method: "GET",
    paymentData,
		payTo: process.env.SERVER_WALLET_ADDRESS!,
		network: sepolia,
		price: {
			amount: "100000", // 0.1 USDC in base units (6 decimals)
			asset: { address: process.env.USDC_SEPOLIA_ADDRESS! as `0x${string}`, decimals: 6 },
		},
    facilitator: thirdwebFacilitator,
  });

  if (result.status === 200) {
    // Payment verified and settled successfully
		return Response.json({ data: "premium content", receipt: result.paymentReceipt });
  } else {
    // Payment required
    return Response.json(result.responseBody, {
      status: result.status,
      headers: result.responseHeaders,
    });
  }
}