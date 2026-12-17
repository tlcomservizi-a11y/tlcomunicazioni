// Formattazione di date e ore in italiano.
// Le stringhe sono locali "AAAA-MM-GGTHH:MM": si leggono a mano, senza passare da UTC.

const GIORNI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

interface Parti {
  anno: number;
  mese: number; // 1-12
  giorno: number;
  ore: number;
  minuti: number;
}

function leggi(dataOra: string): Parti | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(dataOra);
  if (!m) return null;
  return {
    anno: Number(m[1]),
    mese: Number(m[2]),
    giorno: Number(m[3]),
    ore: Number(m[4]),
    minuti: Number(m[5]),
  };
}

/** "sab 21 dic" */
export function formattaGiorno(dataOra: string): string {
  const p = leggi(dataOra);
  if (!p) return dataOra;
  // Costruttore locale (anno, mese, giorno): nessuna conversione di fuso.
  const giornoSettimana = new Date(p.anno, p.mese - 1, p.giorno).getDay();
  return `${GIORNI[giornoSettimana]} ${p.giorno} ${MESI[p.mese - 1]}`;
}

/** "9:30" */
export function formattaOra(dataOra: string): string {
  const p = leggi(dataOra);
  if (!p) return dataOra;
  return `${p.ore}:${String(p.minuti).padStart(2, "0")}`;
}

/** "sab 21 dic · 9:30–11:30" */
export function formattaSlot(inizio: string, fine: string): string {
  return `${formattaGiorno(inizio)} · ${formattaOra(inizio)}–${formattaOra(fine)}`;
}

/** "sab 21 dic alle 9:30" */
export function formattaGiornoEOra(dataOra: string): string {
  return `${formattaGiorno(dataOra)} alle ${formattaOra(dataOra)}`;
}
