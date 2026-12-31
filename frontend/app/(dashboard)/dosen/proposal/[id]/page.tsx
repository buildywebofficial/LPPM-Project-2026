"use client";

import { useParams } from "next/navigation";
import { ProposalDetailView } from "./proposal-detail-view";

function ProposalDetailAsync() {
  // useParams() = sinkron; pola Suspense + use(params) tidak resolve pada
  // build ini (streaming server berhenti di fallback skeleton).
  const { id } = useParams<{ id: string }>();
  return <ProposalDetailView id={id ?? ""} />;
}

export default function DetailProposalPage() {
  return <ProposalDetailAsync />;
}
