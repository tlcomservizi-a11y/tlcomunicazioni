// Firma fissa dal contratto (lib/contratto.md).
// Date e ore sono stringhe locali "AAAA-MM-GGTHH:MM", senza fuso: qui non si usa mai toISOString.
import type { Appuntamento, Salone, Slot } from "@/lib/tipi";

/** Ampiezza del passo tra uno slot e il successivo. */
export const PASSO_MINUTI = 30;

const RE_DATA_ORA = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;
const RE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;
const RE_ORA = /^([01]\d|2[0-3]):([0-5]\d)$/;

const due = (n: number) => String(n).padStart(2, "0");

/** "AAAA-MM-GG" in ora locale. */
export function formattaDataLocale(d: Date): string {
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
}

/** "AAAA-MM-GGTHH:MM" in ora locale. */
export function formattaDataOraLocale(d: Date): string {
  return `${formattaDataLocale(d)}T${due(d.getHours())}:${due(d.getMinutes())}`;
}

/** Legge "AAAA-MM-GGTHH:MM" come ora locale. null se il formato o la data non sono validi. */
export function leggiDataOraLocale(s: string): Date | null {
  const m = RE_DATA_ORA.exec(s);
  if (!m) return null;
  const [, a, me, g, h, mi] = m.map(Number);
  if (h > 23 || mi > 59) return null;
  const d = new Date(a, me - 1, g, h, mi, 0, 0);
  if (d.getFullYear() !== a || d.getMonth() !== me - 1 || d.getDate() !== g) return null;
  return d;
}

/** true se s è una data "AAAA-MM-GG" esistente. */
export function eDataValida(s: string): boolean {
  const m = RE_DATA.exec(s);
  if (!m) return false;
  const [, a, me, g] = m.map(Number);
  const d = new Date(a, me - 1, g);
  return d.getFullYear() === a && d.getMonth() === me - 1 && d.getDate() === g;
}

/** "HH:MM" → minuti dalla mezzanotte; null se non valido. */
export function minutiDaOra(ora: string): number | null {
  const m = RE_ORA.exec(ora);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** Aggiunge minuti a una data/ora locale "AAAA-MM-GGTHH:MM". null se l'ingresso non è valido. */
export function aggiungiMinuti(inizio: string, minuti: number): string | null {
  const d = leggiDataOraLocale(inizio);
  if (!d) return null;
  d.setMinutes(d.getMinutes() + minuti);
  return formattaDataOraLocale(d);
}

/** true se gli intervalli [inizioA, fineA) e [inizioB, fineB) si sovrappongono. */
export function siSovrappongono(
  inizioA: string,
  fineA: string,
  inizioB: string,
  fineB: string,
): boolean {
  // Le stringhe hanno tutte lo stesso formato a larghezza fissa: il confronto testuale è cronologico.
  return inizioA < fineB && inizioB < fineA;
}

/** Arrotonda in avanti alla mezz'ora (lascia com'è se è già esattamente su una mezz'ora). */
function arrotondaAllaMezzora(d: Date): Date {
  const r = new Date(d.getTime());
  const esatto = r.getSeconds() === 0 && r.getMilliseconds() === 0 && r.getMinutes() % PASSO_MINUTI === 0;
  if (esatto) return r;
  r.setSeconds(0, 0);
  r.setMinutes(Math.floor(r.getMinutes() / PASSO_MINUTI) * PASSO_MINUTI + PASSO_MINUTI);
  return r;
}

export function calcolaSlotLiberi(
  salone: Salone,
  appuntamenti: Appuntamento[],
  servizioId: string,
  da: Date,
  giorni: number,
): Slot[] {
  const servizio = salone.servizi.find((s) => s.id === servizioId);
  if (!servizio || !(servizio.durataMinuti > 0) || !(giorni > 0)) return [];
  if (Number.isNaN(da.getTime())) return [];

  const minimo = formattaDataOraLocale(arrotondaAllaMezzora(da));
  const occupati = appuntamenti
    .filter((a) => typeof a.inizio === "string" && typeof a.fine === "string")
    .map((a) => ({ inizio: a.inizio, fine: a.fine }));

  const slot: Slot[] = [];
  const giornoCorrente = new Date(da.getFullYear(), da.getMonth(), da.getDate());

  for (let i = 0; i < Math.floor(giorni); i++) {
    const giorno = new Date(giornoCorrente.getFullYear(), giornoCorrente.getMonth(), giornoCorrente.getDate() + i);
    const orario = salone.orari.find((o) => o.giorno === giorno.getDay());
    if (!orario || orario.chiuso) continue;
    const apre = minutiDaOra(orario.apre);
    const chiude = minutiDaOra(orario.chiude);
    if (apre === null || chiude === null || apre >= chiude) continue;

    for (let m = apre; m + servizio.durataMinuti <= chiude; m += PASSO_MINUTI) {
      const d = new Date(giorno.getFullYear(), giorno.getMonth(), giorno.getDate(), 0, m);
      const inizio = formattaDataOraLocale(d);
      if (inizio < minimo) continue;
      d.setMinutes(d.getMinutes() + servizio.durataMinuti);
      const fine = formattaDataOraLocale(d);
      if (occupati.some((o) => siSovrappongono(inizio, fine, o.inizio, o.fine))) continue;
      slot.push({ inizio, fine });
    }
  }
  return slot;
}
