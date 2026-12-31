import type { Metadata } from "next";
import { LuaranPublikasiView } from "./luaran-publikasi-view";

export const metadata: Metadata = {
  title: "Luaran & HKI",
};

export default function LuaranPublikasiPage() {
  return <LuaranPublikasiView />;
}

