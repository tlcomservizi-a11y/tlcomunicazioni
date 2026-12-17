// GUSCIO — firme fisse dal contratto (lib/contratto.md). La Parte A riempie l'interno.
import type { Appuntamento, Salone, VoceStorico } from "@/lib/tipi";

export async function leggiSalone(): Promise<Salone> {
  throw new Error("Da implementare (Parte A)");
}

export async function salvaSalone(s: Salone): Promise<Salone> {
  void s;
  throw new Error("Da implementare (Parte A)");
}

export async function leggiAgenda(): Promise<Appuntamento[]> {
  throw new Error("Da implementare (Parte A)");
}

export async function salvaAgenda(a: Appuntamento[]): Promise<void> {
  void a;
  throw new Error("Da implementare (Parte A)");
}

export async function leggiStorico(): Promise<VoceStorico[]> {
  throw new Error("Da implementare (Parte A)");
}

export async function aggiungiAlloStorico(
  v: Omit<VoceStorico, "id" | "creataIl">,
): Promise<VoceStorico> {
  void v;
  throw new Error("Da implementare (Parte A)");
}
