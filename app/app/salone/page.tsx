import type { Metadata } from "next";
import Salone from "@/components/salone/Salone";

export const metadata: Metadata = { title: "Salone · AgendaPiena" };

export default function PaginaSalone() {
  return <Salone />;
}
