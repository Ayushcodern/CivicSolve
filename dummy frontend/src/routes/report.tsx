import { createFileRoute } from "@tanstack/react-router";
import SubmitWizardPage from "./submit";

export const Route = createFileRoute("/report")({
  component: SubmitWizardPage,
});
