import { createFileRoute } from "@tanstack/react-router";
import { ChallengeDetailPage } from "../challenges/$id";

export const Route = createFileRoute("/complaints/$id")({
  component: ComplaintAliasPage,
});

function ComplaintAliasPage() {
  const { id } = Route.useParams();
  return <ChallengeDetailPage overrideId={id} />;
}
