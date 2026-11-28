import { createFileRoute } from "@tanstack/react-router";
import { Studio } from "@/studio/Studio";

export const Route = createFileRoute("/")({ component: Studio });
