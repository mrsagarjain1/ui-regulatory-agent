"use client";

import {
  QueryClient,
  QueryClientProvider,
  QueryCache,
  MutationCache,
} from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ApiClientError, NetworkError } from "@/lib/api-client";

function handleGlobalError(error: Error) {
  if (error instanceof NetworkError) {
    toast.error("Could not connect to server");
  } else if (error instanceof ApiClientError) {
    if (error.errorCode === "INTERNAL_ERROR") {
      toast.error("Something went wrong. Please try again later.");
      console.error("[INTERNAL_ERROR]", error);
    } else {
      toast.error(error.detail);
    }
  }
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error, query) => {
            // Skip global error handling if the query opts out via meta
            if (query.meta?.skipGlobalErrorHandler) {
              return;
            }
            handleGlobalError(error as Error);
          },
        }),
        mutationCache: new MutationCache({
          onError: (error, _variables, _context, mutation) => {
            // Skip global error handling if the mutation has a local onError handler
            // or if the mutation opts out via meta
            if (
              mutation.options.onError ||
              mutation.options.meta?.skipGlobalErrorHandler
            ) {
              return;
            }
            handleGlobalError(error as Error);
          },
        }),
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 60_000,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
