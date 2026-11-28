import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/moss60")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleHosted } = await import("../../../agent-runtime/hosted.mjs");
        return handleHosted(request);
      },
      POST: async ({ request }) => {
        const { handleHosted } = await import("../../../agent-runtime/hosted.mjs");
        return handleHosted(request);
      },
    },
  },
});
