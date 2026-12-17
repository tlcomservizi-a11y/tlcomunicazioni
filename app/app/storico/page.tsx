import type { Metadata } from "next";
import Storico from "@/components/storico/Storico";

export const metadata: Metadata = { title: "Storico · AgendaPiena" };

export default function PaginaStorico() {
  return <Storico />;
}
