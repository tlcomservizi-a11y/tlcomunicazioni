import { SEPARATORE_DATI, type Proposta, type Slot } from "@/lib/tipi";

/** La riga che segnala un errore durante lo stream di /api/risposta (vedi lib/contratto.md). */
export const SEPARATORE_ERRORE = "---ERRORE---";

export interface StatoStream {
  /** Il testo della risposta da mostrare (mai il separatore né quello che segue). */
  testo: string;
  /** La Proposta letta dopo ---DATI---: presente solo a stream finito e se il JSON è valido. */
  proposta: Proposta | null;
  /** true se il separatore ---DATI--- è già arrivato. */
  datiArrivati: boolean;
  /** Messaggio arrivato dopo ---ERRORE---, altrimenti null. */
  errore: string | null;
}

/** Lunghezza della coda di `testo` che potrebbe essere l'inizio di uno dei separatori. */
function codaSospetta(testo: string, separatori: string[]): number {
  let massimo = 0;
  for (const sep of separatori) {
    for (let k = Math.min(sep.length - 1, testo.length); k > massimo; k--) {
      if (testo.endsWith(sep.slice(0, k))) {
        massimo = k;
        break;
      }
    }
  }
  return massimo;
}

function èSlot(x: unknown): x is Slot {
  return (
    typeof x === "object" &&
    x !== null &&
    typeof (x as Slot).inizio === "string" &&
    typeof (x as Slot).fine === "string"
  );
}

/** Legge la riga JSON della Proposta. Restituisce null se non è valida. */
export function leggiProposta(grezzo: string): Proposta | null {
  const riga = grezzo
    .split("\n")
    .map((r) => r.trim())
    .find((r) => r.length > 0);
  if (!riga) return null;
  try {
    const dato: unknown = JSON.parse(riga);
    if (typeof dato !== "object" || dato === null) return null;
    const d = dato as Record<string, unknown>;
    return {
      servizioId: typeof d.servizioId === "string" && d.servizioId ? d.servizioId : null,
      slot: Array.isArray(d.slot) ? d.slot.filter(èSlot) : [],
      domanda: typeof d.domanda === "string" && d.domanda.trim() ? d.domanda.trim() : null,
    };
  } catch {
    return null;
  }
}

/**
 * Funzione pura: dato tutto il testo arrivato finora dallo stream di /api/risposta,
 * separa la risposta da mostrare, la Proposta e un eventuale errore.
 * Funziona anche se i separatori arrivano spezzati su più pezzi: finché lo stream
 * non è finito, la coda che potrebbe essere l'inizio di un separatore resta nascosta.
 */
export function analizzaStream(buffer: string, finito: boolean): StatoStream {
  const iDati = buffer.indexOf(SEPARATORE_DATI);
  const iErrore = buffer.indexOf(SEPARATORE_ERRORE);

  // Dove finisce la parte di testo: al primo separatore che compare.
  const fineTesto = Math.min(
    iDati === -1 ? Infinity : iDati,
    iErrore === -1 ? Infinity : iErrore,
  );

  let testo: string;
  if (fineTesto !== Infinity) {
    testo = buffer.slice(0, fineTesto);
  } else if (finito) {
    testo = buffer;
  } else {
    const nascondi = codaSospetta(buffer, [SEPARATORE_DATI, SEPARATORE_ERRORE]);
    testo = buffer.slice(0, buffer.length - nascondi);
  }
  testo = testo.replace(/\s+$/, "");

  let errore: string | null = null;
  if (iErrore !== -1) {
    errore = buffer.slice(iErrore + SEPARATORE_ERRORE.length).trim();
    if (!errore && finito) errore = "La risposta si è interrotta. Riprova.";
    if (!errore) errore = null;
  }

  let proposta: Proposta | null = null;
  if (iDati !== -1 && finito) {
    const dopo = buffer.slice(iDati + SEPARATORE_DATI.length);
    const fineDati = dopo.indexOf(SEPARATORE_ERRORE);
    proposta = leggiProposta(fineDati === -1 ? dopo : dopo.slice(0, fineDati));
  }

  return { testo, proposta, datiArrivati: iDati !== -1, errore };
}
