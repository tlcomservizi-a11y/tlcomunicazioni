import type { Metadata } from "next";
import Rispondi from "@/components/rispondi/Rispondi";

export const metadata: Metadata = {
  title: "Rispondi · AgendaPiena",
};

/** Schermata Rispondi: incolla il messaggio della cliente e prepara la risposta. */
export default function PaginaRispondi() {
  return <Rispondi />;
}
