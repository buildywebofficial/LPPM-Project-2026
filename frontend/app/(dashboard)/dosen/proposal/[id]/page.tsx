"use client";

import { useParams } from "next/navigation";
import { ProposalDetailView } from "./proposal-detail-view";

function ProposalDetailAsync() {
  // useParams() = sinkron; pola Suspense + use(params) tidak resolve pada
  // build ini (streaming server berhenti di fallback skeleton).
  const { id } = useParams<{ id: string }>();
  return <ProposalDetailView id={id ?? ""} />;
}

function DetailProposalSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16">
      <div className="h-4 w-40 bg-[#E4E9F0] rounded" />
      <div className="h-36 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-36 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
        <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
      </div>
    </div>
  );
}

export default function DetailProposalPage() {
  return <ProposalDetailAsync />;
}
