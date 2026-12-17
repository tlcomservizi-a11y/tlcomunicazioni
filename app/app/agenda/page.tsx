import type { Metadata } from "next";
import Agenda from "@/components/agenda/Agenda";

export const metadata: Metadata = { title: "Agenda · AgendaPiena" };

export default function PaginaAgenda() {
  return <Agenda />;
}
