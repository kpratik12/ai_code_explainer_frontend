import { QueryClientProvider } from "@tanstack/react-query";
import { Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { RouterProvider } from "react-router-dom";

import { createQueryClient } from "@/app/queryClient";
import { RootErrorFallback } from "@/app/RootErrorFallback";
import { createAppRouter } from "@/app/router";

/** Root: error boundary, query client and router. */
export function App() {
  const [queryClient] = useState(createQueryClient);
  const [router] = useState(createAppRouter);

  return (
    <ErrorBoundary FallbackComponent={RootErrorFallback}>
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={<p className="p-6 text-fg-muted">Loading…</p>}>
          <RouterProvider router={router} />
        </Suspense>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
