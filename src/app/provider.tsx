// app/providers.tsx
"use client";

import { SessionProvider } from "next-auth/react";
import { Suspense } from "react";
import AnalyticsProvider from "@/lib/components/analytics/AnalyticsProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <Suspense fallback={null}>
        <AnalyticsProvider>{children}</AnalyticsProvider>
      </Suspense>
    </SessionProvider>
  );
}
