import { setupServer } from "msw/node";

import { handlers } from "@/test/msw/handlers";

/** MSW server for Vitest. No real network in tests. */
export const server = setupServer(...handlers);
