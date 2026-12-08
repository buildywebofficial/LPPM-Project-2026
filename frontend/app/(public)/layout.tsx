import { Suspense } from "react";
import { PublicNavbar } from "@/components/shared/PublicNavbar";
import { PublicFooter } from "@/components/shared/PublicFooter";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F9] text-[#172B43]">
      <Suspense
        fallback={
          <div className="h-[76px] bg-white border-b border-[#C9D3DF]" />
        }
      >
        <PublicNavbar />
      </Suspense>
      <div className="flex-1 w-full">{children}</div>
      <PublicFooter />
    </div>
  );
}
