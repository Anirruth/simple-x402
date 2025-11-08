"use client";

import { ThirdwebProvider } from "thirdweb/react";
import type { ReactNode } from "react";

export default function Providers({ children }: { children: ReactNode }) {
  const clientId = process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID;
  if (!clientId) {
    return (
      <div>
        Missing NEXT_PUBLIC_THIRDWEB_CLIENT_ID. Add it to your .env.local and restart dev server.
      </div>
    );
  }
  return <ThirdwebProvider clientId={clientId}>{children}</ThirdwebProvider>;
}


