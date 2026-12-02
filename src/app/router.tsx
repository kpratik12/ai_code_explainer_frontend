import { lazy } from "react";
import { createBrowserRouter, type RouteObject } from "react-router-dom";

const WorkspaceRoute = lazy(() => import("@/app/routes/WorkspaceRoute"));

/**
 * `/` (new snippet) and `/e/:id` (a stored explanation) share ONE mounted workspace, so
 * navigating between them keeps editor and model state. Unknown paths go to `/`.
 */
export const appRoutes: RouteObject[] = [
  {
    path: "/",
    element: <WorkspaceRoute />,
    children: [
      { index: true, element: null },
      { path: "e/:id", element: null },
      { path: "*", element: null },
    ],
  },
];

/** The browser router for the app. */
export function createAppRouter() {
  return createBrowserRouter(appRoutes);
}
