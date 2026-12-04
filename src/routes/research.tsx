import { createFileRoute } from "@tanstack/react-router";
import { Observatory } from "@/research/Observatory";

export const Route = createFileRoute("/research")({
  component: Observatory,
  head: () => ({
    meta: [
      { title: "MOSS60 Research Observatory | Project Axiom" },
      {
        name: "description",
        content:
          "Explore certified prime windows, modular recurrences and the reproducible evidence behind MOSS60.",
      },
    ],
  }),
});
