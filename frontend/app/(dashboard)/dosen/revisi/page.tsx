import type { Metadata } from "next";
import { RevisiProposalForm } from "./revisi-proposal-form";

export const metadata: Metadata = {
  title: "Revisi Proposal",
};

export default function RevisiProposalPage() {
  return <RevisiProposalForm />;
}

