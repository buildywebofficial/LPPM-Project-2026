import { RevisiProposalForm } from "./revisi-proposal-form";

function RevisiProposalSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1360px] mx-auto w-full">
      <div className="h-4 w-40 bg-[#E4E9F0] rounded" />
      <div className="h-32 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-10 w-80 bg-[#E4E9F0] rounded" />
      <div className="h-16 bg-[#FFF5D6] border border-[#F5D075] rounded-2xl" />
      <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-36 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function RevisiProposalPage() {
  return (
    <>
      <RevisiProposalForm />
    </>
  );
}

