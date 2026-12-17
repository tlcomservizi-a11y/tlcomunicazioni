// Funzioni pure (niente rete, niente disco) per separare il testo dalla parte JSON
// e per validare la proposta dell'AI. Usate da app/api/risposta e testabili da sole.
import type { Proposta, Salone, Slot } from "@/lib/tipi";

/**
 * Divide uno stream di testo sul separatore, anche se il separatore arriva spezzato
 * tra più pezzi. `aggiungi` restituisce il testo che si può inoltrare subito; tutto quello
 * che viene dopo il separatore viene trattenuto in `dati`.
 */
export function creaDivisore(separatore: string) {
  let sospeso = ""; // coda che potrebbe essere l'inizio del separatore
  let testo = ""; // tutto il testo prima del separatore (già inoltrato o da inoltrare)
  let dati: string | null = null; // tutto quello che segue il separatore

  return {
    /** Riceve un pezzo dello stream e restituisce il testo da inoltrare adesso. */
    aggiungi(pezzo: string): string {
      if (dati !== null) {
        dati += pezzo;
        return "";
      }
      const corrente = sospeso + pezzo;
      const i = corrente.indexOf(separatore);
      if (i >= 0) {
        const prima = corrente.slice(0, i);
        dati = corrente.slice(i + separatore.length);
        sospeso = "";
        testo += prima;
        return prima;
      }
      // Tieni in sospeso la coda più lunga che è l'inizio del separatore.
      let n = Math.min(separatore.length - 1, corrente.length);
      while (n > 0 && !separatore.startsWith(corrente.slice(corrente.length - n))) n--;
      const daInoltrare = corrente.slice(0, corrente.length - n);
      sospeso = corrente.slice(corrente.length - n);
      testo += daInoltrare;
      return daInoltrare;
    },
    /** A fine stream: il resto da inoltrare (se il separatore non è mai arrivato), il testo e i dati grezzi. */
    chiudi(): { resto: string; testo: string; dati: string | null } {
      const resto = dati === null ? sospeso : "";
      testo += resto;
      sospeso = "";
      return { resto, testo, dati };
    },
  };
}

/** Legge il JSON scritto dall'AI in modo tollerante (toglie ``` e testo intorno). null se illeggibile. */
export function leggiJsonTollerante(grezzo: string | null): unknown {
  if (!grezzo) return null;
  const pulito = grezzo.replace(/```(?:json)?/gi, "").trim();
  const inizio = pulito.indexOf("{");
  const fine = pulito.lastIndexOf("}");
  if (inizio < 0 || fine <= inizio) return null;
  try {
    return JSON.parse(pulito.slice(inizio, fine + 1));
  } catch {
    return null;
  }
}

/**
 * Tiene solo ciò che è vero: il servizio deve esistere, ogni slot deve essere esattamente
 * tra quelli liberi calcolati per quel servizio (senza doppioni), la domanda dev'essere testo.
 */
export function validaProposta(
  grezza: unknown,
  salone: Salone,
  slotLiberi: Record<string, Slot[]>,
): Proposta {
  const vuota: Proposta = { servizioId: null, slot: [], domanda: null };
  if (!grezza || typeof grezza !== "object") return vuota;
  const g = grezza as Record<string, unknown>;

  const servizioId =
    typeof g.servizioId === "string" && salone.servizi.some((s) => s.id === g.servizioId)
      ? g.servizioId
      : null;

  const slot: Slot[] = [];
  if (servizioId && Array.isArray(g.slot)) {
    const liberi = slotLiberi[servizioId] ?? [];
    for (const s of g.slot) {
      if (!s || typeof s !== "object") continue;
      const { inizio, fine } = s as Record<string, unknown>;
      if (typeof inizio !== "string" || typeof fine !== "string") continue;
      const valido = liberi.some((l) => l.inizio === inizio && l.fine === fine);
      const doppio = slot.some((l) => l.inizio === inizio);
      if (valido && !doppio) slot.push({ inizio, fine });
    }
  }

  const domanda =
    typeof g.domanda === "string" && g.domanda.trim() !== "" ? g.domanda.trim() : null;

  return { servizioId, slot, domanda };
}

/**
 * Riduce gli slot a un massimo, preferendo la varietà di giorni: a ogni giorno tocca
 * una quota, scelta a intervalli regolari dentro la giornata (mattina, metà, sera).
 */
export function scegliSlotVari(slot: Slot[], massimo: number): Slot[] {
  if (slot.length <= massimo) return slot;
  const perGiorno = new Map<string, Slot[]>();
  for (const s of slot) {
    const giorno = s.inizio.slice(0, 10);
    const lista = perGiorno.get(giorno) ?? [];
    lista.push(s);
    perGiorno.set(giorno, lista);
  }
  const giorni = [...perGiorno.values()];
  const quota = Math.max(1, Math.floor(massimo / giorni.length));
  const scelti: Slot[] = [];
  for (const lista of giorni) {
    if (lista.length <= quota) {
      scelti.push(...lista);
      continue;
    }
    for (let k = 0; k < quota; k++) {
      const indice = quota === 1 ? 0 : Math.round((k * (lista.length - 1)) / (quota - 1));
      scelti.push(lista[indice]);
    }
  }
  return scelti.sort((a, b) => a.inizio.localeCompare(b.inizio)).slice(0, massimo);
}
