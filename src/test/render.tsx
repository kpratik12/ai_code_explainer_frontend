import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Suspense } from "react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";

import { appRoutes } from "@/app/router";
import { setViewportWidth } from "@/test/matchMedia";

const WIDE_VIEWPORT_PX = 1300;

/** Render the real workspace route at `path` with fresh query and router state. */
export function renderWorkspace(path = "/", options: { width?: number } = {}) {
  setViewportWidth(options.width ?? WIDE_VIEWPORT_PX);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  const user = userEvent.setup();
  const utils = render(
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <RouterProvider router={router} />
      </Suspense>
    </QueryClientProvider>,
  );
  return { ...utils, user, router, queryClient };
}
