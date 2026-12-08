import { LuaranPublikasiView } from "./luaran-publikasi-view";

function LuaranPublikasiSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat pb-16 max-w-[1360px] mx-auto w-full">
      <div className="flex justify-between items-center">
        <div className="h-8 w-80 bg-[#E4E9F0] rounded" />
        <div className="h-10 w-44 bg-[#E4E9F0] rounded" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-28 bg-white border border-[#C9D3DF] rounded-2xl"
          />
        ))}
      </div>
      <div className="h-14 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-72 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function LuaranPublikasiPage() {
  return (
    <>
      <LuaranPublikasiView />
    </>
  );
}

